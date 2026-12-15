// Harborlight Festival — difference hit-testing, scoring and marker painting.
// A click in either panel is tested against the same normalised difference
// positions, so finding a difference rings it in BOTH pictures at once.

import { DIFF } from './1-scenes.js';

// Panel geometry on the 1280x720 logical stage (shared by input + markers).
export const PANELS = [
  { x: 22, y: 104, w: 606, h: 556 },
  { x: 652, y: 104, w: 606, h: 556 },
];

export function panelAt(px, py) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h) {
      return { panel: i, u: (px - p.x) / p.w, v: (py - p.y) / p.h };
    }
  }
  return null;
}

// Which unfound difference (if any) sits under normalised point (u, v)?
// Tolerance is generous — a near click on the right object still counts —
// but the nearest difference wins so overlapping rings stay unambiguous.
export function differenceAt(scene, found, u, v) {
  let best = null, bestDist = Infinity;
  for (const id of scene.diffs) {
    if (found.has(id)) continue;
    const d = DIFF[id];
    const dist = Math.hypot((u - d.x) * 1.09, v - d.y); // panels are ~1.09:1
    if (dist < Math.max(d.r, 0.052) && dist < bestDist) { best = id; bestDist = dist; }
  }
  return best;
}

// Score for a find: base points, a combo multiplier for quick successive
// finds, and a small bonus for finding it early in the scene.
export function findScore(combo, timeLeft, timeTotal) {
  return Math.round((100 + combo * 25) * (1 + 0.5 * (timeLeft / timeTotal)));
}
export const WRONG_TIME_PENALTY = 5;   // seconds
export const WRONG_SCORE_PENALTY = 50; // points

// The satisfying found-marker: a bold double ring with a tick badge,
// painted identically on both panels. `pop` (0..1) animates the landing.
export function drawFoundMarker(c, panel, id, pop = 1) {
  const d = DIFF[id];
  const cx = panel.x + d.x * panel.w, cy = panel.y + d.y * panel.h;
  const r = Math.max(d.r * panel.w, 30) * (0.7 + 0.3 * pop);
  c.save();
  c.beginPath(); c.arc(cx, cy, r + 5, 0, 7);
  c.strokeStyle = 'rgba(10,20,40,0.55)'; c.lineWidth = 9; c.stroke();
  c.beginPath(); c.arc(cx, cy, r, 0, 7);
  c.strokeStyle = '#2ee66b'; c.lineWidth = 6; c.stroke();
  c.beginPath(); c.arc(cx, cy, r - 7, 0, 7);
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2.5; c.stroke();
  // tick badge at the ring's upper right
  const bx = cx + r * 0.72, by = cy - r * 0.72;
  c.beginPath(); c.arc(bx, by, 13, 0, 7); c.fillStyle = '#2ee66b'; c.fill();
  c.strokeStyle = '#0b3d20'; c.lineWidth = 2.5; c.stroke();
  c.beginPath(); c.moveTo(bx - 6, by); c.lineTo(bx - 1.5, by + 5); c.lineTo(bx + 7, by - 5.5);
  c.strokeStyle = '#06351a'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  c.restore();
}

// Sparkle burst when a difference lands (deterministic per id + age).
export function drawSparkles(c, panel, id, age) {
  if (age > 0.9) return;
  const d = DIFF[id];
  const cx = panel.x + d.x * panel.w, cy = panel.y + d.y * panel.h;
  const cols = ['#ffd166', '#2ee66b', '#ffffff', '#ff9e7d'];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + id.length;
    const dist = 18 + age * 62 + (i % 3) * 7;
    const alpha = Math.max(0, 1 - age / 0.9);
    c.beginPath();
    c.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist - age * 16, 3.6 - age * 2, 0, 7);
    c.fillStyle = cols[i % 4]; c.globalAlpha = alpha; c.fill(); c.globalAlpha = 1;
  }
}

// Wrong-click feedback: a red cross that fades, mirrored on both panels.
export function drawWrongMark(c, panel, u, v, age) {
  if (age > 0.8) return;
  const cx = panel.x + u * panel.w, cy = panel.y + v * panel.h, s = 17;
  c.save(); c.globalAlpha = Math.max(0, 1 - age / 0.8);
  c.beginPath(); c.arc(cx, cy, 24, 0, 7);
  c.fillStyle = 'rgba(217,4,41,0.22)'; c.fill();
  c.strokeStyle = '#ff3355'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(cx - s, cy - s); c.lineTo(cx + s, cy + s);
  c.moveTo(cx + s, cy - s); c.lineTo(cx - s, cy + s);
  c.stroke(); c.restore();
}

// Hint: a pulsing dashed ring around the AREA (never the exact spot),
// drawn on both panels so the player still has to do the spotting.
export function drawHintRing(c, panel, id, t) {
  const d = DIFF[id];
  const r = 88 + Math.sin(t * 4.5) * 8;
  // Keep the whole ring inside the picture, even for dock-level differences.
  const cx = Math.min(panel.x + panel.w - r - 6, Math.max(panel.x + r + 6, panel.x + d.x * panel.w));
  const cy = Math.min(panel.y + panel.h - r - 6, Math.max(panel.y + r + 26, panel.y + d.y * panel.h));
  c.save();
  c.beginPath(); c.arc(cx, cy, r, 0, 7);
  c.fillStyle = 'rgba(255,209,102,0.13)'; c.fill();
  c.setLineDash([14, 10]); c.lineDashOffset = -t * 46;
  c.strokeStyle = '#ffd166'; c.lineWidth = 5; c.stroke();
  c.setLineDash([]);
  c.font = '900 26px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ffd166';
  c.strokeStyle = 'rgba(20,14,40,0.85)'; c.lineWidth = 5;
  const label = 'HINT';
  c.strokeText(label, cx, cy - r - 18); c.fillText(label, cx, cy - r - 18);
  c.restore();
}
