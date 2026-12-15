// Harborlight Festival — the vector painter for one harbour picture.
// drawHarbor() paints the same richly detailed night-market harbour every
// time; the `active` set switches on that panel's designed differences, so
// the two panels are near-identical by construction and every difference
// sits inside a real object (a lantern, a sail, the cat, a crate of fish).

const OUT = 'rgba(24,18,48,0.55)';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, col, w) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
// Deterministic pseudo-random from an integer seed (stable stars, rain, waves).
function rnd(n) { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

export function drawHarbor(c, ox, oy, w, h, scene, active, t) {
  const X = (u) => ox + u * w, Y = (v) => oy + v * h, S = w / 600;
  const has = (id) => active.has(id);
  c.save();
  rr(c, ox, oy, w, h, 14); c.clip();

  // ---- sky, sun/moon, stars, clouds, fireworks ---------------------------
  const sky = c.createLinearGradient(0, oy, 0, Y(0.46));
  sky.addColorStop(0, scene.sky[0]); sky.addColorStop(0.55, scene.sky[1]); sky.addColorStop(1, scene.sky[2]);
  c.fillStyle = sky; c.fillRect(ox, oy, w, h * 0.47);
  for (let i = 0; i < scene.stars; i++) {
    const sx = X(rnd(i + 3)), sy = Y(rnd(i + 40) * 0.34), tw = 0.55 + 0.45 * Math.sin(t * 2 + i);
    circ(c, sx, sy, (1.1 + rnd(i + 9) * 1.6) * S, `rgba(255,250,220,${0.75 * tw})`);
  }
  if (has('starExtra')) { // one bright extra star, upper left
    const sx = X(0.205), sy = Y(0.065);
    circ(c, sx, sy, 9 * S, 'rgba(255,240,170,0.35)');
    poly(c, [[sx, sy - 11 * S], [sx + 3 * S, sy - 3 * S], [sx + 11 * S, sy], [sx + 3 * S, sy + 3 * S],
             [sx, sy + 11 * S], [sx - 3 * S, sy + 3 * S], [sx - 11 * S, sy], [sx - 3 * S, sy - 3 * S]], '#fff3b0');
  }
  // moon / sun with a soft halo
  circ(c, X(0.13), Y(scene.sunY), 34 * S, 'rgba(255,244,200,0.25)');
  circ(c, X(0.13), Y(scene.sunY), 23 * S, scene.sun);
  circ(c, X(0.122), Y(scene.sunY - 0.012), 4.5 * S, 'rgba(180,160,110,0.35)');
  circ(c, X(0.142), Y(scene.sunY + 0.018), 3.2 * S, 'rgba(180,160,110,0.30)');
  const cloud = (cx, cy, s, col) => {
    c.fillStyle = col;
    for (const [dx, dy, r] of [[-26, 4, 17], [0, -6, 23], [27, 4, 18], [2, 8, 20]]) {
      c.beginPath(); c.ellipse(X(cx) + dx * s * S, Y(cy) + dy * s * S, r * s * S, r * 0.62 * s * S, 0, 0, 7); c.fill();
    }
  };
  const cloudCol = scene.rain ? 'rgba(70,90,115,0.85)' : 'rgba(255,255,255,0.55)';
  cloud(0.30, 0.075, 0.85, cloudCol);
  cloud(has('cloudShift') ? 0.745 : 0.655, 0.075, 1.0, cloudCol);
  cloud(0.86, 0.045, 0.7, cloudCol);
  for (let f = 0; f < scene.fireworks; f++) {
    const fx = [0.42, 0.60, 0.24, 0.80][f], fy = [0.10, 0.16, 0.20, 0.09][f];
    const cols = ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0'];
    const grow = 0.82 + 0.18 * Math.sin(t * 1.4 + f * 2.1);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + f, len = (30 + (i % 3) * 9) * grow * S;
      line(c, X(fx) + Math.cos(a) * len * 0.35, Y(fy) + Math.sin(a) * len * 0.35,
              X(fx) + Math.cos(a) * len, Y(fy) + Math.sin(a) * len, cols[(f + i) % 4], 2.4 * S);
      circ(c, X(fx) + Math.cos(a) * len, Y(fy) + Math.sin(a) * len, 2.2 * S, cols[(f + i) % 4]);
    }
    circ(c, X(fx), Y(fy), 3.4 * S, '#fffbe8');
  }
  // gulls
  const gull = (gx, gy, s) => {
    const flap = Math.sin(t * 5 + gx * 20) * 3 * S;
    c.beginPath(); c.moveTo(X(gx) - 13 * s * S, Y(gy) + flap);
    c.quadraticCurveTo(X(gx) - 4 * s * S, Y(gy) - 7 * s * S, X(gx), Y(gy));
    c.quadraticCurveTo(X(gx) + 4 * s * S, Y(gy) - 7 * s * S, X(gx) + 13 * s * S, Y(gy) + flap);
    c.strokeStyle = 'rgba(30,35,60,0.8)'; c.lineWidth = 2.4 * s * S; c.stroke();
  };
  gull(0.44, 0.065, 1); gull(0.625, 0.115, 0.8); gull(0.36, 0.115, 0.7);
  if (has('gullExtra')) gull(0.565, 0.085, 0.95);

  // ---- lantern strings + bunting ------------------------------------------
  const lantern = (lx, ly, col, i) => {
    const sway = Math.sin(t * 1.6 + i * 1.3) * 2.2 * S;
    const px = X(lx) + sway, py = Y(ly);
    circ(c, px, py, 17 * S, 'rgba(255,190,90,0.28)');
    c.beginPath(); c.ellipse(px, py, 11.5 * S, 14 * S, 0, 0, 7);
    c.fillStyle = col; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.6 * S; c.stroke();
    line(c, px - 11 * S, py, px + 11 * S, py, 'rgba(90,40,20,0.45)', 1.4 * S);
    line(c, px, py - 14 * S, px, py - 20 * S, OUT, 1.6 * S);
    line(c, px, py + 14 * S, px, py + 21 * S, '#d90429', 2.4 * S);
    circ(c, px, py, 4 * S, 'rgba(255,246,200,0.9)');
  };
  const string = (pts) => {
    c.beginPath(); c.moveTo(X(pts[0][0]), Y(pts[0][1]));
    c.quadraticCurveTo(X(pts[1][0]), Y(pts[1][1]), X(pts[2][0]), Y(pts[2][1]));
    c.strokeStyle = 'rgba(25,20,45,0.75)'; c.lineWidth = 2 * S; c.stroke();
  };
  string([[0.01, 0.045], [0.25, 0.115], [0.50, 0.075]]);
  string([[0.50, 0.075], [0.75, 0.105], [0.99, 0.035]]);
  const lanternCols = ['#ff8500', '#ef476f', '#ffb703', '#06d6a0', '#ff5d8f', '#4cc9f0', '#ffd166'];
  const lanternAt = [[0.08, 0.088], [0.20, 0.122], [0.335, 0.145], [0.545, 0.132], [0.665, 0.118], [0.79, 0.095], [0.90, 0.072]];
  lanternAt.forEach(([lx, ly], i) => {
    if (i === 4 && has('lanternGone')) return;
    lantern(lx, ly, i === 2 && has('lanternTeal') ? '#00b4d8' : lanternCols[i], i);
  });
  // bunting under the lanterns
  string([[0.03, 0.165], [0.50, 0.245], [0.97, 0.155]]);
  const buntCols = ['#ef476f', '#ffd166', '#06d6a0', '#4cc9f0', '#ff8500'];
  for (let i = 0; i < 13; i++) {
    const u = 0.06 + i * 0.073, sag = Math.sin((u - 0.03) / 0.94 * Math.PI) * 0.052;
    const bx = X(u), by = Y(0.168 + sag);
    const col = i === 6 && has('buntingSwap') ? '#7b2d8b' : buntCols[i % 5];
    poly(c, [[bx - 9 * S, by], [bx + 9 * S, by], [bx, by + 19 * S]], col);
  }

  // ---- distant shore: clock tower, harbour houses, lighthouse -------------
  poly(c, [[X(0), Y(0.46)], [X(0), Y(0.38)], [X(0.30), Y(0.345)], [X(0.62), Y(0.375)], [X(1), Y(0.35)], [X(1), Y(0.46)]],
       'rgba(38,44,84,0.55)');
  // clock tower (left)
  c.fillStyle = '#5a4a72'; c.fillRect(X(0.048), Y(0.27), 0.054 * w, 0.19 * h);
  poly(c, [[X(0.042), Y(0.27)], [X(0.075), Y(0.215)], [X(0.108), Y(0.27)]], '#3d2c54');
  circ(c, X(0.075), Y(0.295), 15 * S, '#fdf6d8');
  c.beginPath(); c.arc(X(0.075), Y(0.295), 15 * S, 0, 7); c.strokeStyle = OUT; c.lineWidth = 2 * S; c.stroke();
  const handA = has('clockHands') ? -0.6 : 2.2, handB = has('clockHands') ? 1.9 : -1.2;
  line(c, X(0.075), Y(0.295), X(0.075) + Math.cos(handA) * 10 * S, Y(0.295) + Math.sin(handA) * 10 * S, '#33244d', 2.6 * S);
  line(c, X(0.075), Y(0.295), X(0.075) + Math.cos(handB) * 7 * S, Y(0.295) + Math.sin(handB) * 7 * S, '#33244d', 2.6 * S);
  // harbour houses with lit windows
  const houses = [[0.13, 0.365, 0.085, '#6d597a'], [0.225, 0.35, 0.075, '#7f5539'], [0.315, 0.37, 0.09, '#355070'],
                  [0.42, 0.355, 0.08, '#6d597a'], [0.515, 0.375, 0.07, '#7f5539'], [0.60, 0.36, 0.085, '#355070']];
  houses.forEach(([hx, hy, hw, col], hi) => {
    c.fillStyle = col; c.fillRect(X(hx), Y(hy), hw * w, (0.46 - hy) * h);
    poly(c, [[X(hx - 0.008), Y(hy)], [X(hx + hw / 2), Y(hy - 0.045)], [X(hx + hw + 0.008), Y(hy)]], '#2e2440');
    for (let wy = 0; wy < 2; wy++) for (let wx = 0; wx < 2; wx++) {
      const isTarget = hi === 3 && wx === 1 && wy === 0; // window at ~(0.455, 0.365+)
      const lit = !(isTarget && has('windowDark'));
      c.fillStyle = lit ? '#ffd97a' : '#22283f';
      c.fillRect(X(hx + 0.014 + wx * (hw - 0.032)), Y(hy + 0.018 + wy * 0.038), 11 * S, 13 * S);
    }
  });
  // lighthouse on its rock (right)
  poly(c, [[X(0.845), Y(0.47)], [X(0.875), Y(0.42)], [X(0.94), Y(0.42)], [X(0.97), Y(0.47)]], '#3a3f5c');
  const beam = c.createLinearGradient(X(0.905), Y(0.205), X(0.45), Y(0.30));
  beam.addColorStop(0, 'rgba(255,240,180,0.30)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
  poly(c, [[X(0.905), Y(0.19)], [X(0.45), Y(0.24)], [X(0.45), Y(0.37)], [X(0.905), Y(0.22)]], beam);
  for (let i = 0; i < 4; i++) {
    const y0 = 0.235 + i * 0.052, inset = i * 0.0035;
    const band = i === 2 && has('lighthouseBand') ? '#4361ee' : (i % 2 ? '#f1fa8c' : '#e63946');
    c.fillStyle = i % 2 === 0 && i !== 2 ? '#e63946' : band;
    if (i % 2 === 1) c.fillStyle = '#f8f4e3';
    c.fillRect(X(0.878 + inset), Y(y0), (0.054 - inset * 2) * w, 0.052 * h);
  }
  c.fillStyle = '#2e2440'; c.fillRect(X(0.872), Y(0.222), 0.066 * w, 0.016 * h);
  const lampOn = !has('lighthouseLamp');
  if (lampOn) circ(c, X(0.905), Y(0.205), 19 * S, 'rgba(255,236,160,0.45)');
  rr(c, X(0.888), Y(0.186), 0.034 * w, 0.038 * h, 3 * S);
  c.fillStyle = lampOn ? '#ffe66d' : '#39405e'; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 1.8 * S; c.stroke();
  poly(c, [[X(0.882), Y(0.186)], [X(0.905), Y(0.152)], [X(0.928), Y(0.186)]], '#2e2440');
  c.fillStyle = '#22283f'; c.fillRect(X(0.897), Y(0.385), 10 * S, 16 * S); // lighthouse door

  // ---- sea, reflections, buoy ---------------------------------------------
  const sea = c.createLinearGradient(0, Y(0.46), 0, Y(0.68));
  sea.addColorStop(0, scene.sea[0]); sea.addColorStop(1, scene.sea[1]);
  c.fillStyle = sea; c.fillRect(ox, Y(0.46), w, h * 0.22);
  for (let i = 0; i < 46; i++) {
    const wx = rnd(i + 70), wy = 0.475 + rnd(i + 90) * 0.19;
    const drift = Math.sin(t * 1.3 + i * 1.7) * 4 * S;
    line(c, X(wx) + drift, Y(wy), X(wx) + drift + (14 + rnd(i) * 22) * S, Y(wy),
         'rgba(255,255,255,0.20)', 2 * S);
  }
  // lantern reflections shimmering on the water
  lanternAt.forEach(([lx], i) => {
    if (i === 2 && has('reflection')) return;
    if (i === 4 && has('lanternGone')) return;
    for (let k = 0; k < 4; k++) {
      const wob = Math.sin(t * 2.4 + i * 2 + k) * 3 * S;
      line(c, X(lx) - (10 - k * 2) * S + wob, Y(0.615 + k * 0.016), X(lx) + (10 - k * 2) * S + wob,
           Y(0.615 + k * 0.016), i === 2 && has('lanternTeal') ? 'rgba(0,180,216,0.55)' : 'rgba(255,183,90,0.55)', 2.6 * S);
    }
  });
  // buoy
  const bob = Math.sin(t * 2 + 1) * 2.5 * S;
  poly(c, [[X(0.512), Y(0.648) + bob], [X(0.548), Y(0.648) + bob], [X(0.54), Y(0.612) + bob], [X(0.52), Y(0.612) + bob]],
       has('buoyColour') ? '#06d6a0' : '#e63946');
  c.fillStyle = '#f8f4e3'; c.fillRect(X(0.517), Y(0.626) + bob, 0.026 * w, 0.010 * h);
  circ(c, X(0.53), Y(0.606) + bob, 4.5 * S, '#ffd166');

  // ---- sailboat (left) ------------------------------------------------------
  const boatBob = Math.sin(t * 1.5) * 2 * S;
  line(c, X(0.285), Y(0.265) + boatBob, X(0.285), Y(0.60) + boatBob, '#4a3220', 4.5 * S); // mast
  // main sail
  poly(c, [[X(0.282), Y(0.285) + boatBob], [X(0.282), Y(0.575) + boatBob], [X(0.165), Y(0.575) + boatBob]], '#fdf6e3');
  c.beginPath(); c.moveTo(X(0.282), Y(0.285) + boatBob); c.lineTo(X(0.282), Y(0.575) + boatBob);
  c.lineTo(X(0.165), Y(0.575) + boatBob); c.closePath();
  c.strokeStyle = OUT; c.lineWidth = 1.8 * S; c.stroke();
  // sail stripe near the foot
  poly(c, [[X(0.278), Y(0.50) + boatBob], [X(0.278), Y(0.545) + boatBob], [X(0.196), Y(0.545) + boatBob], [X(0.207), Y(0.50) + boatBob]],
       has('sailStripe') ? '#4361ee' : '#ef476f');
  if (has('sailPatch')) {
    rr(c, X(0.218), Y(0.40) + boatBob, 0.034 * w, 0.05 * h, 3 * S);
    c.fillStyle = '#ffb703'; c.fill(); c.strokeStyle = 'rgba(90,50,10,0.7)';
    c.setLineDash([4 * S, 3 * S]); c.lineWidth = 1.8 * S; c.stroke(); c.setLineDash([]);
  }
  // jib sail + mast flag
  poly(c, [[X(0.29), Y(0.30) + boatBob], [X(0.29), Y(0.575) + boatBob], [X(0.375), Y(0.575) + boatBob]], 'rgba(255,240,214,0.92)');
  const wave = Math.sin(t * 6) * 2 * S;
  poly(c, [[X(0.285), Y(0.265) + boatBob], [X(0.332), Y(0.278) + boatBob + wave], [X(0.285), Y(0.295) + boatBob]],
       has('mastFlag') ? '#06d6a0' : '#e63946');
  // hull
  poly(c, [[X(0.145), Y(0.575) + boatBob], [X(0.40), Y(0.575) + boatBob], [X(0.365), Y(0.635) + boatBob], [X(0.185), Y(0.635) + boatBob]], '#9c6644');
  c.fillStyle = '#e63946'; c.fillRect(X(0.158), Y(0.578) + boatBob, 0.228 * w, 0.012 * h);
  circ(c, X(0.235), Y(0.605) + boatBob, 5 * S, '#fdf6d8'); circ(c, X(0.285), Y(0.605) + boatBob, 5 * S, '#fdf6d8');
  circ(c, X(0.335), Y(0.605) + boatBob, 5 * S, '#fdf6d8');

  // ---- fishing boat (right) -------------------------------------------------
  const fb = Math.sin(t * 1.5 + 2) * 2 * S;
  poly(c, [[X(0.615), Y(0.555) + fb], [X(0.865), Y(0.555) + fb], [X(0.825), Y(0.64) + fb], [X(0.65), Y(0.64) + fb]], '#38618c');
  c.fillStyle = has('boatName') ? '#ffd166' : '#e63946';
  c.fillRect(X(0.628), Y(0.612) + fb, 0.222 * w, 0.014 * h);
  [0.68, 0.735, 0.79].forEach((px, i) => {
    if (i === 1 && has('portholes')) return;
    circ(c, X(px), Y(0.585) + fb, 7 * S, '#fdf6d8');
    c.beginPath(); c.arc(X(px), Y(0.585) + fb, 7 * S, 0, 7); c.strokeStyle = OUT; c.lineWidth = 1.6 * S; c.stroke();
  });
  // cabin, funnel, crates on deck
  c.fillStyle = '#f8f4e3'; c.fillRect(X(0.755), Y(0.475) + fb, 0.075 * w, 0.08 * h);
  poly(c, [[X(0.748), Y(0.475) + fb], [X(0.792), Y(0.44) + fb], [X(0.837), Y(0.475) + fb]], '#9c6644');
  c.fillStyle = '#ffd97a'; c.fillRect(X(0.768), Y(0.492) + fb, 13 * S, 13 * S); c.fillRect(X(0.798), Y(0.492) + fb, 13 * S, 13 * S);
  c.fillStyle = '#495057'; c.fillRect(X(0.71), Y(0.485) + fb, 0.02 * w, 0.07 * h);
  circ(c, X(0.72), Y(0.47) + fb + Math.sin(t * 2) * 1.5 * S, 6 * S, 'rgba(240,240,240,0.65)');
  circ(c, X(0.712), Y(0.448) + fb, 8 * S, 'rgba(240,240,240,0.45)');
  c.fillStyle = '#b07d4f'; c.fillRect(X(0.645), Y(0.52) + fb, 0.045 * w, 0.035 * h);
  c.strokeStyle = OUT; c.lineWidth = 1.4 * S; c.strokeRect(X(0.645), Y(0.52) + fb, 0.045 * w, 0.035 * h);

  // ---- dock -----------------------------------------------------------------
  c.fillStyle = scene.dock; c.fillRect(ox, Y(0.68), w, h * 0.32);
  for (let i = 0; i < 9; i++) line(c, ox, Y(0.68 + i * 0.04), ox + w, Y(0.68 + i * 0.04), 'rgba(40,22,10,0.35)', 1.6 * S);
  for (let i = 0; i < 14; i++) line(c, X(i / 13), Y(0.68), X(i / 13 - 0.03), Y(1), 'rgba(40,22,10,0.22)', 1.4 * S);
  c.fillStyle = 'rgba(255,220,160,0.16)'; c.fillRect(ox, Y(0.68), w, 0.012 * h);
  if (scene.rain) { // puddles
    for (const [px, py, pr] of [[0.20, 0.955, 42], [0.55, 0.975, 52], [0.85, 0.95, 38]]) {
      c.beginPath(); c.ellipse(X(px), Y(py), pr * S, pr * 0.22 * S, 0, 0, 7);
      c.fillStyle = 'rgba(170,205,235,0.5)'; c.fill();
    }
  }

  // ---- market stalls ----------------------------------------------------------
  const stall = (sx, awning, kind, idx) => {
    const sw = 0.30;
    // posts + counter
    c.fillStyle = '#5d3a1e';
    c.fillRect(X(sx + 0.012), Y(0.735), 7 * S, 0.245 * h);
    c.fillRect(X(sx + sw - 0.024), Y(0.735), 7 * S, 0.245 * h);
    c.fillStyle = '#7c4f2e'; c.fillRect(X(sx + 0.01), Y(0.875), (sw - 0.02) * w, 0.105 * h);
    c.fillStyle = '#96613a'; c.fillRect(X(sx + 0.004), Y(0.862), (sw - 0.008) * w, 0.02 * h);
    for (let i = 0; i < 4; i++) line(c, X(sx + 0.03 + i * 0.07), Y(0.885), X(sx + 0.03 + i * 0.07), Y(0.97), 'rgba(40,22,10,0.4)', 1.6 * S);
    // shadowed interior + hanging goods silhouettes
    c.fillStyle = 'rgba(35,20,40,0.55)'; c.fillRect(X(sx + 0.02), Y(0.745), (sw - 0.04) * w, 0.12 * h);
    for (let i = 0; i < 5; i++) {
      const gx = sx + 0.045 + i * 0.052;
      line(c, X(gx), Y(0.75), X(gx), Y(0.775), 'rgba(255,220,160,0.6)', 1.4 * S);
      circ(c, X(gx), Y(0.788), 6.5 * S, ['#ffd166', '#ef476f', '#06d6a0', '#ff8500', '#4cc9f0'][(i + idx) % 5]);
    }
    // striped awning (scalloped edge)
    const midPattern = idx === 1 && has('awningMid');
    for (let i = 0; i < 8; i++) {
      const ax = sx - 0.012 + i * ((sw + 0.024) / 8);
      c.fillStyle = i % 2 ? '#fdf6e3' : awning;
      c.beginPath();
      c.moveTo(X(ax), Y(0.745)); c.lineTo(X(ax + (sw + 0.024) / 8), Y(0.745));
      c.lineTo(X(ax + (sw + 0.024) / 8 - 0.004), Y(0.688)); c.lineTo(X(ax + 0.004), Y(0.688));
      c.closePath(); c.fill();
      c.beginPath(); c.arc(X(ax + (sw + 0.024) / 16), Y(0.745), ((sw + 0.024) / 16) * w, 0, Math.PI);
      c.fillStyle = i % 2 ? '#fdf6e3' : awning; c.fill();
      if (midPattern && i % 2 === 0) circ(c, X(ax + (sw + 0.024) / 16), Y(0.716), 5.5 * S, '#fdf6e3');
    }
    // string lights under awning
    for (let i = 0; i < 7; i++) {
      const lx = sx + 0.025 + i * 0.042, ly = 0.758 + Math.sin(i / 6 * Math.PI) * 0.012;
      circ(c, X(lx), Y(ly), 3.6 * S, i % 2 ? '#ffd166' : '#ff9e7d');
    }
    // goods on the counter
    if (kind === 'fish') {
      c.fillStyle = '#b07d4f'; c.fillRect(X(sx + 0.035), Y(0.838), 0.15 * w, 0.032 * h);
      c.strokeStyle = OUT; c.lineWidth = 1.4 * S; c.strokeRect(X(sx + 0.035), Y(0.838), 0.15 * w, 0.032 * h);
      const nFish = has('fishCount') ? 2 : 3;
      for (let i = 0; i < nFish; i++) {
        const fx = sx + 0.062 + i * 0.048, fy = 0.848;
        c.beginPath(); c.ellipse(X(fx), Y(fy), 17 * S, 7 * S, -0.25, 0, 7);
        c.fillStyle = '#a9d6e5'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.2 * S; c.stroke();
        poly(c, [[X(fx) + 15 * S, Y(fy) - 4 * S], [X(fx) + 24 * S, Y(fy) - 10 * S], [X(fx) + 24 * S, Y(fy) + 3 * S]], '#5e8fb8');
        circ(c, X(fx) - 10 * S, Y(fy) - 2 * S, 2.2 * S, '#1d3557');
      }
      // second crate of shells
      c.fillStyle = '#96613a'; c.fillRect(X(sx + 0.20), Y(0.842), 0.075 * w, 0.028 * h);
      for (let i = 0; i < 4; i++) circ(c, X(sx + 0.215 + i * 0.018), Y(0.845), 5 * S, ['#ffb4a2', '#ffcdb2', '#e5989b', '#ffb4a2'][i]);
    } else if (kind === 'fruit') {
      const fruitCol = has('fruitColour') ? '#7b2d8b' : '#ff8500';
      for (let pile = 0; pile < 2; pile++) {
        const px = sx + 0.075 + pile * 0.13;
        poly(c, [[X(px - 0.045), Y(0.872)], [X(px + 0.045), Y(0.872)], [X(px + 0.032), Y(0.838)], [X(px - 0.032), Y(0.838)]], '#b07d4f');
        const col = pile === 0 ? fruitCol : '#e63946';
        [[-0.02, 0.832], [0, 0.826], [0.02, 0.832], [-0.01, 0.818], [0.012, 0.818]].forEach(([dx, dy]) => {
          circ(c, X(px + dx), Y(dy), 8.5 * S, col);
          circ(c, X(px + dx) - 3 * S, Y(dy) - 3 * S, 2.4 * S, 'rgba(255,255,255,0.55)');
        });
      }
    } else { // jars & bottles
      for (let i = 0; i < 5; i++) {
        const jx = sx + 0.045 + i * 0.05;
        const col = i === 1 && has('jarColour') ? '#06d6a0' : ['#ef476f', '#ffb703', '#4cc9f0', '#ff8500', '#c9184a'][i];
        rr(c, X(jx), Y(0.822), 0.032 * w, 0.05 * h, 5 * S);
        c.fillStyle = col; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.3 * S; c.stroke();
        c.fillStyle = '#5d3a1e'; c.fillRect(X(jx + 0.004), Y(0.814), 0.024 * w, 0.01 * h);
        c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(X(jx + 0.006), Y(0.83), 4 * S, 0.032 * h);
      }
    }
  };
  const awn = [
    has('awningLeft') ? '#4361ee' : scene.awnings[0],
    scene.awnings[1],
    has('awningRight') ? '#06d6a0' : scene.awnings[2],
  ];
  stall(0.03, awn[0], 'fish', 0);
  stall(0.36, awn[1], 'fruit', 1);
  stall(0.69, awn[2], 'jars', 2);

  // hanging sign on the middle stall
  line(c, X(0.475), Y(0.758), X(0.475), Y(0.782), OUT, 1.6 * S);
  line(c, X(0.545), Y(0.758), X(0.545), Y(0.782), OUT, 1.6 * S);
  rr(c, X(0.462), Y(0.782), 0.096 * w, 0.04 * h, 6 * S);
  c.fillStyle = '#fdf6d8'; c.fill(); c.strokeStyle = '#7c4f2e'; c.lineWidth = 2.4 * S; c.stroke();
  if (has('signIcon')) { // a star instead of the word
    const sx = X(0.51), sy = Y(0.802);
    poly(c, [[sx, sy - 11 * S], [sx + 3.4 * S, sy - 3.4 * S], [sx + 11 * S, sy - 3 * S], [sx + 5 * S, sy + 2.6 * S],
             [sx + 7 * S, sy + 10 * S], [sx, sy + 5.4 * S], [sx - 7 * S, sy + 10 * S], [sx - 5 * S, sy + 2.6 * S],
             [sx - 11 * S, sy - 3 * S], [sx - 3.4 * S, sy - 3.4 * S]], '#e4572e');
  } else {
    c.fillStyle = '#7c2d12'; c.font = `900 ${17 * S}px system-ui, sans-serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(scene.sign, X(0.51), Y(0.803));
  }

  // ---- dock props: lamp, cat, crates, barrel, rope, crab, visitors ----------
  // dock lamp in the left gap
  line(c, X(0.345), Y(0.985), X(0.345), Y(0.685), '#2e2440', 5 * S);
  line(c, X(0.345), Y(0.685), X(0.335), Y(0.665), '#2e2440', 4 * S);
  const lampLit = !has('lampGlow');
  if (lampLit) circ(c, X(0.335), Y(0.66), 20 * S, 'rgba(255,220,130,0.35)');
  circ(c, X(0.335), Y(0.66), 9 * S, lampLit ? '#ffe66d' : '#4a5068');
  c.beginPath(); c.arc(X(0.335), Y(0.66), 9 * S, 0, 7); c.strokeStyle = OUT; c.lineWidth = 1.8 * S; c.stroke();
  poly(c, [[X(0.318), Y(0.648)], [X(0.335), Y(0.63)], [X(0.352), Y(0.648)]], '#2e2440');
  // second lamp, right gap (never a difference)
  line(c, X(0.678), Y(0.985), X(0.678), Y(0.695), '#2e2440', 5 * S);
  circ(c, X(0.678), Y(0.678), 18 * S, 'rgba(255,220,130,0.30)');
  circ(c, X(0.678), Y(0.678), 8.5 * S, '#ffe66d');
  poly(c, [[X(0.662), Y(0.666)], [X(0.678), Y(0.65)], [X(0.694), Y(0.666)]], '#2e2440');

  // harbour cat sitting by the lamp post
  const catCol = has('catColour') ? '#8d99ae' : '#f4842c';
  const catDark = has('catColour') ? '#5c677d' : '#c75b12';
  const cx = X(0.345), cy = Y(0.905);
  c.beginPath(); c.ellipse(cx, cy + 16 * S, 17 * S, 20 * S, 0, 0, 7); c.fillStyle = catCol; c.fill();
  circ(c, cx, cy - 12 * S, 14 * S, catCol);
  poly(c, [[cx - 13 * S, cy - 20 * S], [cx - 10 * S, cy - 34 * S], [cx - 2 * S, cy - 24 * S]], catCol);
  poly(c, [[cx + 13 * S, cy - 20 * S], [cx + 10 * S, cy - 34 * S], [cx + 2 * S, cy - 24 * S]], catCol);
  poly(c, [[cx - 10 * S, cy - 23 * S], [cx - 9 * S, cy - 30 * S], [cx - 4 * S, cy - 24 * S]], '#ffb4a2');
  poly(c, [[cx + 10 * S, cy - 23 * S], [cx + 9 * S, cy - 30 * S], [cx + 4 * S, cy - 24 * S]], '#ffb4a2');
  circ(c, cx - 5.5 * S, cy - 13 * S, 2.4 * S, '#1d3557'); circ(c, cx + 5.5 * S, cy - 13 * S, 2.4 * S, '#1d3557');
  poly(c, [[cx - 2.4 * S, cy - 7 * S], [cx + 2.4 * S, cy - 7 * S], [cx, cy - 4 * S]], '#e5989b');
  for (let i = 0; i < 3; i++) line(c, cx - 10 * S, cy + (6 + i * 9) * S, cx + 10 * S, cy + (6 + i * 9) * S, catDark, 2.6 * S);
  c.beginPath(); c.moveTo(cx + 15 * S, cy + 30 * S);
  c.quadraticCurveTo(cx + 34 * S, cy + 26 * S, cx + 30 * S, cy + 6 * S + Math.sin(t * 2.2) * 3 * S);
  c.strokeStyle = catCol; c.lineWidth = 7 * S; c.lineCap = 'round'; c.stroke();
  c.beginPath(); c.ellipse(cx, cy + 38 * S, 20 * S, 5 * S, 0, 0, 7);
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fill();

  // crate stack in the right gap
  const crate = (px, py, s) => {
    c.fillStyle = '#b07d4f'; c.fillRect(X(px), Y(py), s * w, s * 0.72 * h);
    c.strokeStyle = OUT; c.lineWidth = 1.5 * S; c.strokeRect(X(px), Y(py), s * w, s * 0.72 * h);
    line(c, X(px), Y(py), X(px + s), Y(py + s * 0.72), 'rgba(70,40,15,0.55)', 1.6 * S);
    line(c, X(px + s), Y(py), X(px), Y(py + s * 0.72), 'rgba(70,40,15,0.55)', 1.6 * S);
  };
  crate(0.645, 0.925, 0.052);
  if (!has('crateStack')) crate(0.65, 0.872, 0.044);
  // barrel at the far left
  if (!has('barrelGone')) {
    const bx = X(0.055), by = Y(0.935);
    c.beginPath(); c.ellipse(bx, by, 19 * S, 27 * S, 0, 0, 7); c.fillStyle = '#96613a'; c.fill();
    c.strokeStyle = OUT; c.lineWidth = 1.6 * S; c.stroke();
    for (const dy of [-16, 0, 16]) {
      c.beginPath(); c.ellipse(bx, by + dy * S, 19 * S, 6 * S, 0, 0.15, Math.PI - 0.15);
      c.strokeStyle = '#495057'; c.lineWidth = 3 * S; c.stroke();
    }
    c.beginPath(); c.ellipse(bx, by - 26 * S, 15 * S, 5 * S, 0, 0, 7); c.fillStyle = '#b07d4f'; c.fill();
  }
  // coiled rope at the far right
  const ropeCol = has('ropeCoil') ? '#4361ee' : '#d9b380';
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.ellipse(X(0.955), Y(0.945 - i * 0.016), (20 - i * 4.5) * S, (8 - i * 1.6) * S, 0, 0, 7);
    c.strokeStyle = ropeCol; c.lineWidth = 5 * S; c.stroke();
  }
  // crab (only in the changed picture)
  if (has('crabExtra')) {
    const kx = X(0.65), ky = Y(0.945), scut = Math.sin(t * 7) * 1.5 * S;
    for (const dir of [-1, 1]) for (let i = 0; i < 3; i++) {
      line(c, kx + dir * 12 * S, ky + 2 * S, kx + dir * (24 + i * 3) * S, ky + (8 + i * 4) * S + scut, '#d90429', 3 * S);
    }
    c.beginPath(); c.ellipse(kx, ky, 17 * S, 11 * S, 0, 0, 7); c.fillStyle = '#ef233c'; c.fill();
    circ(c, kx - 20 * S, ky - 10 * S, 8 * S, '#ef233c'); circ(c, kx + 20 * S, ky - 10 * S, 8 * S, '#ef233c');
    circ(c, kx - 6 * S, ky - 13 * S, 3.4 * S, '#fff'); circ(c, kx + 6 * S, ky - 13 * S, 3.4 * S, '#fff');
    circ(c, kx - 6 * S, ky - 13 * S, 1.7 * S, '#1d3557'); circ(c, kx + 6 * S, ky - 13 * S, 1.7 * S, '#1d3557');
  }
  // festival visitors (silhouettes with coloured coats, backs to us)
  const visitor = (vx, coat, hat) => {
    const px = X(vx), py = Y(0.985);
    c.beginPath(); c.ellipse(px, py + 6 * S, 17 * S, 5 * S, 0, 0, 7);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fill();
    poly(c, [[px - 14 * S, py], [px - 10 * S, py - 52 * S], [px + 10 * S, py - 52 * S], [px + 14 * S, py]], coat);
    circ(c, px, py - 62 * S, 10.5 * S, '#e8b08a');
    c.beginPath(); c.arc(px, py - 66 * S, 11.5 * S, Math.PI, 0); c.fillStyle = hat; c.fill();
    c.fillRect(px - 15 * S, py - 68 * S, 30 * S, 4 * S);
  };
  visitor(0.155, '#4361ee', '#ffd166');
  visitor(0.575, '#c9184a', '#f8f4e3');
  visitor(0.885, '#2a9d8f', '#ef476f');

  // ---- weather + atmosphere ---------------------------------------------------
  if (scene.rain) {
    c.strokeStyle = 'rgba(210,230,250,0.55)'; c.lineWidth = 1.7 * S;
    for (let i = 0; i < 90; i++) {
      const rx = rnd(i + 200), ry = (rnd(i + 300) + t * 0.55) % 1;
      line(c, X(rx), Y(ry), X(rx) - 7 * S, Y(ry) + 17 * S, 'rgba(210,230,250,0.5)', 1.7 * S);
    }
    // umbrellas over two visitors
    for (const [ux, col] of [[0.155, '#e63946'], [0.885, '#ffd166']]) {
      c.beginPath(); c.arc(X(ux), Y(0.885), 34 * S, Math.PI, 0); c.fillStyle = col; c.fill();
      line(c, X(ux), Y(0.885), X(ux), Y(0.945), '#2e2440', 3 * S);
    }
  }
  if (scene.fog > 0) {
    const fog = c.createLinearGradient(0, Y(0.38), 0, Y(0.62));
    fog.addColorStop(0, 'rgba(255,255,255,0)');
    fog.addColorStop(0.5, `rgba(255,255,255,${scene.fog})`);
    fog.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = fog; c.fillRect(ox, Y(0.38), w, h * 0.24);
  }
  // warm vignette to unify the painting
  const vig = c.createRadialGradient(ox + w / 2, oy + h / 2, w * 0.42, ox + w / 2, oy + h / 2, w * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(10,6,30,0.28)');
  c.fillStyle = vig; c.fillRect(ox, oy, w, h);
  c.restore();
  // panel frame
  rr(c, ox, oy, w, h, 14);
  c.strokeStyle = 'rgba(255,214,150,0.85)'; c.lineWidth = 3; c.stroke();
}
