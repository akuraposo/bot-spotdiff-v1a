// Harborlight Festival — game state, HUD, overlays and the main loop.
// A spot-the-difference campaign across six harbour-festival scenes:
// click either picture to ring a difference in both, beat the clock,
// keep your combo alive, and spend hints wisely.

import { SCENES, DIFF, TOTAL_DIFFS } from './1-scenes.js';
import { drawHarbor } from './2-draw-harbor.js';
import { PANELS, panelAt, differenceAt, findScore, drawFoundMarker,
         drawSparkles, drawWrongMark, drawHintRing,
         WRONG_TIME_PENALTY, WRONG_SCORE_PENALTY } from './3-differences.js';
import { attachInput, drawReticle } from './4-input.js';
import { ensureAudio, playFind, playWrong, playHint, playClick,
         playSceneWin, playCampaignWin, playTimeUp } from './5-audio.js';

const STAGE = { w: 1280, h: 720 };
const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot'); // deterministic screenshot mode

const game = {
  mode: 'title',           // title | playing | paused | sceneDone | campaignDone | timeUp
  sceneIdx: 0,
  found: new Set(),
  foundAt: new Map(),      // id -> scene clock when found (marker pop)
  score: 0, sceneStartScore: 0,
  combo: 0, bestCombo: 0, lastFindAt: -99,
  wrongs: 0, totalWrongs: 0, hintsLeft: 3, hintsUsed: 0,
  timeLeft: 150, clock: 0, // clock = seconds inside this scene
  hintId: null, hintUntil: 0, hintReadyAt: 0,
  wrongMark: null,         // {u, v, at}
  floaters: [],            // {u, v, text, at, col}
  shakeUntil: 0,
  message: '', messageUntil: 0,
  reticle: { u: 0.5, v: 0.5, visible: false },
  stars: [0, 0, 0, 0, 0, 0],
  muted: false,
  buttons: [],
};
const scene = () => SCENES[game.sceneIdx];
const left = () => scene().diffs.length - game.found.size;

function say(text, secs = 3.2) { game.message = text; game.messageUntil = game.clock + secs; statusEl.textContent = text; }

function startScene(idx, keepScore = true) {
  game.sceneIdx = idx;
  game.found = new Set(); game.foundAt = new Map();
  game.combo = 0; game.lastFindAt = -99; game.wrongs = 0;
  game.hintsLeft = scene().hints; game.hintId = null; game.hintReadyAt = 0;
  game.timeLeft = scene().time; game.clock = 0;
  game.wrongMark = null; game.floaters = [];
  if (!keepScore) game.score = 0;
  game.sceneStartScore = game.score;
  game.mode = 'playing';
  say(`${scene().name} — find ${scene().diffs.length} differences!`, 4);
}

function markAt(u, v) {
  if (game.mode !== 'playing') return false;
  ensureAudio();
  const id = differenceAt(scene(), game.found, u, v);
  if (id) {
    game.found.add(id); game.foundAt.set(id, game.clock);
    game.combo = (game.clock - game.lastFindAt <= 12) ? game.combo + 1 : 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    game.lastFindAt = game.clock;
    const pts = findScore(game.combo, game.timeLeft, scene().time);
    game.score += pts;
    const d = DIFF[id];
    game.floaters.push({ u: d.x, v: d.y, text: `+${pts}`, at: game.clock, col: '#2ee66b' });
    if (game.hintId === id) game.hintId = null;
    playFind(game.combo);
    if (left() === 0) return finishScene(), true;
    say(`Found: ${d.label}! ${left()} to go${game.combo > 1 ? ` · combo x${game.combo}` : ''}`);
    return true;
  }
  // wrong click: time + score penalty, shake, combo lost
  game.wrongs++; game.totalWrongs++; game.combo = 0;
  game.timeLeft = Math.max(0, game.timeLeft - WRONG_TIME_PENALTY);
  game.score = Math.max(game.sceneStartScore, game.score - WRONG_SCORE_PENALTY);
  game.wrongMark = { u, v, at: game.clock };
  game.shakeUntil = game.clock + 0.45;
  game.floaters.push({ u, v, text: `-${WRONG_TIME_PENALTY}s`, at: game.clock, col: '#ff5577' });
  playWrong();
  say(`Not there — minus ${WRONG_TIME_PENALTY} seconds. Look again!`);
  if (game.timeLeft <= 0) timeUp();
  return false;
}

function useHint() {
  if (game.mode !== 'playing') return;
  ensureAudio();
  if (game.hintsLeft <= 0) { say('No hints left in this scene!'); return; }
  if (game.clock < game.hintReadyAt) { say(`Hint recharging… ${Math.ceil(game.hintReadyAt - game.clock)}s`); return; }
  const remaining = scene().diffs.filter((id) => !game.found.has(id));
  if (!remaining.length) return;
  game.hintId = remaining[0];
  game.hintUntil = game.clock + 4.5;
  game.hintReadyAt = game.clock + 9;
  game.hintsLeft--; game.hintsUsed++;
  game.score = Math.max(game.sceneStartScore, game.score - 100);
  playHint();
  say('A hint glows around one hiding place — spot it exactly!');
}

function finishScene() {
  const timeBonus = Math.round(game.timeLeft) * 10;
  game.score += timeBonus;
  const ratio = game.timeLeft / scene().time;
  game.stars[game.sceneIdx] = ratio > 0.45 && game.wrongs <= 2 ? 3 : ratio > 0.2 && game.wrongs <= 5 ? 2 : 1;
  game.floaters.push({ u: 0.5, v: 0.4, text: `TIME BONUS +${timeBonus}`, at: game.clock, col: '#ffd166' });
  if (game.sceneIdx === SCENES.length - 1) { game.mode = 'campaignDone'; playCampaignWin(); }
  else { game.mode = 'sceneDone'; playSceneWin(); }
  say(`${scene().name} complete!`);
}

function timeUp() {
  game.mode = 'timeUp'; playTimeUp();
  say('Time up! The festival lights dim… try the scene again.');
}

// ---------------------------------------------------------------- drawing
function rr(x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function text(str, x, y, size, col, align = 'center', weight = 900) {
  c.font = `${weight} ${size}px system-ui, "Segoe UI", sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = col; c.fillText(str, x, y);
}
function outlined(str, x, y, size, col, align = 'center') {
  c.font = `900 ${size}px system-ui, "Segoe UI", sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.lineWidth = Math.max(4, size / 7); c.strokeStyle = 'rgba(16,10,38,0.9)';
  c.strokeText(str, x, y); c.fillStyle = col; c.fillText(str, x, y);
}
function button(id, x, y, w, h, label, col = '#ff8500', size = 25) {
  rr(x, y, w, h, 14); c.fillStyle = col; c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.5; c.stroke();
  text(label, x + w / 2, y + h / 2 + 1, size, '#fff8ec');
  game.buttons.push({ id, x, y, w, h });
}
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.ceil(s % 60))).padStart(2, '0')}`;

function drawHUD(t) {
  // top bar
  const grad = c.createLinearGradient(0, 0, 0, 96);
  grad.addColorStop(0, '#1c1440'); grad.addColorStop(1, '#2b1a56');
  c.fillStyle = grad; c.fillRect(0, 0, STAGE.w, 96);
  // lantern dots along the bar
  for (let i = 0; i < 16; i++) {
    const lx = 40 + i * 80, ly = 8 + Math.sin(i * 1.7) * 2;
    c.beginPath(); c.arc(lx, ly, 4.5, 0, 7);
    c.fillStyle = ['#ff8500', '#ef476f', '#ffd166', '#06d6a0'][i % 4]; c.fill();
  }
  text('🏮 HARBORLIGHT FESTIVAL', 26, 34, 25, '#ffd166', 'left');
  text(scene().name.toUpperCase(), 26, 68, 21, '#ffffff', 'left', 800);
  // the big counter — the heart of the HUD
  rr(468, 14, 344, 68, 18); c.fillStyle = '#120b30'; c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.stroke();
  outlined(`${left()} LEFT`, 566, 50, 46, left() <= 2 ? '#2ee66b' : '#ffd166');
  text('·', 648, 50, 40, '#8f83c4');
  outlined(`${game.found.size} FOUND`, 732, 50, 34, '#7bf1a8');
  // timer + score + combo (right)
  const urgent = game.timeLeft <= 30 && game.mode === 'playing';
  const pulse = urgent ? 1 + Math.sin(t * 8) * 0.07 : 1;
  c.save(); c.translate(902, 38); c.scale(pulse, pulse);
  text(`⏱ ${fmtTime(game.timeLeft)}`, 0, 0, 34, urgent ? '#ff5577' : '#ffffff');
  c.restore();
  rr(838, 60, 128, 11, 6); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fill();
  rr(838, 60, 128 * Math.max(0, game.timeLeft / scene().time), 11, 6);
  c.fillStyle = urgent ? '#ff3355' : '#06d6a0'; c.fill();
  text(`SCORE ${game.score.toLocaleString('en-US')}`, 1115, 34, 27, '#ffffff');
  if (game.combo > 1) text(`🔥 COMBO x${game.combo}`, 1115, 66, 23, '#ffb703');
  else text(`HINTS ${'💡'.repeat(Math.max(0, game.hintsLeft)) || '—'}`, 1115, 66, 21, '#bdb2e8');
  // bottom bar: message, progress, controls
  c.fillStyle = '#1c1440'; c.fillRect(0, 668, STAGE.w, 52);
  const msg = game.clock < game.messageUntil ? game.message
    : 'Click either picture where they differ · H hint · P pause · R restart · arrows + Enter work too';
  text(msg, 26, 694, 20, '#ffe9c4', 'left', 700);
  // campaign progress dots
  SCENES.forEach((s, i) => {
    const dx = 872 + i * 34;
    c.beginPath(); c.arc(dx, 694, 13, 0, 7);
    c.fillStyle = i < game.sceneIdx || game.stars[i] ? '#06d6a0' : i === game.sceneIdx ? '#ffd166' : 'rgba(255,255,255,0.16)';
    c.fill();
    text(String(i + 1), dx, 695, 16, i <= game.sceneIdx ? '#241245' : '#bdb2e8');
  });
  button('hint', 1086, 676, 86, 36, `💡 ${game.hintsLeft}`, game.hintsLeft ? '#7b2d8b' : '#4a4468', 20);
  button('pause', 1180, 676, 86, 36, game.mode === 'paused' ? '▶' : '❚❚', '#38618c', 20);
}

function drawPanels(t) {
  const shake = game.clock < game.shakeUntil
    ? Math.sin((game.shakeUntil - game.clock) * 46) * 7 * (game.shakeUntil - game.clock) : 0;
  const active = new Set(scene().diffs);
  PANELS.forEach((p, i) => {
    c.save(); c.translate(i === 0 ? shake : -shake, 0);
    drawHarbor(c, p.x, p.y, p.w, p.h, scene(), i === 1 ? active : new Set(), t);
    // found markers ring BOTH panels
    for (const id of game.found) {
      const age = game.clock - (game.foundAt.get(id) ?? 0);
      drawFoundMarker(c, p, id, Math.min(1, age * 3.2));
      drawSparkles(c, p, id, age);
    }
    if (game.hintId && game.clock < game.hintUntil && !game.found.has(game.hintId)) {
      drawHintRing(c, p, game.hintId, t);
    }
    if (game.wrongMark) drawWrongMark(c, p, game.wrongMark.u, game.wrongMark.v, game.clock - game.wrongMark.at);
    if (game.reticle.visible && game.mode === 'playing') drawReticle(c, p, game.reticle.u, game.reticle.v, t);
    c.restore();
  });
  // score floaters above the panels
  for (const f of game.floaters) {
    const age = game.clock - f.at;
    if (age > 1.5) continue;
    const p = PANELS[0];
    c.globalAlpha = Math.max(0, 1 - age / 1.5);
    outlined(f.text, p.x + f.u * p.w + 315, p.y + f.v * p.h - 44 - age * 42, 30, f.col);
    c.globalAlpha = 1;
  }
  // VS badge between the panels
  c.beginPath(); c.arc(640, 382, 27, 0, 7); c.fillStyle = '#ffd166'; c.fill();
  c.strokeStyle = '#7c2d12'; c.lineWidth = 3.5; c.stroke();
  text('VS', 640, 383, 24, '#7c2d12');
}

function overlayPanel(w, h) {
  c.fillStyle = 'rgba(10,6,32,0.62)'; c.fillRect(0, 0, STAGE.w, STAGE.h);
  const x = (STAGE.w - w) / 2, y = (STAGE.h - h) / 2;
  rr(x, y, w, h, 26); c.fillStyle = 'rgba(28,18,64,0.96)'; c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3.5; c.stroke();
  return { x, y, w, h };
}
function starsRow(cx, cy, n, size = 44) {
  for (let i = 0; i < 3; i++) {
    text(i < n ? '★' : '☆', cx + (i - 1) * (size + 14), cy, size, i < n ? '#ffd166' : '#5a4f8a');
  }
}

function drawTitle(t) {
  const { x, y, w } = overlayPanel(760, 560);
  text('🏮', 640, y + 62, 52, '#ffd166');
  outlined('HARBORLIGHT FESTIVAL', 640, y + 122, 54, '#ffd166');
  text('Spot the differences in the harbour night market!', 640, y + 166, 25, '#ffffff', 'center', 700);
  const lines = [
    'Two near-identical festival paintings — click either one',
    'where they differ and the spot rings in BOTH pictures.',
    `Six scenes, ${TOTAL_DIFFS} hidden differences, one ticking clock.`,
    'Wrong clicks cost 5 seconds. Hints glow around a hiding',
    'place. Quick finds build a combo multiplier!',
  ];
  lines.forEach((ln, i) => text(ln, 640, y + 212 + i * 32, 22, '#d9d2f5', 'center', 600));
  // campaign map
  SCENES.forEach((s, i) => {
    const cx = x + 92 + i * 116;
    c.beginPath(); c.arc(cx, y + 398, 34, 0, 7);
    c.fillStyle = ['#ff9e7d', '#7597de', '#8fb0c9', '#7b2d8b', '#1f9aaa', '#1c2a5e'][i]; c.fill();
    c.strokeStyle = '#ffd166'; c.lineWidth = 2.5; c.stroke();
    text(String(i + 1), cx, y + 399, 30, '#ffffff');
    text(`${s.diffs.length} spots`, cx, y + 452, 17, '#bdb2e8', 'center', 700);
  });
  button('play', 490, y + 478, 300, 58, '▶  START THE FESTIVAL', '#e4572e', 27);
}

function drawSceneDone() {
  const { y } = overlayPanel(640, 430);
  outlined('SCENE COMPLETE!', 640, y + 66, 48, '#2ee66b');
  text(scene().name, 640, y + 112, 27, '#ffffff', 'center', 800);
  starsRow(640, y + 172, game.stars[game.sceneIdx]);
  text(`Score ${game.score.toLocaleString('en-US')} · time left ${fmtTime(game.timeLeft)} · wrong clicks ${game.wrongs}`,
       640, y + 228, 24, '#d9d2f5', 'center', 700);
  text(`Next: ${SCENES[game.sceneIdx + 1].name} — ${SCENES[game.sceneIdx + 1].diffs.length} differences`,
       640, y + 270, 23, '#ffd166', 'center', 700);
  button('next', 470, y + 308, 340, 60, 'NEXT SCENE  ▶', '#e4572e', 28);
}

function drawCampaignDone() {
  const { x, y, w } = overlayPanel(820, 520);
  text('🎆', 640, y + 58, 50, '#ffd166');
  outlined('FESTIVAL COMPLETE!', 640, y + 116, 52, '#ffd166');
  text(`All ${TOTAL_DIFFS} differences found across the harbour`, 640, y + 160, 26, '#ffffff', 'center', 700);
  SCENES.forEach((s, i) => {
    const cx = x + 96 + i * 126;
    c.beginPath(); c.arc(cx, y + 226, 36, 0, 7);
    c.fillStyle = ['#ff9e7d', '#7597de', '#8fb0c9', '#7b2d8b', '#1f9aaa', '#1c2a5e'][i]; c.fill();
    c.strokeStyle = '#2ee66b'; c.lineWidth = 3; c.stroke();
    text('✓', cx, y + 227, 34, '#ffffff');
    starsRow(cx, y + 282, game.stars[i], 24);
  });
  const totalStars = game.stars.reduce((a, b) => a + b, 0);
  text(`FINAL SCORE ${game.score.toLocaleString('en-US')}`, 640, y + 344, 40, '#2ee66b');
  text(`★ ${totalStars}/18 · best combo x${game.bestCombo} · hints used ${game.hintsUsed} · wrong clicks ${game.totalWrongs}`,
       640, y + 390, 23, '#d9d2f5', 'center', 700);
  button('again', 480, y + 424, 320, 58, '↻  PLAY AGAIN', '#e4572e', 27);
}

function drawPaused() {
  const { y } = overlayPanel(520, 340);
  outlined('PAUSED', 640, y + 76, 52, '#ffd166');
  text('The lanterns wait for you…', 640, y + 128, 24, '#d9d2f5', 'center', 600);
  button('resume', 480, y + 168, 320, 56, '▶  RESUME', '#06a65a', 27);
  button('restart', 480, y + 240, 320, 56, '↻  RESTART SCENE', '#38618c', 25);
}
function drawTimeUp() {
  const { y } = overlayPanel(600, 380);
  outlined("TIME'S UP!", 640, y + 72, 52, '#ff5577');
  text(`${game.found.size} of ${scene().diffs.length} differences found in ${scene().name}`,
       640, y + 128, 25, '#ffffff', 'center', 700);
  text('The remaining spots stay hidden — for now.', 640, y + 168, 23, '#d9d2f5', 'center', 600);
  button('retry', 470, y + 212, 340, 60, '↻  TRY AGAIN', '#e4572e', 28);
  button('title', 470, y + 288, 340, 52, 'CAMPAIGN MAP', '#38618c', 24);
}

function draw(t) {
  game.buttons = [];
  const bg = c.createLinearGradient(0, 0, 0, STAGE.h);
  bg.addColorStop(0, '#241245'); bg.addColorStop(1, '#120b30');
  c.fillStyle = bg; c.fillRect(0, 0, STAGE.w, STAGE.h);
  drawPanels(t);
  drawHUD(t);
  if (game.mode === 'title') drawTitle(t);
  else if (game.mode === 'sceneDone') drawSceneDone();
  else if (game.mode === 'campaignDone') drawCampaignDone();
  else if (game.mode === 'paused') drawPaused();
  else if (game.mode === 'timeUp') drawTimeUp();
}

// ---------------------------------------------------------------- flow
function pressButton(id) {
  ensureAudio(); playClick();
  if (id === 'play') { game.score = 0; game.stars = [0, 0, 0, 0, 0, 0]; game.totalWrongs = 0; game.hintsUsed = 0; game.bestCombo = 0; startScene(0, false); }
  else if (id === 'next') startScene(game.sceneIdx + 1);
  else if (id === 'again') { game.score = 0; game.stars = [0, 0, 0, 0, 0, 0]; startScene(0, false); }
  else if (id === 'retry') { game.score = game.sceneStartScore; startScene(game.sceneIdx); }
  else if (id === 'restart') { game.score = game.sceneStartScore; startScene(game.sceneIdx); }
  else if (id === 'resume') game.mode = 'playing';
  else if (id === 'title') game.mode = 'title';
  else if (id === 'hint') useHint();
  else if (id === 'pause') togglePause();
}
function togglePause() {
  if (game.mode === 'playing') game.mode = 'paused';
  else if (game.mode === 'paused') game.mode = 'playing';
}

const input = attachInput(canvas, STAGE, {
  onPointer(x, y) {
    for (const b of game.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { pressButton(b.id); return; }
    }
    const hit = panelAt(x, y);
    if (hit && game.mode === 'playing') {
      game.reticle.visible = false;
      markAt(hit.u, hit.v);
    }
  },
  onMark() {
    if (game.mode === 'title') pressButton('play');
    else if (game.mode === 'sceneDone') pressButton('next');
    else if (game.mode === 'campaignDone') pressButton('again');
    else if (game.mode === 'timeUp') pressButton('retry');
    else if (game.mode === 'paused') pressButton('resume');
    else if (game.reticle.visible) markAt(game.reticle.u, game.reticle.v);
  },
  onHint: useHint,
  onPause: togglePause,
  onRestart() { if (game.mode === 'playing' || game.mode === 'paused') { game.score = game.sceneStartScore; startScene(game.sceneIdx); } },
  onNext() { if (game.mode === 'sceneDone') pressButton('next'); },
  onMute() { game.muted = !game.muted; },
});

// Deterministic screenshot setups (frozen clock, fixed finds).
function setupShot(kind) {
  const freeze = (idx, foundIds, score, timeLeft, combo, msg) => {
    startScene(idx, false);
    game.score = score; game.sceneStartScore = 0; game.timeLeft = timeLeft;
    game.combo = combo; game.clock = 42;
    for (const id of foundIds) { game.found.add(id); game.foundAt.set(id, 41.55); }
    say(msg, 999);
  };
  if (kind === 'cover') {
    freeze(5, ['lanternGone', 'sailPatch', 'reflection', 'awningRight'], 2840, 107, 4,
           '4 found — 5 still hiding in the festival lights!');
  } else if (kind === 'scene2') {
    freeze(1, ['lanternTeal', 'awningMid'], 940, 96, 2,
           'The lantern market glows — 4 differences remain.');
  } else if (kind === 'hint') {
    freeze(4, ['gullExtra', 'awningLeft', 'catColour'], 1710, 88, 3,
           'Hint glowing — spot the exact difference inside the ring!');
    game.hintId = 'crateStack'; game.hintUntil = 999; game.hintsLeft = 1;
  } else if (kind === 'complete') {
    freeze(5, [...SCENES[5].diffs], 9860, 64, 6, 'Festival complete!');
    game.stars = [3, 3, 2, 3, 2, 3]; game.bestCombo = 6; game.hintsUsed = 4; game.totalWrongs = 7;
    game.mode = 'campaignDone';
  } else if (kind === 'title') {
    startScene(1, false); game.mode = 'title'; game.clock = 42;
  }
}
if (SHOT) setupShot(SHOT);

// ---------------------------------------------------------------- loop
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
}
addEventListener('resize', resize); resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = SHOT ? 2.35 : now / 1000; // frozen animation in screenshots
  if (!SHOT && game.mode === 'playing') {
    game.clock += dt;
    game.timeLeft -= dt;
    input.pollReticle(dt, game.reticle);
    if (game.timeLeft <= 0) { game.timeLeft = 0; timeUp(); }
  } else if (!SHOT && game.mode !== 'paused') {
    game.clock += dt * 0; // overlays keep the scene clock still
    input.pollReticle(dt, game.reticle);
  }
  const scale = Math.min(canvas.width / STAGE.w, canvas.height / STAGE.h);
  c.setTransform(scale, 0, 0, scale, (canvas.width - STAGE.w * scale) / 2, (canvas.height - STAGE.h * scale) / 2);
  draw(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test/debug hook (also handy for curious players in the console).
window.__harbor = {
  game, SCENES, DIFF, PANELS,
  startScene, markAt, useHint,
  snapshot: () => ({
    mode: game.mode, scene: game.sceneIdx, found: [...game.found],
    left: left(), score: game.score, combo: game.combo,
    hintsLeft: game.hintsLeft, timeLeft: Math.round(game.timeLeft),
    wrongs: game.wrongs, hintId: game.hintId,
  }),
  diffPoint: (id, panel = 0) => ({
    x: PANELS[panel].x + DIFF[id].x * PANELS[panel].w,
    y: PANELS[panel].y + DIFF[id].y * PANELS[panel].h,
  }),
};
