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
    // Chef alternates between focused chopping and stirring while moving between stations.
    const c = Cafe.chef;
    c.actionT += dt;
    if (c.actionT > (c.action === 'chop' ? 4.8 : 3.6)) { c.action = c.action === 'chop' ? 'stir' : 'chop'; c.actionT = 0; }
    if (Math.abs(c.tx - c.x) > 2) { const d = Math.sign(c.tx - c.x); c.x += d * Math.min(Math.abs(c.tx - c.x), 220 * dt); c.walk += dt * 2.5; c.look = d; } else c.walk = 0;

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
        look: { gender: female ? 'female' : 'male', skin: G.choice(G.SKINS), hair: G.choice(G.HAIRS), shirt: G.choice(G.SHIRTS),
          bow: female && Math.random() < 0.42 ? G.choice(['#fb7185','#c084fc','#facc15']) : null,
          bandana: !female && Math.random() < 0.38 ? G.choice(['#0f766e','#ea580c','#2563eb']) : null } });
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
    // One dedicated waiter is always on shift, including on older saved games.
    s.cafe.waiter = true;
    {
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
    G.sfx('serve');
    G.speak('That was delicious! Thank you!',{pitch:k.look&&k.look.gender==='female'?1.12:.96});
    G.track('serve', d.id, 1);
    G.addXP(1);
    return true;
  }

  // ---------- drawing ----------
  Cafe.draw = (ctx, w, h) => {
    const s = G.state;
    const L = layout();
    const t = Cafe.t, now = G.now();
    // open-air tropical beach café, with the sea and palms visible beyond the dining garden
    const sea = ctx.createLinearGradient(0,0,0,h);
    sea.addColorStop(0,'#38c7df'); sea.addColorStop(.48,'#8de0df'); sea.addColorStop(.49,'#f6d58c'); sea.addColorStop(1,'#e8b86f');
    ctx.fillStyle=sea; ctx.fillRect(0,0,w,h);
    ctx.save();
    ctx.globalAlpha=.22; ctx.strokeStyle='#fff'; ctx.lineWidth=3;
    for(let q=0;q<9;q++){const xx=((q*131+t*9)% (w+80))-40;ctx.beginPath();ctx.moveTo(xx,h*.34);ctx.quadraticCurveTo(xx+20,h*.34-4,xx+42,h*.34);ctx.stroke();}
    ctx.restore();
    ctx.save();
    ctx.translate(L.ox, L.oy); ctx.scale(L.S, L.S);
    // Uneven planted garden ground, worn stone path and hand-laid timber dining deck.
    const lawn=ctx.createLinearGradient(0,0,L.W,L.H);lawn.addColorStop(0,'#82b965');lawn.addColorStop(.48,'#6fa653');lawn.addColorStop(1,'#4f8746');
    ctx.fillStyle=lawn;ctx.fillRect(0,0,L.W,L.H);
    ctx.save();ctx.globalAlpha=.2;
    for(let q=0;q<125;q++){const x=(q*137)%L.W,y=(q*83)%L.H;ctx.fillStyle=q%3?'#d7e9a0':'#315f3b';ctx.beginPath();ctx.ellipse(x,y,2+(q%4),1+(q%2),q*.7,0,Math.PI*2);ctx.fill();}
    ctx.restore();
    ctx.save();ctx.shadowColor='rgba(40,43,24,.28)';ctx.shadowBlur=16;ctx.shadowOffsetY=8;ctx.fillStyle='#8c603b';
    ctx.beginPath();ctx.moveTo(24,L.wallY+18);ctx.quadraticCurveTo(8,L.wallY-4,46,L.wallY-2);ctx.lineTo(L.W-44,L.wallY-2);ctx.quadraticCurveTo(L.W-10,L.wallY+2,L.W-18,L.wallY+42);ctx.lineTo(L.W-25,L.H-34);ctx.quadraticCurveTo(L.W*.72,L.H-5,L.W*.42,L.H-24);ctx.lineTo(35,L.H-18);ctx.quadraticCurveTo(8,L.H*.72,24,L.wallY+18);ctx.closePath();ctx.fill();ctx.restore();
    const deck=ctx.createLinearGradient(0,L.wallY,0,L.H);deck.addColorStop(0,'#d2a36c');deck.addColorStop(.55,'#bd8955');deck.addColorStop(1,'#a87447');
    ctx.fillStyle=deck;ctx.beginPath();ctx.moveTo(30,L.wallY+14);ctx.lineTo(L.W-36,L.wallY+12);ctx.lineTo(L.W-29,L.H-39);ctx.quadraticCurveTo(L.W*.5,L.H-13,40,L.H-25);ctx.closePath();ctx.fill();
    ctx.save();ctx.globalAlpha=.28;ctx.strokeStyle='#70472e';ctx.lineWidth=1;
    for(let y=L.wallY+28;y<L.H-24;y+=25){ctx.beginPath();ctx.moveTo(35,y);ctx.bezierCurveTo(L.W*.3,y-3,L.W*.7,y+3,L.W-35,y);ctx.stroke();}
    for(let q=0;q<13;q++){const x=42+q*(L.W-84)/12;ctx.strokeStyle='rgba(255,232,190,.22)';ctx.beginPath();ctx.moveTo(x,L.wallY+18);ctx.lineTo(x+Math.sin(q)*4,L.H-28);ctx.stroke();}
    ctx.restore();
    for(let q=0;q<9;q++){const x=L.W*.48+Math.sin(q*.8)*17,y=L.wallY+30+q*27;ctx.fillStyle=q%2?'#d8c8a4':'#c8b58e';ctx.beginPath();ctx.ellipse(x,y,17+(q%3)*3,7,Math.sin(q)*.08,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(105,86,60,.2)';ctx.lineWidth=1;ctx.stroke();}
    // lush planted borders, lanterns and flowering tropical pots
    for(let x=34;x<L.W-20;x+=Math.max(95,L.W/7)){
      G.drawEmoji(ctx,'🪴',x,L.wallY-10,32);
      G.drawEmoji(ctx,'🏮',x+25,L.wallY-42+Math.sin(t*2+x)*2,18);
    }
    // open pergola beams, no solid roof or enclosing walls
    ctx.strokeStyle='#80502d';ctx.lineWidth=12;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(18,L.wallY+8);ctx.lineTo(18,18);ctx.moveTo(L.W-18,L.wallY+8);ctx.lineTo(L.W-18,18);ctx.moveTo(18,18);ctx.lineTo(L.W-18,18);ctx.stroke();
    ctx.strokeStyle='rgba(255,245,210,.8)';ctx.lineWidth=5;
    for(let x=34;x<L.W-20;x+=42){ctx.beginPath();ctx.moveTo(x,18);ctx.lineTo(x+12,L.wallY-6);ctx.stroke();}
    // palm fronds sway gently in the sea breeze
    G.drawEmoji(ctx,'🌴',L.W*.16,L.wallY*.55,66,{rot:Math.sin(t*1.2)*0.035});
    G.drawEmoji(ctx,'🌴',L.W*.84,L.wallY*.55,66,{flip:true,rot:-Math.sin(t*1.2+1)*0.035});

    // warm festoon lights and little moving pennants make the café feel lived in
    ctx.save();
    for(let x=44;x<L.W-36;x+=34){
      const dip=18+Math.sin((x/L.W)*Math.PI)*12;
      ctx.strokeStyle='rgba(83,48,28,.75)';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(x,20);ctx.quadraticCurveTo(x+17,20+dip,x+34,20);ctx.stroke();
      const glow=.55+Math.sin(t*2.4+x*.08)*.18;
      ctx.fillStyle=`rgba(255,220,120,${glow*.22})`;ctx.beginPath();ctx.arc(x+17,20+dip,12,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=glow>.62?'#fff0a8':'#f6c76a';ctx.beginPath();ctx.arc(x+17,20+dip,3.5,0,Math.PI*2);ctx.fill();
    }
    for(let x=70;x<L.W-60;x+=72){
      const sway=Math.sin(t*2+x*.04)*3;
      ctx.fillStyle=['#fb7185','#facc15','#38bdf8'][(Math.floor(x/72))%3];
      ctx.beginPath();ctx.moveTo(x,54);ctx.lineTo(x+22,54);ctx.lineTo(x+11+sway,70);ctx.closePath();ctx.fill();
    }
    ctx.restore();
    // Butterflies and floating pollen drift through the open-air garden.
    ctx.save();
    for(let b=0;b<4;b++){
      const bx=((t*(10+b*2)+b*91)%(L.W+30))-15;
      const by=L.wallY*.35+Math.sin(t*2+b*1.7)*14;
      const flap=Math.sin(t*14+b)*3;
      ctx.save();ctx.fillStyle=['#fb7185','#fef08a','#c4b5fd','#67e8f9'][b];ctx.globalAlpha=.9;
      ctx.beginPath();ctx.ellipse(bx-3-flap*.3,by,3.5,2.5,-.5,0,Math.PI*2);ctx.ellipse(bx+3+flap*.3,by,3.5,2.5,.5,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#704b40';ctx.fillRect(bx-.6,by-2,1.2,4);ctx.restore();
    }
    for(let q=0;q<7;q++){
      const px=(q*77+t*(4+q%3))%L.W,py=L.wallY*.2+Math.sin(t*1.5+q)*8;
      ctx.globalAlpha=.3+.3*Math.sin(t*3+q)**2;ctx.fillStyle='#fff1b8';ctx.beginPath();ctx.arc(px,py,1.6,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
    // A freestanding garden-bar menu board, with a little animated cocktail garnish.
    ctx.fillStyle='#8b4b27';G.rr(ctx,L.W-176, L.wallY+18,142,74,10);ctx.fill();
    ctx.fillStyle='#fff1cf';ctx.font='800 13px system-ui';ctx.textAlign='center';ctx.fillText('ISLAND BAR',L.W-105,L.wallY+39);
    ctx.font='700 11px system-ui';ctx.fillText('Fresh • Local • Tropical',L.W-105,L.wallY+59);
    G.drawEmoji(ctx,'🍹',L.W-105,L.wallY+79+Math.sin(t*3)*2,22);
    // café sign on a freestanding timber post
    ctx.fillStyle='#8b4b27';G.rr(ctx,22,18,L.portrait?126:248,42,12);ctx.fill();
    ctx.fillStyle='#fff7df';ctx.font=`900 ${L.portrait?16:24}px system-ui`;ctx.textBaseline='middle';
    ctx.fillText(L.portrait?'🌿 GARDEN BAR':'🌿 Isla Suerte Garden Resto & Bar',34,39);
    // Hand-built island cooking range: stone base, cast-iron rings, controls and cookware.
    for(let i=0;i<D.maxStoves;i++){
      const sp=L.stoves[i],st=s.cafe.stoves[i];
      if(!st){
        if(i===s.cafe.stoves.length){ctx.save();ctx.globalAlpha=.42;ctx.setLineDash([6,6]);ctx.strokeStyle='#fff0cf';ctx.lineWidth=2;G.rr(ctx,sp.x-38,sp.y-76,76,76,12);ctx.stroke();ctx.restore();G.outlinedText(ctx,'+'+G.fmt(D.stoveCost[i]),sp.x,sp.y-36,15,'#fde047');}
        continue;
      }
      ctx.save();ctx.fillStyle='rgba(48,36,24,.22)';ctx.beginPath();ctx.ellipse(sp.x,sp.y+4,43,10,0,0,Math.PI*2);ctx.fill();
      const stone=ctx.createLinearGradient(sp.x-34,sp.y-72,sp.x+34,sp.y);stone.addColorStop(0,'#b8aa91');stone.addColorStop(.48,'#887d6b');stone.addColorStop(1,'#5c584f');
      ctx.fillStyle=stone;G.rr(ctx,sp.x-37,sp.y-72,74,72,10);ctx.fill();ctx.strokeStyle='rgba(255,244,213,.42)';ctx.lineWidth=1.5;G.rr(ctx,sp.x-34,sp.y-69,68,65,8);ctx.stroke();
      ctx.fillStyle='#252b2a';G.rr(ctx,sp.x-29,sp.y-61,58,44,8);ctx.fill();
      ctx.strokeStyle='#69716b';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(sp.x,sp.y-40,23,15,0,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle='#151c1d';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(sp.x,sp.y-40,16,10,0,0,Math.PI*2);ctx.stroke();
      const active=!!st.dish&&now<st.t;
      ctx.fillStyle='#343b3b';ctx.beginPath();ctx.ellipse(sp.x,sp.y-43,17,10,0,0,Math.PI*2);ctx.fill();
      const food=ctx.createRadialGradient(sp.x-5,sp.y-48,1,sp.x,sp.y-42,18);food.addColorStop(0,active?'#f6c56c':'#e7b86b');food.addColorStop(1,active?'#a64c27':'#80502d');
      ctx.fillStyle=food;ctx.beginPath();ctx.ellipse(sp.x,sp.y-47,14,7,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#d3d0c2';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(sp.x+15,sp.y-43);ctx.quadraticCurveTo(sp.x+29,sp.y-48,sp.x+31,sp.y-40);ctx.stroke();
      ctx.strokeStyle='#e1d6c2';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(sp.x,sp.y-49,15,4,0,Math.PI,Math.PI*2);ctx.stroke();
      ctx.fillStyle='#343b3b';G.rr(ctx,sp.x-28,sp.y-24,56,15,4);ctx.fill();
      for(let knob=0;knob<3;knob++){ctx.fillStyle='#d9c8a7';ctx.beginPath();ctx.arc(sp.x-16+knob*16,sp.y-16,3.1,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#544a3d';ctx.lineWidth=1;ctx.stroke();}
      if(active){
        ctx.globalAlpha=.6+.3*Math.sin(t*12+i*1.8);ctx.fillStyle='rgba(255,132,43,.3)';ctx.beginPath();ctx.ellipse(sp.x,sp.y-40,30,19,0,0,Math.PI*2);ctx.fill();
        for(let flame=0;flame<4;flame++){const fx=sp.x-12+flame*8,fy=sp.y-30-Math.abs(Math.sin(t*13+flame+i))*8;ctx.fillStyle=flame%2?'#ffd36d':'#f97335';ctx.beginPath();ctx.moveTo(fx-3,fy+6);ctx.quadraticCurveTo(fx-5,fy-2,fx,fy-11);ctx.quadraticCurveTo(fx+6,fy,fx+3,fy+6);ctx.closePath();ctx.fill();}
        ctx.globalAlpha=1;
      }
      if(!st.dish)G.drawEmoji(ctx,'🍳',sp.x,sp.y-82,23,{alpha:.78+Math.sin(t*2+i)*.12});
      else if(active){const d=D.dish(st.dish);G.drawEmoji(ctx,d.icon,sp.x+Math.sin(t*16+i)*1.5,sp.y-86+Math.sin(t*7+i)*1.3,27);G.bar(ctx,sp.x,sp.y-105,58,7,1-(st.t-now)/(d.time*1000),'#f59e0b');G.outlinedText(ctx,G.fmtTime((st.t-now)/1000),sp.x,sp.y-120,11);}
      else{const d=D.dish(st.dish);G.drawEmoji(ctx,d.icon,sp.x,sp.y-84+Math.sin(t*4+i)*2,32);G.drawEmoji(ctx,'✨',sp.x+21,sp.y-98+Math.sin(t*3+i)*2,14);}
      ctx.restore();
    }

    // A wooden chopping board with fresh island produce sits beside the range.
    {
      const c=Cafe.chef,bx=G.clamp(c.x+34,48,L.W-48),by=L.chefY+18;
      ctx.save();ctx.fillStyle='rgba(42,31,20,.2)';ctx.beginPath();ctx.ellipse(bx,by+16,34,8,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#6e4328';G.rr(ctx,bx-32,by-12,64,19,7);ctx.fill();
      const board=ctx.createLinearGradient(bx,by-13,bx,by+7);board.addColorStop(0,'#e4b97c');board.addColorStop(1,'#a66b3c');
      ctx.fillStyle=board;G.rr(ctx,bx-30,by-15,60,17,6);ctx.fill();
      ctx.strokeStyle='rgba(255,239,198,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(bx-22,by-11);ctx.quadraticCurveTo(bx,by-14,bx+22,by-10);ctx.stroke();
      G.drawEmoji(ctx,'🥕',bx-13,by-21,13);G.drawEmoji(ctx,'🧅',bx+5,by-22,12);G.drawEmoji(ctx,'🌿',bx+20,by-22,10);
      c.prepX=bx;c.prepY=by;ctx.restore();
    }
    Cafe.steam.forEach((p) => G.drawEmoji(ctx, '💨', p.x + Math.sin(p.t * 5) * 6, p.y - p.t * 40, 16 + p.t * 10, { alpha: 1 - p.t / 1.4 }));

    // Chef visibly alternates between chopping and stirring instead of holding one repetitive pose.
    const c=Cafe.chef;if(!c.init){c.x=c.tx=L.stoves[0].x;c.init=true;}
    const chopBeat=Math.abs(Math.sin(t*10)),stirBeat=Math.sin(t*7),chopping=c.action==='chop'&&!c.walk;
    G.drawPerson(ctx,c.x,L.chefY+38,.92,G.playerLook({chefHat:true,apron:true,walk:c.walk,look:c.look,t,mood:'happy',armL:c.walk?null:(chopping?1.15+chopBeat*.72:1.35+Math.sin(t*8)*.18),armR:c.walk?null:(chopping?1+chopBeat*.88:1.42+stirBeat*.22)}));
    if(!c.walk){
      const hx=c.prepX||c.x+34,hy=(c.prepY||L.chefY+18)-17;ctx.save();
      if(chopping){const lift=chopBeat*9;ctx.translate(hx+4,hy-lift);ctx.rotate(-.48+chopBeat*.16);ctx.strokeStyle='#d8e0df';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(8,-13);ctx.stroke();ctx.fillStyle='#6d7780';ctx.beginPath();ctx.moveTo(7,-13);ctx.lineTo(13,-22);ctx.lineTo(16,-19);ctx.lineTo(10,-11);ctx.closePath();ctx.fill();ctx.strokeStyle='#80502d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-1,1);ctx.lineTo(-7,8);ctx.stroke();}
      else{ctx.translate(c.x+12*c.look,L.chefY+5);ctx.rotate(.42+stirBeat*.12);ctx.strokeStyle='#8b5a2b';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(2,-24);ctx.stroke();ctx.fillStyle='#bd8955';ctx.beginPath();ctx.ellipse(2,-26,4,6,.15,0,Math.PI*2);ctx.fill();}
      ctx.restore();if(chopping&&Math.sin(t*20)>.78){ctx.fillStyle='rgba(255,239,180,.8)';ctx.beginPath();ctx.arc(hx+14,hy-5,2,0,Math.PI*2);ctx.fill();}
    }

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
    if (Cafe.waiter) { const wt = Cafe.waiter; items.push({ y: wt.y, f: () => { G.drawPerson(ctx, wt.x, wt.y, 0.8, { gender: 'male', shirt: '#244b45', skin: G.SKINS[2], hair: '#241b17', tie: true, walk: wt.walk, look: wt.look, t, armR: wt.walk ? null : 1.25, mood: 'happy' }); if(!wt.walk&&!wt.target){G.drawEmoji(ctx,'✨',wt.x+15,wt.y-75+Math.sin(t*2)*3,12,{alpha:.65});} } }); }
    items.sort((a, b) => a.y - b.y).forEach((it) => it.f());

    ctx.restore();
  };

  function table(ctx, x, y) {
    // round timber bistro table, visible legs, two chairs and a complete place setting
    ctx.save();
    ctx.fillStyle='rgba(48,35,20,.2)';ctx.beginPath();ctx.ellipse(x,y+28,58,13,0,0,Math.PI*2);ctx.fill();
    // chair backs and seats sit behind the table edge
    for(const side of [-1,1]){
      const cx=x+side*57, cy=y+3, backTilt=side*.035;
      ctx.save();ctx.translate(cx,cy);ctx.rotate(backTilt);
      ctx.fillStyle='rgba(61,38,22,.18)';G.rr(ctx,-14,-28,28,31,8);ctx.fill();
      ctx.fillStyle='#704126';G.rr(ctx,-13,-29,26,28,8);ctx.fill();
      ctx.fillStyle='#bd8751';G.rr(ctx,-10,-26,20,20,6);ctx.fill();
      ctx.strokeStyle='rgba(255,220,167,.55)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-7,-24);ctx.quadraticCurveTo(-1,-28,7,-24);ctx.stroke();
      ctx.fillStyle='#c58a4b';G.rr(ctx,-13,-8,26,23,7);ctx.fill();
      ctx.fillStyle='rgba(244,210,157,.7)';G.rr(ctx,-9,-5,18,15,5);ctx.fill();
      ctx.strokeStyle='rgba(111,68,38,.38)';ctx.lineWidth=.8;
      for(let weave=-5;weave<=5;weave+=5){ctx.beginPath();ctx.moveTo(weave,-4);ctx.lineTo(weave,8);ctx.stroke();}

      ctx.fillStyle='#6d3d22';ctx.fillRect(-10,10,5,18);ctx.fillRect(5,10,5,18);
      ctx.strokeStyle='rgba(255,229,190,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-9,12);ctx.lineTo(-9,25);ctx.moveTo(8,12);ctx.lineTo(8,25);ctx.stroke();
      ctx.restore();
    }
    // pedestal and tabletop
    ctx.fillStyle='#80502d';ctx.fillRect(x-5,y-2,10,28);
    ctx.fillStyle='#6e4025';G.rr(ctx,x-49,y-25,98,17,9);ctx.fill();
    const wood=ctx.createLinearGradient(x,y-38,x,y-15);wood.addColorStop(0,'#e2b77e');wood.addColorStop(.55,'#c58b50');wood.addColorStop(1,'#9a6339');
    ctx.fillStyle=wood;G.rr(ctx,x-52,y-36,104,19,9);ctx.fill();
    ctx.strokeStyle='rgba(255,238,196,.72)';ctx.lineWidth=1.5;
    for(let k=-3;k<=3;k++){ctx.beginPath();ctx.moveTo(x-42,y-32+k*2.2);ctx.quadraticCurveTo(x,y-34+k*2.2,x+42,y-32+k*2.2);ctx.stroke();}
    // Subtle wood knots and grain make the tabletop feel crafted, not plastic.
    ctx.fillStyle='rgba(92,53,29,.24)';ctx.beginPath();ctx.ellipse(x-18,y-27,3,1.1,-.2,0,Math.PI*2);ctx.ellipse(x+25,y-31,2.2,.9,.2,0,Math.PI*2);ctx.fill();
    // plates, napkins, cutlery and a little vase
    for(const side of [-1,1]){
      const px=x+side*23, py=y-27;
      ctx.fillStyle='#fffdf5';ctx.beginPath();ctx.ellipse(px,py,12,5,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#d8e4e0';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(px,py,8,3,0,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle='#f8f1df';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px+15,py-5);ctx.lineTo(px+15,py+5);ctx.stroke();
    }
    // Tropical centerpiece and a small shareable fruit plate.
    G.drawEmoji(ctx,'🌺',x,y-39,12);
    ctx.fillStyle='#fff9e9';ctx.beginPath();ctx.ellipse(x+1,y-23,8,3,0,0,Math.PI*2);ctx.fill();
    G.drawEmoji(ctx,'🍓',x-2,y-27,7);G.drawEmoji(ctx,'🥭',x+5,y-26,7);

    // Tiny glass with a straw catches light on the table between place settings.
    ctx.fillStyle='rgba(151,222,211,.72)';G.rr(ctx,x-4,y-33,8,11,2);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-1,y-34);ctx.lineTo(x+2,y-43);ctx.stroke();
    ctx.restore();
  }

  function drawCustomer(ctx, k, t) {
    const seated = k.state === 'wait' || k.state === 'eat';
    const look = Object.assign({}, k.look, {
      walk: seated ? 0 : k.walk, look: seated ? (k.side ? -1 : 1) : k.dir || -1, t, sit: seated,
      mood: k.angry ? 'angry' : k.happy || k.state === 'eat' ? 'joy' : k.state === 'wait' && k.patience < 20 ? 'sad' : 'happy',
      wave: k.state === 'wait' && Math.sin(t * 1.15 + k.ti + k.side) > 0.35,
      seed: k.ti * 1.7 + k.side * 2.4,
      armL: k.state === 'eat' ? 1.35 + Math.sin(t * 8.5 + k.ti) * 0.48 : null,
      armR: k.state === 'eat' ? 1.45 + Math.sin(t * 8.5 + k.ti + 1.4) * 0.42 : k.state === 'wait' ? 0.18 + Math.sin(t * 2.8 + k.ti) * 0.12 : k.state === 'in' ? 0.2 + Math.sin(k.walk * Math.PI * 2) * 0.45 : null,
    });
    const idleBob = seated ? Math.sin(t * 3.2 + k.ti * 2 + k.side) * 1.5 : 0;
    G.drawPerson(ctx, k.x, k.y + idleBob, 0.8, look);
    const [tx, ty] = Cafe.L.tables[k.ti];
    if (k.state === 'eat') {
      const plateX = tx + (k.side ? 20 : -20);
      const bite = Math.sin(t * 9 + k.ti) * 2;
      G.drawEmoji(ctx, '🍽️', plateX, ty - 17, 28);
      G.drawEmoji(ctx, D.dish(k.order).icon, plateX, ty - 20 + bite, 20);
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
          G.sfx('cookDone');
          G.speak(d.name+' is ready!');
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
    { icon: '🤵', label: 'Waiter On Duty', f: () => G.ui.toast('Your waiter is on duty and serving automatically!') },
  ];
})();
