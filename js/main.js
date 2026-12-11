/* Lucky Castaway - boot, game loop, input, screens */
(function () {
  const G = window.G;
  const D = G.DATA;
  const $ = (id) => document.getElementById(id);
  const canvas = $('game');
  const ctx = canvas.getContext('2d');

  const main = (G.main = { mode: 'title', tab: 'farm', w: 0, h: 0, t: 0 });

  // ---------- sizing ----------
  function resize() {
    G.dpr = Math.min(2, window.devicePixelRatio || 1);
    main.w = window.innerWidth; main.h = window.innerHeight;
    canvas.width = Math.round(main.w * G.dpr); canvas.height = Math.round(main.h * G.dpr);
    canvas.style.width = main.w + 'px'; canvas.style.height = main.h + 'px';
    if (main.mode === 'game' && G.Farm.fitted !== main.w + 'x' + main.h) { G.Farm.fit(main.w, main.h); G.Farm.fitted = main.w + 'x' + main.h; }
  }
  window.addEventListener('resize', resize);

  // ---------- modes ----------
  main.setMode = (m) => {
    main.mode = m;
    document.body.dataset.mode = m;
    $('screen-title').classList.toggle('hidden', m !== 'title');
    $('screen-create').classList.toggle('hidden', m !== 'create');
    $('story-ui').classList.toggle('hidden', m !== 'story');
    ['hud', 'tabs', 'actions'].forEach((id) => $(id).classList.toggle('hidden', m !== 'game'));
    if (m !== 'game') { G.Farm.setTool && G.Farm.setTool(null); G.ui.close(); }
  };

  main.switchTab = (tab) => {
    const a = D.areas[tab];
    if (a && G.state.level < a.level) { G.sfx('error'); return G.ui.toast(`🔒 ${a.name} unlocks at level ${a.level}`); }
    if (tab !== 'farm') G.Farm.setTool(null);
    main.tab = tab;
    G.ui._actSig = null;
    G.ui.refresh();
  };

  main.enterGame = () => {
    G.state.introDone = true;
    main.setMode('game');
    G.Farm.fit(main.w, main.h);
    G.Farm.fitted = main.w + 'x' + main.h;
    main.tab = 'farm';
    G.ui.drawAvatar();
    G.ui._actSig = null;
    G.ui.refresh();
    G.quests.refill();
    G.ui.daily();
    G.save();
  };

  // ---------- title screen ----------
  function showTitle() {
    main.setMode('title');
    $('btn-continue').classList.toggle('hidden', !G.hasSave());
  }
  $('btn-new').onclick = () => {
    G.unlockAudio(); G.sfx('tap');
    if (G.hasSave()) return G.ui.confirm('New game?', '<div class="big-emoji">⚠️</div>This replaces your current island.', 'Start new', startCreate);
    startCreate();
  };
  $('btn-continue').onclick = () => {
    G.unlockAudio(); G.sfx('tap');
    const s = G.load();
    if (!s) { G.ui.toast('Could not load save 😕'); return; }
    G.state = s;
    if (!s.introDone) G.Story.play(G.Story.intro(), () => main.enterGame());
    else main.enterGame();
  };

  // ---------- character creation ----------
  G.draftPlayer = { name: '', gender: 'male', skin: G.SKINS[1], hair: G.HAIRS[0] };
  function startCreate() {
    main.setMode('create');
    renderCreate();
  }
  function renderCreate() {
    const p = G.draftPlayer;
    ['male', 'female'].forEach((g) => {
      const c = $('pv-' + g), x = c.getContext('2d');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = 120 * dpr; c.height = 150 * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, 120, 150);
      G.drawPerson(x, 60, 140, 1.25, { gender: g, skin: p.skin, hair: p.hair, shirt: g === 'male' ? '#3b82f6' : '#ec4899', mood: p.gender === g ? 'joy' : 'happy', t: main.t });
      $('pick-' + g).classList.toggle('sel', p.gender === g);
    });
    $('skins').innerHTML = G.SKINS.map((c) => `<button class="sw ${c === p.skin ? 'sel' : ''}" style="background:${c}" data-c="${c}"></button>`).join('');
    $('hairs').innerHTML = G.HAIRS.map((c) => `<button class="sw ${c === p.hair ? 'sel' : ''}" style="background:${c}" data-c="${c}"></button>`).join('');
    $('skins').querySelectorAll('.sw').forEach((b) => (b.onclick = () => { p.skin = b.dataset.c; G.sfx('tap'); renderCreate(); }));
    $('hairs').querySelectorAll('.sw').forEach((b) => (b.onclick = () => { p.hair = b.dataset.c; G.sfx('tap'); renderCreate(); }));
  }
  $('pick-male').onclick = () => { G.draftPlayer.gender = 'male'; G.sfx('tap'); renderCreate(); };
  $('pick-female').onclick = () => { G.draftPlayer.gender = 'female'; G.sfx('tap'); renderCreate(); };
  $('btn-start').onclick = () => {
    const name = $('in-name').value.trim().slice(0, 14);
    if (!name) { $('in-name').focus(); $('in-name').classList.add('shake'); setTimeout(() => $('in-name').classList.remove('shake'), 500); return G.ui.toast('What\'s your name, castaway?'); }
    G.draftPlayer.name = name;
    G.unlockAudio();
    G.wipeSave();
    G.state = G.newState({ ...G.draftPlayer });
    G.save();
    G.Story.play(G.Story.intro(), () => main.enterGame());
  };
  $('btn-back').onclick = () => showTitle();

  // ---------- story controls ----------
  $('story-ui').addEventListener('click', () => G.Story.advance());
  $('story-skip').addEventListener('click', (e) => { e.stopPropagation(); G.Story.finish(); });

  // ---------- areas not built yet ----------
  function drawUnbuilt(ctx, w, h, area) {
    const s = G.state, a = D.areas[area], t = main.t;
    if (area === 'cafe') {
      ctx.fillStyle = '#7dd3fc'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(0, h * 0.55, w, h);
      const cx = w / 2, cy = h * 0.55, S = Math.min(w / 500, h / 700);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(S, S);
      ctx.fillStyle = '#78716c'; ctx.fillRect(-160, -170, 320, 170);
      ctx.fillStyle = '#57534e'; ctx.beginPath(); ctx.moveTo(-190, -160); ctx.lineTo(-20, -260); ctx.lineTo(60, -200); ctx.lineTo(190, -150); ctx.fill();
      ctx.fillStyle = '#44403c'; ctx.fillRect(-40, -110, 80, 110);
      ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-150, -40); ctx.lineTo(-60, -150); ctx.moveTo(60, -150); ctx.lineTo(150, -60); ctx.stroke();
      G.drawEmoji(ctx, '🚧', -110, 10, 60); G.drawEmoji(ctx, '🚧', 110, 10, 60);
      G.drawEmoji(ctx, '🕸️', 120, -140, 40);
      ctx.restore();
    } else {
      ctx.fillStyle = '#86efac'; ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h * 0.5, S = Math.min(w / 500, h / 700);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(S, S);
      ctx.fillStyle = '#a8a29e'; ctx.beginPath(); ctx.ellipse(0, 0, 210, 120, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#78716c'; ctx.beginPath(); ctx.ellipse(0, 6, 185, 100, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#57534e'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(Math.cos(i * 2.1) * 110, Math.sin(i * 1.3) * 50, 22, 10, 0, 0, 7); ctx.fill(); }
      G.drawEmoji(ctx, '🦴', -60, 10, 40, { rot: 0.4 }); G.drawEmoji(ctx, '🥾', 70, -20, 36);
      G.drawEmoji(ctx, '🚧', -200, -90, 56); G.drawEmoji(ctx, '🚧', 200, -90, 56);
      ctx.restore();
    }
    const unlocked = s.level >= a.level;
    const by = h * 0.72 + Math.sin(t * 3) * 4;
    ctx.save();
    const text = unlocked ? `${area === 'cafe' ? '🔨 Rebuild' : '🧽 Restore'} for ${a.buildCost} 🪙` : `🔒 Unlocks at level ${a.level}`;
    ctx.font = '800 20px system-ui';
    const tw = ctx.measureText(text).width + 40;
    G.rr(ctx, w / 2 - tw / 2, by - 26, tw, 52, 26);
    ctx.fillStyle = unlocked ? '#16a34a' : '#475569'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    G.outlinedText(ctx, text, w / 2, by, 20);
    G.outlinedText(ctx, area === 'cafe' ? "Lola's Beach Café" : "Tomas' Lagoon", w / 2, h * 0.2, 28, '#fff');
    G.outlinedText(ctx, unlocked ? 'Tap anywhere to start!' : 'Keep farming and finishing tasks!', w / 2, h * 0.2 + 34, 15, '#fff');
  }

  // ---------- title background ----------
  const titleState = { t: 0, lt: 0, li: 8, flags: { a2: -100, a3: -100, a5: -100 } };
  let titleScenes = null;

  // ---------- input ----------
  const pointers = new Map();
  let pinch = null;
  canvas.addEventListener('pointerdown', (e) => {
    G.unlockAudio();
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false });
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (Math.hypot(p.x - p.sx, p.y - p.sy) > 10) p.moved = true;
    const onFarm = main.mode === 'game' && main.tab === 'farm';
    if (!onFarm) return;
    if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      G.Farm.zoomAt(d / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
      pinch.d = d;
    } else if (pointers.size === 1 && p.moved) G.Farm.pan(dx, dy);
  });
  const up = (e) => {
    const p = pointers.get(e.pointerId); if (!p) return;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (!p.moved && pointers.size === 0) tap(e.clientX, e.clientY);
    if (pinch === null) [...pointers.values()].forEach((q) => (q.moved = true));
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', (e) => pointers.delete(e.pointerId));
  canvas.addEventListener('wheel', (e) => {
    if (main.mode === 'game' && main.tab === 'farm') { e.preventDefault(); G.Farm.zoomAt(e.deltaY < 0 ? 1.1 : 0.9, e.clientX, e.clientY); }
  }, { passive: false });

  function tap(x, y) {
    if (main.mode !== 'game' || G.ui.open) return;
    const tab = main.tab, s = G.state;
    if (tab === 'farm') return G.Farm.onTap(x, y);
    if (tab === 'cafe') return s.cafe.built ? G.Cafe.onTap(x, y) : G.Cafe.build();
    if (tab === 'aqua') return s.aqua.built ? G.Aqua.onTap(x, y) : G.Aqua.build();
  }

  // keyboard (laptop): Space/Enter advances story, Esc closes popups
  window.addEventListener('keydown', (e) => {
    if (main.mode === 'story' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); G.Story.advance(); }
    if (e.key === 'Escape') G.ui.close();
  });

  // ---------- main loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    main.t += dt;
    if (main.mode === 'game') { G.Farm.update(dt); G.Cafe.update(dt); G.Aqua.update(dt); }
    if (main.mode === 'story') G.Story.update(dt);
    G.fx.update(dt);

    const { w, h } = main;
    ctx.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
    ctx.save();
    if (G.fx.shake > 0) ctx.translate(G.rand(-1, 1) * G.fx.shake * 12, G.rand(-1, 1) * G.fx.shake * 12);
    if (main.mode === 'story') G.Story.draw(ctx, w, h);
    else if (main.mode === 'game') {
      const s = G.state;
      if (main.tab === 'farm') G.Farm.draw(ctx, w, h);
      else if (main.tab === 'cafe') s.cafe.built ? G.Cafe.draw(ctx, w, h) : drawUnbuilt(ctx, w, h, 'cafe');
      else if (main.tab === 'aqua') s.aqua.built ? G.Aqua.draw(ctx, w, h) : drawUnbuilt(ctx, w, h, 'aqua');
    } else {
      // title + create: animated island in the background
      titleScenes = titleScenes || G.Story.intro();
      titleState.t += dt;
      const S = Math.min(w / 580, h / 640);
      ctx.save(); ctx.translate(w / 2, h * 0.5); ctx.scale(S, S); ctx.translate(-400, -300);
      titleScenes[5].draw(ctx, titleState);
      ctx.restore();
      ctx.fillStyle = 'rgba(8,47,73,.25)'; ctx.fillRect(0, 0, w, h);
      if (main.mode === 'create' && Math.floor(main.t * 4) !== main._lastPv) { main._lastPv = Math.floor(main.t * 4); renderCreatePreviewsOnly(); }
    }
    ctx.restore();
    G.fx.draw(ctx, w, h);
    G.ui.flush();
    requestAnimationFrame(frame);
  }
  function renderCreatePreviewsOnly() {
    const p = G.draftPlayer;
    ['male', 'female'].forEach((g) => {
      const c = $('pv-' + g), x = c.getContext('2d');
      x.clearRect(0, 0, 120, 150);
      G.drawPerson(x, 60, 140, 1.25, { gender: g, skin: p.skin, hair: p.hair, shirt: g === 'male' ? '#3b82f6' : '#ec4899', mood: p.gender === g ? 'joy' : 'happy', t: main.t, armR: p.gender === g ? 2.4 + Math.sin(main.t * 6) * 0.3 : null });
    });
  }

  // ---------- saving ----------
  setInterval(() => { if (main.mode === 'game') G.save(); }, 4000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.state) G.save(); });
  window.addEventListener('pagehide', () => G.state && G.save());

  // ---------- boot ----------
  G.ui.init();
  resize();
  showTitle();
  requestAnimationFrame(frame);

  // offline support / installable app
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
