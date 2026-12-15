// Harborlight Festival — mouse, touch and keyboard input.
// Pointer clicks are converted to the 1280x720 logical stage; the keyboard
// moves a mirrored aiming reticle across both panels (arrows/WASD), marks
// with Enter/Space, asks for a hint with H, pauses with P, restarts with R.

export function attachInput(canvas, stage, handlers) {
  const toStage = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) / rect.width * stage.w,
      y: (ev.clientY - rect.top) / rect.height * stage.h,
    };
  };
  canvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    const p = toStage(ev);
    handlers.onPointer(p.x, p.y);
  });
  canvas.addEventListener('pointermove', (ev) => {
    const p = toStage(ev);
    handlers.onHover?.(p.x, p.y);
  });

  const held = new Set();
  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) ev.preventDefault();
    if (ev.repeat && !key.startsWith('arrow')) return;
    held.add(key);
    if (key === 'enter' || key === ' ') handlers.onMark();
    else if (key === 'h') handlers.onHint();
    else if (key === 'p' || key === 'escape') handlers.onPause();
    else if (key === 'r') handlers.onRestart();
    else if (key === 'n') handlers.onNext();
    else if (key === 'm') handlers.onMute();
  });
  window.addEventListener('keyup', (ev) => held.delete(ev.key.toLowerCase()));

  // Smooth reticle movement while arrow keys are held (called each frame).
  return {
    pollReticle(dt, reticle, speed = 0.55) {
      let dx = 0, dy = 0;
      if (held.has('arrowleft') || held.has('a')) dx -= 1;
      if (held.has('arrowright') || held.has('d')) dx += 1;
      if (held.has('arrowup') || held.has('w')) dy -= 1;
      if (held.has('arrowdown') || held.has('s')) dy += 1;
      if (dx || dy) {
        const len = Math.hypot(dx, dy);
        reticle.u = Math.min(0.985, Math.max(0.015, reticle.u + dx / len * speed * dt));
        reticle.v = Math.min(0.985, Math.max(0.015, reticle.v + dy / len * speed * dt));
        reticle.visible = true;
        return true;
      }
      return false;
    },
  };
}

// The aiming reticle, mirrored on both panels so keyboard players can
// compare the exact same spot in the two pictures.
export function drawReticle(c, panel, u, v, t) {
  const cx = panel.x + u * panel.w, cy = panel.y + v * panel.h;
  c.save();
  c.beginPath(); c.arc(cx, cy, 26 + Math.sin(t * 5) * 2, 0, 7);
  c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 3.5; c.stroke();
  c.beginPath(); c.arc(cx, cy, 30 + Math.sin(t * 5) * 2, 0, 7);
  c.strokeStyle = 'rgba(20,14,40,0.6)'; c.lineWidth = 1.6; c.stroke();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3.4; c.lineCap = 'round';
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    c.beginPath();
    c.moveTo(cx + dx * 34, cy + dy * 34);
    c.lineTo(cx + dx * 46, cy + dy * 46);
    c.stroke();
  }
  circ(c, cx, cy);
  c.restore();
  function circ(ctx, x, y) {
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill();
  }
}
