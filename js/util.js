/* Lucky Castaway - shared helpers */
(function () {
  const G = (window.G = window.G || {});

  G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.rand = (a, b) => a + Math.random() * (b - a);
  G.randi = (a, b) => Math.floor(G.rand(a, b + 1));
  G.choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
  G.now = () => Date.now();
  G.dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

  G.fmtTime = (s) => {
    s = Math.max(0, Math.ceil(s));
    if (s < 60) return s + 's';
    const m = Math.floor(s / 60), r = s % 60;
    if (m < 60) return m + 'm' + (r ? ' ' + r + 's' : '');
    const h = Math.floor(m / 60);
    return h + 'h ' + (m % 60) + 'm';
  };
  G.fmt = (n) => {
    n = Math.floor(n);
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1e5) return Math.round(n / 1e3) + 'K';
    return n.toLocaleString('en-US');
  };
  G.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  G.easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  G.easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  // rounded rectangle path
  G.rr = (ctx, x, y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  // ---- Emoji sprites (cached to offscreen canvases for speed) ----
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Segoe UI Symbol",sans-serif';
  G.EMOJI_FONT = EMOJI_FONT;
  const cache = new Map();
  G.emojiCanvas = (e, size) => {
    size = size > 40 ? Math.round(size / 8) * 8 : Math.max(8, Math.round(size / 2) * 2);
    const key = e + '|' + size;
    let c = cache.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    const pad = Math.ceil(size * 0.3);
    c.width = c.height = size + pad * 2;
    const x = c.getContext('2d');
    x.font = `${size}px ${EMOJI_FONT}`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(e, c.width / 2, c.height / 2 + size * 0.08);
    c._q = size;
    cache.set(key, c);
    if (cache.size > 800) cache.delete(cache.keys().next().value);
    return c;
  };
  G.drawEmoji = (ctx, e, x, y, size, o = {}) => {
    if (size < 2) return;
    const dpr = G.dpr || 1;
    const c = G.emojiCanvas(e, size * dpr);
    const s = (c.width * size) / c._q; // canvas css size so the glyph is ~size px
    ctx.save();
    ctx.translate(x, y);
    if (o.rot) ctx.rotate(o.rot);
    if (o.flip) ctx.scale(-1, 1);
    if (o.sx || o.sy) ctx.scale(o.sx || 1, o.sy || 1);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    ctx.drawImage(c, -s / 2, -s / 2, s, s);
    ctx.restore();
  };

  // text with outline (used for floating numbers and labels on canvas)
  G.outlinedText = (ctx, text, x, y, size, fill = '#fff', stroke = 'rgba(0,0,0,.55)', align = 'center') => {
    ctx.save();
    ctx.font = `800 ${size}px "Baloo 2", "Trebuchet MS", system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(2, size / 5);
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
    ctx.restore();
  };

  // small progress bar
  G.bar = (ctx, x, y, w, h, p, color = '#4ade80') => {
    ctx.save();
    G.rr(ctx, x - w / 2, y - h / 2, w, h, h / 2);
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.fill();
    if (p > 0) {
      G.rr(ctx, x - w / 2 + 1, y - h / 2 + 1, Math.max(h - 2, (w - 2) * G.clamp(p, 0, 1)), h - 2, (h - 2) / 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.restore();
  };

  // seeded random (for stable decoration placement)
  G.seeded = (seed) => () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
})();
