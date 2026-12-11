/* Lucky Castaway - visual effects in screen space (floating text, particles, fly-to-HUD) */
(function () {
  const G = window.G;
  const list = [];
  const fx = (G.fx = { shake: 0, flash: 0, flashColor: '#fff' });

  fx.float = (x, y, text, color = '#fff', size = 18) => list.push({ k: 'text', x, y, text, color, size, t: 0, life: 1.2 });
  fx.burst = (x, y, emoji, n = 6, size = 16) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = G.rand(60, 180);
      list.push({ k: 'emoji', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, g: 380, emoji, size: size * G.rand(0.7, 1.1), t: 0, life: 0.9, rot: 0, vr: G.rand(-6, 6) });
    }
  };
  fx.sparkle = (x, y, n = 8) => fx.burst(x, y, '✨', n, 14);
  fx.confetti = (w, h, n = 120) => {
    const colors = ['#f43f5e', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#fb923c'];
    for (let i = 0; i < n; i++) {
      list.push({ k: 'conf', x: Math.random() * w, y: -20 - Math.random() * h * 0.5, vx: G.rand(-40, 40), vy: G.rand(80, 220), color: G.choice(colors), t: 0, life: 4, rot: Math.random() * 6, vr: G.rand(-8, 8), w: G.rand(6, 11) });
    }
  };
  // fly an icon from screen pos to a HUD element
  fx.fly = (x, y, emoji, targetId, n = 1, onArrive) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      list.push({ k: 'fly', sx: x + G.rand(-12, 12), sy: y + G.rand(-12, 12), tx: r.left + r.width / 2, ty: r.top + r.height / 2, emoji, t: -i * 0.07, life: 0.75, el, onArrive: i === n - 1 ? onArrive : null });
    }
  };

  fx.update = (dt) => {
    fx.shake = Math.max(0, fx.shake - dt * 2.5);
    fx.flash = Math.max(0, fx.flash - dt * 2);
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.t += dt;
      if (p.k === 'emoji' || p.k === 'conf') {
        p.vy += (p.g || 30) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      }
      if (p.t >= p.life) {
        if (p.k === 'fly') { p.el.classList.remove('pulse'); void p.el.offsetWidth; p.el.classList.add('pulse'); p.onArrive && p.onArrive(); }
        list.splice(i, 1);
      }
    }
  };

  fx.draw = (ctx, w, h) => {
    for (const p of list) {
      const a = 1 - Math.max(0, p.t) / p.life;
      if (p.k === 'text') {
        ctx.save(); ctx.globalAlpha = Math.min(1, a * 2);
        G.outlinedText(ctx, p.text, p.x, p.y - p.t * 45, p.size * (p.t < 0.15 ? 0.6 + p.t * 2.6 : 1), p.color);
        ctx.restore();
      } else if (p.k === 'emoji') {
        G.drawEmoji(ctx, p.emoji, p.x, p.y, p.size, { rot: p.rot, alpha: a });
      } else if (p.k === 'conf') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 3);
        ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); ctx.restore();
      } else if (p.k === 'fly') {
        if (p.t < 0) continue;
        const k = G.easeInOut(p.t / p.life);
        const x = G.lerp(p.sx, p.tx, k), y = G.lerp(p.sy, p.ty, k) - Math.sin(k * Math.PI) * 80;
        G.drawEmoji(ctx, p.emoji, x, y, 22 - k * 6);
      }
    }
    if (fx.flash > 0) {
      ctx.save(); ctx.globalAlpha = Math.min(1, fx.flash); ctx.fillStyle = fx.flashColor; ctx.fillRect(0, 0, w, h); ctx.restore();
    }
  };
  fx.clear = () => (list.length = 0);
})();
