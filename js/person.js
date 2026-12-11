/* Lucky Castaway - cartoon character renderer (player, boss, villagers, customers) */
(function () {
  const G = window.G;
  G.SKINS = ['#ffdbac', '#f1c27d', '#c68642', '#8d5524'];
  G.HAIRS = ['#2b1d14', '#6b3e1e', '#d4a54a', '#b4441f'];
  G.SHIRTS = ['#3b82f6', '#ec4899', '#22c55e', '#f59e0b', '#8b5cf6', '#ef4444', '#14b8a6', '#f97316'];

  /**
   * Draw a chibi person with feet at (x,y). s=1 → ~100px tall.
   * o: gender, skin, hair, shirt, pants, mood (happy|sad|angry|shock|joy|sleep|cool),
   *    walk (phase 0..1), armL/armR (radians from straight down), look (1|-1), rot,
   *    tie, bald, feather, apron, sit, noShadow, glasses, box
   */
  G.drawPerson = function (ctx, x, y, s, o = {}) {
    const g = o.gender || 'male';
    const skin = o.skin || G.SKINS[1];
    const hair = o.hair || G.HAIRS[0];
    const shirt = o.shirt || (g === 'male' ? '#3b82f6' : '#ec4899');
    const pants = o.pants || (g === 'male' ? '#1e3a5f' : '#334155');
    const sw = Math.sin((o.walk || 0) * Math.PI * 2);
    const bob = o.walk ? Math.abs(sw) * -2 : Math.sin((o.t || 0) * 2.4 + (o.seed || 0)) * 0.8;
    const breathe = Math.sin((o.t || 0) * 2.1 + (o.seed || 0)) * 0.7;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * (o.look || 1), s);
    if (o.rot) ctx.rotate(o.rot);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (!o.noShadow && !o.rot) {
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.translate(0, bob);
    ctx.translate(0, breathe);

    // legs
    if (!o.sit) {
      ctx.strokeStyle = g === 'female' ? skin : pants;
      ctx.lineWidth = 7;
      line(ctx, -5, -30, -5 + sw * 6, -3);
      line(ctx, 5, -30, 5 - sw * 6, -3);
      ctx.fillStyle = '#1f2937';
      ell(ctx, -5 + sw * 6 - 1, -2, 6, 3.5);
      ell(ctx, 5 - sw * 6 + 1, -2, 6, 3.5);
    } else {
      ctx.translate(0, 18);
    }

    // hair behind (female long hair)
    if (g === 'female' && !o.bald) {
      ctx.fillStyle = hair;
      G.rr(ctx, -18, -84, 36, 40, 14); ctx.fill();
    }

    // torso
    ctx.fillStyle = shirt;
    if (g === 'female') {
      ctx.beginPath();
      ctx.moveTo(-10, -60); ctx.lineTo(10, -60); ctx.lineTo(17, -27); ctx.lineTo(-17, -27);
      ctx.closePath(); ctx.fill();
    } else {
      G.rr(ctx, -12, -61, 24, 33, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.beginPath(); ctx.moveTo(-7,-59); ctx.lineTo(0,-52); ctx.lineTo(7,-59); ctx.lineTo(3,-61); ctx.lineTo(0,-56); ctx.lineTo(-3,-61); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; line(ctx, -9,-43,-9,-31); line(ctx,9,-43,9,-31);
    if (o.apron) { ctx.fillStyle = '#fff'; G.rr(ctx, -9, -50, 18, 22, 4); ctx.fill(); ctx.fillStyle='#f5c77e'; G.rr(ctx,-5,-39,10,7,2); ctx.fill(); }
    else { ctx.fillStyle='rgba(255,255,255,.35)'; G.rr(ctx,2,-43,6,7,2); ctx.fill(); }
    if (o.tie) {
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath(); ctx.moveTo(0, -59); ctx.lineTo(4, -54); ctx.lineTo(0, -38); ctx.lineTo(-4, -54); ctx.closePath(); ctx.fill();
    }

    // arms
    const aL = o.armL != null ? o.armL : 0.2 + sw * 0.4;
    const aR = o.armR != null ? o.armR : 0.2 - sw * 0.4;
    arm(ctx, -11, -56, -1, aL, shirt, skin);
    arm(ctx, 11, -56, 1, aR, shirt, skin);

    if (o.box) {
      ctx.fillStyle = '#c08b4f';
      ctx.fillRect(-15, -50, 30, 20);
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1.5; ctx.strokeRect(-15, -50, 30, 20);
      G.drawEmoji(ctx, '🪴', 6, -54, 12);
    }

    // head
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(0, -77, 16, 0, Math.PI * 2); ctx.fill();
    // ears
    ell(ctx, -15.5, -76, 3, 4); ell(ctx, 15.5, -76, 3, 4);

    // hair front
    if (!o.bald) {
      ctx.fillStyle = hair;
      if (g === 'female') {
        ctx.beginPath(); ctx.arc(0, -79, 17, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-6, -88, 10, 6, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(7, -88, 9, 5, 0.4, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(0, -80, 16.5, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
        ctx.beginPath(); ctx.ellipse(3, -91, 13, 5, 0.15, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.fillStyle = hair;
      ell(ctx, -14, -82, 4, 6); ell(ctx, 14, -82, 4, 6);
    }
    if (o.feather) {
      ctx.fillStyle = '#ef4444'; ctx.fillRect(-16, -90, 32, 4);
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.ellipse(8, -100, 3.5, 10, 0.3, 0, Math.PI * 2); ctx.fill();
    }
    if (o.hat) {
      ctx.fillStyle = '#e7c07a';
      ell(ctx, 0, -90, 24, 5);
      G.rr(ctx, -12, -104, 24, 15, 6); ctx.fill();
    }
    if (o.chefHat) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(-11, -98, 22, 9);
      ctx.beginPath(); ctx.arc(-7, -101, 7, 0, 7); ctx.arc(7, -101, 7, 0, 7); ctx.arc(0, -106, 8, 0, 7); ctx.fill();
    }

    face(ctx, o.mood || 'happy', o.t || 0);
    if (o.bow) { ctx.fillStyle=o.bow; ctx.beginPath(); ctx.moveTo(-15,-88); ctx.lineTo(-24,-94); ctx.lineTo(-23,-83); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-15,-88); ctx.lineTo(-6,-94); ctx.lineTo(-7,-83); ctx.closePath(); ctx.fill(); ctx.fillStyle='#fff1f2'; ell(ctx,-15,-88,2,2); }
    if (o.bandana) { ctx.fillStyle=o.bandana; ctx.fillRect(-16,-88,32,5); ctx.beginPath(); ctx.moveTo(12,-85); ctx.lineTo(20,-80); ctx.lineTo(13,-78); ctx.closePath(); ctx.fill(); }
    if (o.glasses) {
      ctx.fillStyle = '#111';
      G.rr(ctx, -12, -80, 10, 6, 2); ctx.fill();
      G.rr(ctx, 2, -80, 10, 6, 2); ctx.fill();
      ctx.fillRect(-2, -79, 4, 1.5);
    }
    ctx.restore();
  };

  function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  function ell(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
  function arm(ctx, sx, sy, side, a, shirt, skin) {
    const L = 22;
    const ex = sx + side * Math.sin(a) * L, ey = sy + Math.cos(a) * L;
    ctx.strokeStyle = shirt; ctx.lineWidth = 6.5;
    line(ctx, sx, sy, ex, ey);
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(ex, ey, 3.8, 0, Math.PI * 2); ctx.fill();
  }
  function face(ctx, mood, t) {
    ctx.fillStyle = '#1f2937';
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 1.8;
    const blink = (Math.sin(t * 1.3) > 0.985);
    // eyes
    if (mood === 'sleep' || blink) {
      line(ctx, -8, -77, -3, -77); line(ctx, 3, -77, 8, -77);
    } else if (mood === 'joy') {
      ctx.beginPath(); ctx.arc(-5.5, -76, 3, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(5.5, -76, 3, Math.PI, 0); ctx.stroke();
    } else if (mood === 'shock') {
      ctx.fillStyle = '#fff';
      ell(ctx, -6, -78, 4, 5); ell(ctx, 6, -78, 4, 5);
      ctx.fillStyle = '#1f2937';
      ell(ctx, -6, -78, 1.8, 2.2); ell(ctx, 6, -78, 1.8, 2.2);
    } else {
      ell(ctx, -5.5, -77, 2.5, 3.1); ell(ctx, 5.5, -77, 2.5, 3.1);
      ctx.fillStyle='#fff'; ell(ctx,-6.2,-78.2,.9,1.1); ell(ctx,4.8,-78.2,.9,1.1);
    }
    // brows
    if (mood === 'angry') {
      ctx.lineWidth = 2.2;
      line(ctx, -10, -85, -3, -82); line(ctx, 10, -85, 3, -82);
    } else if (mood === 'sad') {
      line(ctx, -9, -82, -3, -84); line(ctx, 9, -82, 3, -84);
    }
    // blush
    ctx.fillStyle = 'rgba(244,114,182,.35)';
    ell(ctx, -10, -71, 3.5, 2); ell(ctx, 10, -71, 3.5, 2);
    // mouth
    ctx.strokeStyle = '#7f1d1d'; ctx.fillStyle = '#7f1d1d'; ctx.lineWidth = 1.8;
    if (mood === 'happy' || mood === 'cool') { ctx.beginPath(); ctx.arc(0, -71, 4.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    else if (mood === 'joy') { ctx.beginPath(); ctx.arc(0, -71, 6, 0, Math.PI); ctx.fill(); }
    else if (mood === 'sad') { ctx.beginPath(); ctx.arc(0, -66, 4.5, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
    else if (mood === 'angry') { G.rr(ctx, -5, -70, 10, 4, 2); ctx.fill(); }
    else if (mood === 'shock') { ell(ctx, 0, -68, 3.5, 4.5); }
    else if (mood === 'sleep') { line(ctx, -3, -69, 3, -69); }
    if (mood === 'sad') { ctx.fillStyle = '#60a5fa'; ell(ctx, -7, -70 + ((t * 20) % 8), 1.6, 2.4); }
  }

  // Player look shortcut
  G.playerLook = (extra = {}) => {
    const p = (G.state && G.state.player) || G.draftPlayer || { gender: 'male' };
    return Object.assign({ gender: p.gender, skin: p.skin, hair: p.hair, shirt: p.gender === 'female' ? '#ec4899' : '#3b82f6' }, extra);
  };
})();
