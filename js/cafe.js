/* Lucky Castaway - BEACH CAFE (cook dishes, serve customers) */
(function () {
  const G = window.G;
  const D = G.DATA;

  const Cafe = (G.Cafe = { t: 0, customers: [], spawnIn: 3, chef: { x: 200, tx: 200, walk: 0, look: 1 }, waiter: null, steam: [] });

  // ---------- layout (portrait phones vs. wide screens) ----------
  function layout() {
    const { w, h } = G.main;
    const top = 64, bottom = 140;
    const availH = Math.max(200, h - top - bottom);
    let L;
    if (w / availH < 0.95) {
      L = { W: 480, H: 760, wallY: 200, chefY: 262, portrait: true,
        stoves: [0, 1, 2, 3, 4].map((i) => ({ x: 50 + i * 95, y: 200 })),
        counter: { x: 25, y: 300, w: 430, h: 46 },
        tables: [[130, 440], [350, 440], [130, 570], [350, 570], [130, 700], [350, 700]],
        door: { x: 520, y: 760 } };
    } else {
      L = { W: 940, H: 560, wallY: 200, chefY: 240, portrait: false,
        stoves: [0, 1, 2, 3, 4].map((i) => ({ x: 70 + i * 98, y: 200 })),
        counter: { x: 580, y: 140, w: 330, h: 62 },
        tables: [[210, 345], [450, 345], [690, 345], [210, 480], [450, 480], [690, 480]],
        door: { x: 980, y: 560 } };
    }
    L.S = Math.min(w / L.W, availH / L.H);
    L.ox = (w - L.W * L.S) / 2;
    L.oy = top + (availH - L.H * L.S) / 2;
    return (Cafe.L = L);
  }
  const toStage = (sx, sy) => { const L = Cafe.L; return { x: (sx - L.ox) / L.S, y: (sy - L.oy) / L.S }; };
  const toScreen = (x, y) => { const L = Cafe.L; return { x: L.ox + x * L.S, y: L.oy + y * L.S }; };

  const seatPos = (ti, side) => { const [x, y] = Cafe.L.tables[ti]; return { x: x + (side ? 52 : -52), y: y + 8 }; };

  function unlockedDishes() { return D.dishes.filter((d) => d.level <= G.state.level); }

  // ---------- simulation ----------
  Cafe.update = (dt) => {
    const s = G.state;
    if (!s || !s.cafe.built) return;
    const L = layout();
    Cafe.t += dt;
    // chef walking
    const c = Cafe.chef;
    if (Math.abs(c.tx - c.x) > 2) { const d = Math.sign(c.tx - c.x); c.x += d * Math.min(Math.abs(c.tx - c.x), 260 * dt); c.walk += dt * 2.5; c.look = d; } else c.walk = 0;

    // spawn customers
    Cafe.spawnIn -= dt;
    const seats = [];
    for (let ti = 0; ti < s.cafe.tables; ti++) for (let side = 0; side < 2; side++) if (!Cafe.customers.some((k) => k.ti === ti && k.side === side)) seats.push([ti, side]);
    if (Cafe.spawnIn <= 0 && seats.length && unlockedDishes().length) {
      Cafe.spawnIn = G.rand(5, 10) * (Cafe.customers.length > 3 ? 1.5 : 1);
      const [ti, side] = G.choice(seats);
      const inStock = unlockedDishes().filter((d) => (s.cafe.counter[d.id] || 0) > 0);
      const order = inStock.length && Math.random() < 0.7 ? G.choice(inStock) : G.choice(unlockedDishes());
      const female = Math.random() < 0.5;
      Cafe.customers.push({ ti, side, order: order.id, state: 'in', x: L.door.x, y: L.door.y, patience: 60, max: 60, walk: 0,
        look: { gender: female ? 'female' : 'male', skin: G.choice(G.SKINS), hair: G.choice(G.HAIRS), shirt: G.choice(G.SHIRTS) } });
    }
    for (let i = Cafe.customers.length - 1; i >= 0; i--) {
      const k = Cafe.customers[i];
      const seat = seatPos(k.ti, k.side);
      if (k.state === 'in' || k.state === 'out') {
        const tx = k.state === 'in' ? seat.x : L.door.x, ty = k.state === 'in' ? seat.y : L.door.y;
        const dx = tx - k.x, dy = ty - k.y, d = Math.hypot(dx, dy);
        if (d < 3) { if (k.state === 'in') { k.state = 'wait'; k.walk = 0; } else { Cafe.customers.splice(i, 1); continue; } }
        else { const sp = Math.min(d, 150 * dt); k.x += (dx / d) * sp; k.y += (dy / d) * sp; k.walk += dt * 2; k.dir = dx >= 0 ? 1 : -1; }
      } else if (k.state === 'wait') {
        k.patience -= dt;
        if (k.patience <= 0) { k.state = 'out'; k.angry = 3; }
      } else if (k.state === 'eat') {
        k.eat -= dt;
        if (k.eat <= 0) { k.state = 'out'; k.happy = 3; }
      }
      if (k.angry) k.angry = Math.max(0, k.angry - dt);
      if (k.happy) k.happy = Math.max(0, k.happy - dt);
    }
    // waiter
    if (s.cafe.waiter) {
      const w = Cafe.waiter || (Cafe.waiter = { x: L.counter.x + 40, y: L.chefY + 70, target: null, walk: 0, look: 1, cd: 0 });
      w.cd -= dt;
      if (w.target && w.target.state !== 'wait') w.target = null;
      if (!w.target && w.cd <= 0) w.target = Cafe.customers.find((k) => k.state === 'wait' && (s.cafe.counter[k.order] || 0) > 0 && !k.claimed);
      if (w.target) {
        w.target.claimed = true;
        const seat = seatPos(w.target.ti, w.target.side);
        const tx = seat.x + (w.target.side ? 30 : -30), ty = seat.y + 20;
        const dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy);
        if (d < 4) {
          if (!serve(w.target, true)) w.target.claimed = false;
          w.target = null; w.cd = 1.2;
        } else { const sp = Math.min(d, 220 * dt); w.x += (dx / d) * sp; w.y += (dy / d) * sp; w.walk += dt * 2.5; w.look = dx >= 0 ? 1 : -1; }
      } else w.walk = 0;
    }
    // steam particles
    Cafe.steam = Cafe.steam.filter((p) => (p.t += dt) < 1.4);
    s.cafe.stoves.forEach((st, i) => {
      if (st.dish && G.now() < st.t && Math.random() < dt * 6) { const sp = L.stoves[i]; Cafe.steam.push({ x: sp.x + G.rand(-12, 12), y: sp.y - 70, t: 0 }); }
    });
  };

  function serve(k, byWaiter) {
    const s = G.state;
    if ((s.cafe.counter[k.order] || 0) <= 0) return false;
    const d = D.dish(k.order);
    s.cafe.counter[k.order]--;
    const tip = Math.round(d.price * 0.3 * (k.patience / k.max));
    k.state = 'eat'; k.eat = 4;
    const p = toScreen(k.x, k.y - 90);
    G.addCoins(d.price + tip);
    G.fx.float(p.x, p.y, `+${d.price + tip} 🪙`, '#fde047', 18);
    if (tip > 0) G.fx.float(p.x, p.y - 22, 'Tip! 😋', '#fff', 13);
    G.fx.fly(p.x, p.y, '🪙', 'hud-coins', 3);
    G.sfx('coin');
    G.track('serve', d.id, 1);
    G.addXP(1);
    return true;
  }

  // ---------- drawing ----------
  Cafe.draw = (ctx, w, h) => {
    const s = G.state;
    const L = layout();
    const t = Cafe.t, now = G.now();
    // sandy outside
    ctx.fillStyle = '#7dd3fc'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fde68a'; ctx.fillRect(0, h * 0.45, w, h);
    ctx.save();
    ctx.translate(L.ox, L.oy); ctx.scale(L.S, L.S);
    // floor
    ctx.fillStyle = '#c08552'; ctx.fillRect(0, L.wallY, L.W, L.H - L.wallY);
    ctx.strokeStyle = 'rgba(90,50,20,.25)'; ctx.lineWidth = 2;
    for (let y = L.wallY + 30; y < L.H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(L.W, y); ctx.stroke(); }
    for (let y = L.wallY; y < L.H; y += 30) for (let x = ((y / 30) % 2) * 60; x < L.W; x += 120) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 30); ctx.stroke(); }
    // back wall
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(0, 0, L.W, L.wallY);
    ctx.fillStyle = '#fcd34d'; for (let x = 0; x < L.W; x += 40) ctx.fillRect(x, 0, 20, L.wallY);
    ctx.fillStyle = '#92400e'; ctx.fillRect(0, L.wallY - 8, L.W, 10);
    // window to the beach
    const wx = L.portrait ? 150 : 600, wy = 20, ww = L.portrait ? 180 : 300, wh = L.portrait ? 70 : 90;
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(wx, wy, ww, wh * 0.6);
    ctx.fillStyle = '#0284c7'; ctx.fillRect(wx, wy + wh * 0.6, ww, wh * 0.2);
    ctx.fillStyle = '#fde68a'; ctx.fillRect(wx, wy + wh * 0.8, ww, wh * 0.2);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6; ctx.strokeRect(wx, wy, ww, wh);
    G.drawEmoji(ctx, '🌴', wx + ww * 0.8, wy + wh * 0.55, 40);
    // sign
    ctx.fillStyle = '#e11d48'; G.rr(ctx, 20, 16, L.portrait ? 120 : 260, 46, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `900 ${L.portrait ? 17 : 26}px system-ui`; ctx.textBaseline = 'middle';
    ctx.fillText(L.portrait ? '☕ CAFÉ' : '☕ Isla Suerte Café', 34, 40);

    // stoves
    for (let i = 0; i < D.maxStoves; i++) {
      const sp = L.stoves[i];
      const st = s.cafe.stoves[i];
      if (!st) {
        if (i === s.cafe.stoves.length) {
          ctx.save(); ctx.globalAlpha = 0.45; ctx.setLineDash([6, 6]); ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
          G.rr(ctx, sp.x - 36, sp.y - 66, 72, 66, 8); ctx.stroke(); ctx.restore();
          G.outlinedText(ctx, `+${G.fmt(D.stoveCost[i])}`, sp.x, sp.y - 33, 16, '#fde047');
        }
        continue;
      }
      ctx.fillStyle = '#94a3b8'; G.rr(ctx, sp.x - 36, sp.y - 66, 72, 66, 8); ctx.fill();
      ctx.fillStyle = '#475569'; ctx.fillRect(sp.x - 36, sp.y - 66, 72, 10);
      ctx.fillStyle = '#1e293b'; G.rr(ctx, sp.x - 24, sp.y - 44, 48, 30, 5); ctx.fill();
      ctx.fillStyle = st.dish && now < st.t ? '#f97316' : '#334155'; ctx.fillRect(sp.x - 20, sp.y - 40, 40, 22);
      if (!st.dish) {
        G.drawEmoji(ctx, '🍳', sp.x, sp.y - 76, 26, { alpha: 0.6 + Math.sin(t * 3 + i) * 0.2 });
      } else if (now < st.t) {
        const d = D.dish(st.dish);
        G.drawEmoji(ctx, '🍲', sp.x + Math.sin(t * 20) * 1.5, sp.y - 76, 30);
        G.bar(ctx, sp.x, sp.y - 100, 60, 9, 1 - (st.t - now) / (d.time * 1000), '#fb923c');
        G.outlinedText(ctx, G.fmtTime((st.t - now) / 1000), sp.x, sp.y - 116, 12);
      } else {
        const d = D.dish(st.dish);
        G.drawEmoji(ctx, d.icon, sp.x, sp.y - 84 + Math.sin(t * 5 + i) * 5, 38);
        if (Math.sin(t * 4 + i) > 0.5) G.drawEmoji(ctx, '✨', sp.x + 22, sp.y - 100, 18);
      }
    }
    Cafe.steam.forEach((p) => G.drawEmoji(ctx, '💨', p.x + Math.sin(p.t * 5) * 6, p.y - p.t * 40, 16 + p.t * 10, { alpha: 1 - p.t / 1.4 }));

    // chef (player)
    const c = Cafe.chef;
    if (!c.init) { c.x = c.tx = L.stoves[0].x; c.init = true; }
    G.drawPerson(ctx, c.x, L.chefY + 34, 0.85, G.playerLook({ chefHat: true, apron: true, walk: c.walk, look: c.look, t, armL: c.walk ? null : 1.4 + Math.sin(t * 8) * 0.2, armR: c.walk ? null : 1.4 - Math.sin(t * 8) * 0.2 }));

    // counter
    const C = L.counter;
    ctx.fillStyle = '#7c2d12'; G.rr(ctx, C.x, C.y, C.w, C.h, 8); ctx.fill();
    ctx.fillStyle = '#9a3412'; G.rr(ctx, C.x, C.y, C.w, 14, 6); ctx.fill();
    const stock = Object.keys(s.cafe.counter).filter((k) => s.cafe.counter[k] > 0);
    if (!stock.length) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '700 15px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Counter empty — cook something!', C.x + C.w / 2, C.y + C.h / 2 + 6); ctx.textAlign = 'left'; }
    const slot = Math.min(56, C.w / Math.max(1, stock.length));
    stock.forEach((id, k) => {
      const x = C.x + slot / 2 + 6 + k * slot, y = C.y + C.h / 2 + 2;
      G.drawEmoji(ctx, D.dish(id).icon, x, y - 4, 28);
      G.outlinedText(ctx, '×' + s.cafe.counter[id], x + 14, y + 14, 13);
    });

    // tables (sorted by y with customers)
    const items = [];
    for (let ti = 0; ti < D.maxTables; ti++) {
      const [x, y] = L.tables[ti];
      if (ti < s.cafe.tables) items.push({ y, f: () => table(ctx, x, y) });
      else if (ti === s.cafe.tables) items.push({ y, f: () => { ctx.save(); ctx.globalAlpha = 0.35; table(ctx, x, y); ctx.restore(); G.outlinedText(ctx, `+${G.fmt(D.tableCost[ti])}`, x, y - 10, 18, '#fde047'); } });
    }
    Cafe.customers.forEach((k) => items.push({ y: k.y + 1, f: () => drawCustomer(ctx, k, t) }));
    if (Cafe.waiter && s.cafe.waiter) { const wt = Cafe.waiter; items.push({ y: wt.y, f: () => G.drawPerson(ctx, wt.x, wt.y, 0.8, { gender: 'male', shirt: '#111827', skin: G.SKINS[2], hair: '#111', tie: true, walk: wt.walk, look: wt.look, t, armR: 2.2 }) }); }
    items.sort((a, b) => a.y - b.y).forEach((it) => it.f());

    ctx.restore();
  };

  function table(ctx, x, y) {
    ctx.fillStyle = '#7c2d12'; ctx.fillRect(x - 60, y - 6, 10, 26); ctx.fillRect(x + 50, y - 6, 10, 26); // chairs
    ctx.fillStyle = '#a16207'; ctx.fillRect(x - 4, y - 10, 8, 30);
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(x, y + 22, 44, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y - 12, 44, 15, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.ellipse(x, y - 12, 44, 15, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#fff'; for (let i = -40; i < 44; i += 16) ctx.fillRect(x + i, y - 12, 8, 6);
  }

  function drawCustomer(ctx, k, t) {
    const seated = k.state === 'wait' || k.state === 'eat';
    const look = Object.assign({}, k.look, {
      walk: seated ? 0 : k.walk, look: seated ? (k.side ? -1 : 1) : k.dir || -1, t, sit: seated,
      mood: k.angry ? 'angry' : k.happy || k.state === 'eat' ? 'joy' : k.state === 'wait' && k.patience < 20 ? 'sad' : 'happy',
      armL: k.state === 'eat' ? 1.6 + Math.sin(t * 9) * 0.3 : null,
    });
    G.drawPerson(ctx, k.x, k.y, 0.8, look);
    const [tx, ty] = Cafe.L.tables[k.ti];
    if (k.state === 'eat') {
      G.drawEmoji(ctx, D.dish(k.order).icon, tx + (k.side ? 20 : -20), ty - 18, 24);
      G.drawEmoji(ctx, '❤️', k.x, k.y - 100 - (4 - k.eat) * 8, 16, { alpha: k.eat / 4 });
    }
    if (k.state === 'wait') {
      const bx = k.x, by = k.y - 108;
      const have = (G.state.cafe.counter[k.order] || 0) > 0;
      ctx.fillStyle = have ? '#dcfce7' : '#fff';
      G.rr(ctx, bx - 26, by - 26, 52, 46, 12); ctx.fill();
      ctx.beginPath(); ctx.moveTo(bx - 6, by + 19); ctx.lineTo(bx, by + 30); ctx.lineTo(bx + 6, by + 19); ctx.fill();
      ctx.strokeStyle = have ? '#22c55e' : '#cbd5e1'; ctx.lineWidth = 2.5; G.rr(ctx, bx - 26, by - 26, 52, 46, 12); ctx.stroke();
      G.drawEmoji(ctx, D.dish(k.order).icon, bx, by - 6 + (have ? Math.sin(t * 6) * 2 : 0), 26);
      const p = k.patience / k.max;
      G.bar(ctx, bx, by + 12, 40, 6, p, p > 0.5 ? '#22c55e' : p > 0.25 ? '#facc15' : '#ef4444');
    }
    if (k.angry && k.state === 'out') G.drawEmoji(ctx, '😠', k.x, k.y - 100, 24);
    if (k.happy && k.state === 'out') G.drawEmoji(ctx, '😋', k.x, k.y - 100, 24);
  }

  // ---------- input ----------
  Cafe.onTap = (sx, sy) => {
    const s = G.state, L = Cafe.L || layout();
    const p = toStage(sx, sy), now = G.now();
    // customers
    for (const k of Cafe.customers) {
      if (k.state !== 'wait') continue;
      if (Math.abs(p.x - k.x) < 34 && p.y < k.y + 10 && p.y > k.y - 140) {
        if (!serve(k)) { G.sfx('error'); G.ui.toast(`No ${D.dish(k.order).icon} ${D.dish(k.order).name} on the counter. Cook some first!`); }
        return;
      }
    }
    // stoves
    for (let i = 0; i < D.maxStoves; i++) {
      const sp = L.stoves[i];
      if (Math.abs(p.x - sp.x) < 44 && p.y > sp.y - 120 && p.y < sp.y + 50) {
        const st = s.cafe.stoves[i];
        Cafe.chef.tx = sp.x;
        if (!st) { if (i === s.cafe.stoves.length) buyStove(); return; }
        if (!st.dish) return G.ui.dishPicker((id) => cook(i, id));
        const d = D.dish(st.dish);
        if (now >= st.t) {
          s.cafe.counter[d.id] = (s.cafe.counter[d.id] || 0) + d.servings;
          st.dish = null;
          G.track('cook', d.id, 1);
          G.sfx('ding');
          const q = toScreen(sp.x, sp.y - 80);
          G.fx.float(q.x, q.y, `+${d.servings} ${d.icon}`, '#fff');
          G.fx.sparkle(q.x, q.y, 6);
          G.addXP(d.xp);
          return;
        }
        return G.ui.timerModal(d.icon, d.name, st.t, () => { st.t = G.now(); });
      }
    }
    // locked table
    const ti = s.cafe.tables;
    if (ti < D.maxTables) {
      const [x, y] = L.tables[ti];
      if (Math.abs(p.x - x) < 70 && Math.abs(p.y - y) < 40) return buyTable();
    }
    // counter
    const C = L.counter;
    if (p.x > C.x && p.x < C.x + C.w && p.y > C.y && p.y < C.y + C.h) return G.ui.toast('The counter holds cooked food. Tap waiting customers to serve them!');
  };

  function cook(i, id) {
    const d = D.dish(id), st = G.state.cafe.stoves[i];
    if (!G.takeItems(d.ing)) { G.sfx('error'); return G.ui.toast(`Missing ${G.missingText(d.ing)}`); }
    st.dish = id; st.t = G.now() + d.time * 1000;
    G.sfx('cook');
    G.ui.refresh();
  }
  function buyStove() {
    const n = G.state.cafe.stoves.length;
    if (n >= D.maxStoves) return;
    G.ui.confirm('New Stove', '<div class="big-emoji">🔥🍳</div>Cook more dishes at the same time!', `Buy for ${G.fmt(D.stoveCost[n])} 🪙`, () => {
      if (!G.spendCoins(D.stoveCost[n])) return;
      G.state.cafe.stoves.push({ dish: null, t: 0 }); G.sfx('levelup'); G.track('buy', 'stove'); G.addXP(5);
    });
  }
  function buyTable() {
    const n = G.state.cafe.tables;
    if (n >= D.maxTables) return;
    G.ui.confirm('New Table', '<div class="big-emoji">🪑🍽️</div>Seat 2 more customers at once!', `Buy for ${G.fmt(D.tableCost[n])} 🪙`, () => {
      if (!G.spendCoins(D.tableCost[n])) return;
      G.state.cafe.tables++; G.sfx('levelup'); G.track('buy', 'table'); G.addXP(5);
    });
  }
  function hireWaiter() {
    if (G.state.cafe.waiter) return G.ui.toast('Your waiter is already hard at work! 🤵');
    if (G.state.level < D.waiter.level) return G.ui.toast(`Waiters can be hired at level ${D.waiter.level}`);
    G.ui.confirm('Hire a Waiter', '<div class="big-emoji">🤵</div>The waiter serves customers automatically when their dish is on the counter.', `Hire for ${G.fmt(D.waiter.cost)} 🪙`, () => {
      if (!G.spendCoins(D.waiter.cost)) return;
      G.state.cafe.waiter = true; G.sfx('levelup'); G.track('buy', 'waiter');
    });
  }

  Cafe.build = () => {
    const s = G.state;
    if (s.level < D.areas.cafe.level) return G.ui.toast(`The café unlocks at level ${D.areas.cafe.level}. Keep farming!`);
    G.ui.confirm('Rebuild the Beach Café', '<div class="big-emoji">🏚️ ➜ ☕</div>Lola Rosa\'s café was wrecked by the storm. Fix it up, cook delicious food and serve the villagers!', `Rebuild for ${D.areas.cafe.buildCost} 🪙`, () => {
      if (!G.spendCoins(D.areas.cafe.buildCost)) return;
      s.cafe.built = true; G.sfx('levelup'); G.fx.confetti(G.main.w, G.main.h, 80); G.track('buy', 'cafe'); G.addXP(10);
      G.main.switchTab('cafe');
    });
  };

  Cafe.actions = () => [
    { icon: '📖', label: 'Recipes', f: () => G.ui.dishPicker(null) },
    { icon: '🔥', label: 'Stove', f: buyStove },
    { icon: '🪑', label: 'Table', f: buyTable },
    { icon: '🤵', label: 'Waiter', level: D.waiter.level, f: hireWaiter },
  ];
})();
