/* Lucky Castaway - backstory cutscene engine + scenes */
(function () {
  const G = window.G;
  const P = G.drawPerson;

  const Story = (G.Story = {
    active: false,
    play(scenes, done) {
      Object.assign(this, { scenes, done, si: 0, li: 0, t: 0, lt: 0, typed: 0, fade: 1, fadeDir: -1, flags: {}, active: true, _shown: '', autoAdvance: true, lineHold: 0, cameraSeed: 0 });
      G.main.setMode('story');
      this.showLine();
    },
    line() { return this.scenes[this.si].lines[this.li]; },
    text(ln) {
      const name = (G.state && G.state.player.name) || (G.draftPlayer && G.draftPlayer.name) || 'You';
      return ln.text.replace(/\{name\}/g, name);
    },
    showLine() {
      const ln = this.line();
      this.lt = 0; this.typed = 0; this.lineHold = 0; this._shown = null;
      if (ln.fx) this.runFx(ln.fx);
      const nameEl = document.getElementById('story-name');
      const who = ln.who;
      let label = '';
      if (who === 'player') label = (G.state && G.state.player.name) || (G.draftPlayer && G.draftPlayer.name) || 'You';
      else if (who === 'boss') label = 'Mr. Grindstone (Boss)';
      else if (who === 'tv') label = '📺 TV Host';
      else if (G.DATA.villagers[who]) label = G.DATA.villagers[who].name;
      nameEl.textContent = label;
      nameEl.style.display = label ? '' : 'none';
      document.getElementById('story-box').classList.toggle('narrator', who === 'narrator');
    },
    runFx(f) {
      const W = G.main.w, H = G.main.h;
      if (f === 'slam') { G.sfx('slam'); G.fx.shake = 1; this.flags.flipT = this.t; }
      if (f === 'fired') { G.sfx('error'); G.fx.shake = 0.5; }
      if (f === 'jackpot') { G.sfx('jackpot'); G.fx.confetti(W, H, 160); G.fx.flash = 0.6; G.fx.flashColor = '#fde047'; }
      if (f === 'thunder') { G.sfx('thunder'); G.fx.flash = 0.8; G.fx.flashColor = '#fff'; G.fx.shake = 0.5; }
      if (f === 'crash') { G.sfx('crash'); G.fx.flash = 1.2; G.fx.flashColor = '#fff'; G.fx.shake = 1.4; this.flags.crashT = this.t; }
      if (f === 'confetti') { G.sfx('levelup'); G.fx.confetti(W, H, 140); }
      if (f === 'ding') G.sfx('ding');
    },
    advance() {
      if (!this.active || this.fadeDir) return;
      const full = this.text(this.line()).length;
      if (this.typed < full) { this.typed = full; this.lineHold = 0; return; }
      G.sfx('tap');
      if (this.li < this.scenes[this.si].lines.length - 1) { this.li++; this.showLine(); }
      else this.fadeDir = 1;
    },
    update(dt) {
      if (!this.active) return;
      this.t += dt; this.lt += dt;
      this.typed += dt * 58;
      if (this.autoAdvance && !this.fadeDir && this.typed >= this.text(this.line()).length) {
        this.lineHold += dt;
        const hold = this.line().who === 'narrator' ? 1.35 : 1.9;
        if (this.lineHold >= hold) this.advance();
      }
      if (this.fadeDir === 1) {
        this.fade += dt * 2.2;
        if (this.fade >= 1) {
          this.fade = 1; this.si++;
          if (this.si >= this.scenes.length) return this.finish();
          this.li = 0; this.t = 0; this.flags = {}; this.fadeDir = -1; this.showLine();
        }
      } else if (this.fadeDir === -1) {
        this.fade -= dt * 2.2;
        if (this.fade <= 0) { this.fade = 0; this.fadeDir = 0; }
      }
      const txt = this.text(this.line());
      const shown = txt.slice(0, Math.floor(this.typed));
      if (shown !== this._shown) { document.getElementById('story-text').textContent = shown; this._shown = shown; }
      document.getElementById('story-next').style.opacity = this.typed >= txt.length ? 1 : 0;
    },
    draw(ctx, w, h) {
      if (!this.active) return;
      const sc = this.scenes[this.si];
      ctx.save();
      // Fit the complete 800x600 story illustration into the space ABOVE the dialogue.
      // Measure the real dialogue panel so short phones and landscape screens never crop the scene.
      const panel = document.getElementById('story-box');
      const panelRect = panel ? panel.getBoundingClientRect() : null;
      const panelTop = panelRect ? panelRect.top : h * 0.76;
      const safeTop = Math.max(12, Math.min(h * 0.06, 36));
      const sceneBottom = Math.max(safeTop + 120, panelTop - 10);
      const sceneHeight = sceneBottom - safeTop;
      const S = Math.min((w - 20) / 800, sceneHeight / 600);
      const driftX = Math.sin(this.t * 0.22 + this.si * 1.7) * Math.min(5, S * 5);
      const driftY = Math.cos(this.t * 0.19 + this.si) * Math.min(3, S * 3);
      const pushIn = 1 + Math.min(this.t, 12) * 0.0012;
      ctx.translate(w / 2 + driftX, safeTop + sceneHeight / 2 + driftY);
      ctx.scale(S * pushIn, S * pushIn);
      ctx.translate(-400, -300);
      sc.draw(ctx, this);
      this.drawCartoonAtmosphere(ctx, sc);
      ctx.restore();
      // Soft storybook vignette and warm animated scene transitions.
      const vignette = ctx.createRadialGradient(w / 2, h * .42, Math.min(w,h)*.2, w / 2, h * .42, Math.max(w,h)*.72);
      vignette.addColorStop(0, 'rgba(16,42,54,0)');
      vignette.addColorStop(1, 'rgba(16,42,54,.2)');
      ctx.fillStyle = vignette; ctx.fillRect(0, 0, w, h);
      if (this.fade > 0) { ctx.fillStyle = `rgba(255,248,225,${this.fade})`; ctx.fillRect(0, 0, w, h); }
    },
    drawCartoonAtmosphere(ctx, scene) {
      const t = this.t, si = this.si;
      ctx.save();
      // Tiny drifting storybook motes keep every shot alive without obscuring the characters.
      if (si === 2 || si === 5 || si === 6) {
        for (let i = 0; i < 13; i++) {
          const x = (i * 83 + Math.sin(t * .55 + i) * 17 + t * (si === 2 ? 7 : 2)) % 820 - 10;
          const y = 80 + ((i * 61 + Math.sin(t * .8 + i * 2) * 14) % 390);
          const a = .18 + (Math.sin(t * 2 + i) + 1) * .16;
          ctx.globalAlpha = a; ctx.fillStyle = si === 2 ? '#ffe58a' : '#fff8d8';
          ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2); ctx.fill();
        }
      }
      // Puffy clouds drift continuously in the outdoor shots.
      if (si === 1 || si === 3 || si === 5 || si === 6) {
        ctx.globalAlpha = .32; ctx.fillStyle = '#fff';
        for (let i = 0; i < 3; i++) {
          const x = ((i * 300 + t * (si === 1 ? 8 : 4)) % 1050) - 120;
          const y = 62 + i * 37;
          ctx.beginPath(); ctx.ellipse(x, y, 42, 12, 0, 0, Math.PI * 2); ctx.ellipse(x + 22, y - 7, 24, 15, 0, 0, Math.PI * 2); ctx.ellipse(x + 43, y, 30, 11, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
      // A playful animated impact burst on the table flip and jackpot reveal.
      if ((si === 0 && this.flags.flipT != null && t - this.flags.flipT < 1.1) || (si === 2 && this.li >= 4)) {
        const burst = si === 0 ? G.clamp((t - this.flags.flipT) / .18, 0, 1) : 1;
        const cx = si === 0 ? 420 : 400, cy = si === 0 ? 310 : 165;
        ctx.translate(cx, cy); ctx.rotate(t * .8); ctx.globalAlpha = si === 0 ? 1 - burst * .55 : .75;
        ctx.strokeStyle = si === 0 ? '#ffb454' : '#ffe27a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6, r1 = 28 + burst * 10, r2 = 48 + burst * 36;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); ctx.stroke();
        }
      }
      ctx.restore();
    },
    finish() {
      this.active = false;
      const d = this.done; this.done = null;
      d && d();
    },
  });

  // ---------- drawing helpers ----------
  const big = (ctx, color) => { ctx.fillStyle = color; ctx.fillRect(-2000, -2000, 4800, 4600); };
  const grad = (ctx, y0, y1, stops) => { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
  function rain(ctx, t, n = 140, heavy = 1) {
    ctx.save(); ctx.strokeStyle = 'rgba(200,220,255,.45)'; ctx.lineWidth = 1.5 * heavy;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = ((i * 137.5 + t * 160 * heavy) % 1700) - 450;
      const y = ((i * 73.3 + t * 750 * heavy) % 1000) - 200;
      ctx.moveTo(x, y); ctx.lineTo(x - 7 * heavy, y + 20 * heavy);
    }
    ctx.stroke(); ctx.restore();
  }
  function palm(ctx, x, y, s, t, lean = 0.15) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const sway = Math.sin(t * 1.05 + x * .02) * 5;
    const trunkLean = lean * 145;
    // Tapered, gently curved trunk with warm sunlit bark and darker side shading.
    const bark = ctx.createLinearGradient(-11, 0, 13, -170);
    bark.addColorStop(0, '#56351f'); bark.addColorStop(.2, '#95603a');
    bark.addColorStop(.48, '#c18a55'); bark.addColorStop(.72, '#d7a66b');
    bark.addColorStop(1, '#694329');
    ctx.fillStyle = bark; ctx.strokeStyle = '#634027'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-10, 0);
    ctx.bezierCurveTo(-17, -48, trunkLean * .3 - 5, -112, trunkLean - 8, -166);
    ctx.quadraticCurveTo(trunkLean, -174, trunkLean + 9, -165);
    ctx.bezierCurveTo(trunkLean * .38 + 15, -108, 15, -48, 10, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Irregular growth rings and fine vertical fibers give the trunk a less plastic finish.
    for (let k = 1; k < 13; k++) {
      const u = k / 13, yy = -k * 12.5, bx = trunkLean * Math.pow(u, 1.45);
      ctx.strokeStyle = k % 3 ? 'rgba(75,43,25,.35)' : 'rgba(244,194,128,.42)';
      ctx.lineWidth = k % 3 ? 1.6 : 2.1;
      ctx.beginPath(); ctx.quadraticCurveTo(bx - 6, yy - 2, bx + 7, yy + 1); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,222,171,.42)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-4, -8); ctx.bezierCurveTo(-6, -55, trunkLean * .3, -112, trunkLean - 3, -158); ctx.stroke();
    ctx.strokeStyle = 'rgba(54,35,22,.3)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(7, -14); ctx.bezierCurveTo(9, -65, trunkLean * .5 + 10, -118, trunkLean + 7, -157); ctx.stroke();

    const crownX = trunkLean + sway, crownY = -166;
    ctx.save(); ctx.translate(crownX, crownY);
    // Full, long tropical fronds with broad overlapping leaflets. The canopy is
    // deliberately dense so it reads as a living palm, not a bare rib cage.
    for (let i = 0; i < 15; i++) {
      const angle = -Math.PI / 2 + (i - 7) * .225 + Math.sin(t * .7 + i * 1.6) * .025;
      const length = 102 + (i % 5) * 9;
      ctx.save(); ctx.rotate(angle);
      const droop = 8 + (i % 3) * 2.5;
      const wave = Math.sin(t * .9 + i * 1.2) * 3.2;
      ctx.strokeStyle = '#245b35'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(length * .22, -13, length * .66, droop + wave, length, 10 + droop + wave); ctx.stroke();
      ctx.strokeStyle = i % 2 ? '#82bb5e' : '#6aa852'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(1, -1);
      ctx.bezierCurveTo(length * .3, -11, length * .7, droop + wave - 1, length - 2, 9 + droop + wave); ctx.stroke();
      for (let q = 1; q <= 23; q++) {
        const u = q / 24, lx = length * u;
        const reach = Math.sin(u * Math.PI) * (13 - u * 4);
        const centerY = -13 * u * (1 - u) + (droop + wave) * u * u;
        for (const side of [-1, 1]) {
          const tipX = lx + 8 + u * 7, tipY = centerY + side * reach;
          ctx.fillStyle = side < 0 ? (i % 2 ? '#5aa85a' : '#70b95e') : (i % 2 ? '#347d43' : '#438f49');
          ctx.beginPath(); ctx.moveTo(lx - 1, centerY);
          ctx.quadraticCurveTo(lx + 2.5, centerY + side * reach * .82, tipX, tipY);
          ctx.quadraticCurveTo(lx + 5, centerY + side * reach * .42, lx + 1, centerY + 1);
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();
    }
    // Crown base and fresh spear leaves.
    const crown = ctx.createRadialGradient(-3, -3, 2, 0, 1, 19);
    crown.addColorStop(0, '#78b95a'); crown.addColorStop(.55, '#367e43'); crown.addColorStop(1, '#1d5934');
    ctx.fillStyle = crown; ctx.beginPath(); ctx.ellipse(0, 2, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
    for (let q = 0; q < 4; q++) {
      ctx.strokeStyle = q % 2 ? '#80bb61' : '#4f984e'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo((q - 1.5) * 3, 1); ctx.quadraticCurveTo((q - 1.5) * 7, -18, (q - 1.5) * 13, -30 - (q % 2) * 5); ctx.stroke();
    }
    // Three oval coconuts with husk texture and natural highlights.
    [[-9, 11, -0.22], [8, 12, .2], [0, 23, -.04]].forEach(([cx, cy, rot], i) => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      const husk = ctx.createLinearGradient(-7, -8, 7, 9);
      husk.addColorStop(0, '#c28a4d'); husk.addColorStop(.35, '#98602f');
      husk.addColorStop(.72, '#704322'); husk.addColorStop(1, '#4e321f');
      ctx.fillStyle = husk; ctx.strokeStyle = '#4d321f'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 0, 7.2, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(230,184,119,.5)'; ctx.lineWidth = .7;
      for (let strand = -2; strand <= 2; strand++) {
        ctx.beginPath(); ctx.moveTo(strand * 1.5, -7); ctx.quadraticCurveTo(strand * 2.2 + 1, 0, strand * 1.4, 7); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,225,174,.52)'; ctx.beginPath(); ctx.ellipse(-2.4, -3.5, 1.8, 2.6, -.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    ctx.restore(); ctx.restore();
  }
  G.drawPalm = palm;
  function yacht(ctx, x, y, rot, s = 1, broken = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    // mast + sail
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-4, -190, 6, 160);
    if (!broken) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.moveTo(4, -185); ctx.lineTo(110, -45); ctx.lineTo(4, -45); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.moveTo(-6, -170); ctx.lineTo(-80, -45); ctx.lineTo(-6, -45); ctx.closePath(); ctx.fill();
    }
    // cabin
    ctx.fillStyle = '#f1f5f9'; G.rr(ctx, -70, -50, 120, 30, 10); ctx.fill();
    ctx.fillStyle = '#38bdf8'; for (let i = 0; i < 4; i++) { G.rr(ctx, -60 + i * 27, -43, 18, 12, 4); ctx.fill(); }
    // hull
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(-170, -22); ctx.lineTo(170, -22); ctx.quadraticCurveTo(150, 30, 100, 35); ctx.lineTo(-130, 35); ctx.quadraticCurveTo(-160, 20, -170, -22); ctx.fill();
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(-150, 6, 290, 8);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 16px sans-serif'; ctx.fillText('LUCKY ME', -40, 2);
    if (broken) { ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(40, -20); ctx.lineTo(55, 5); ctx.lineTo(45, 30); ctx.stroke(); }
    ctx.restore();
  }
  function waves(ctx, t, y, color, amp = 8, speed = 1, len = 60) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(-800, 1400); ctx.lineTo(-800, y);
    for (let x = -800; x <= 1600; x += 20) ctx.lineTo(x, y + Math.sin(x / len + t * speed) * amp + Math.sin(x / (len * 0.37) - t * speed * 1.7) * amp * 0.35);
    ctx.lineTo(1600, 1400); ctx.closePath(); ctx.fill();
  }
  function desk(ctx) {
    ctx.fillStyle = '#92400e'; ctx.fillRect(290, 350, 230, 16);
    ctx.fillStyle = '#78350f'; ctx.fillRect(300, 366, 14, 64); ctx.fillRect(496, 366, 14, 64);
    ctx.fillStyle = '#a16207'; ctx.fillRect(320, 366, 170, 40);
  }

  // ---------- INTRO ----------
  Story.intro = () => [
    { // office
      lines: [
        { who: 'narrator', text: 'Monday, 9:02 AM. Just another day at Grindstone Corp...' },
        { who: 'boss', text: '{name}! Got a minute? Actually... this will only take a second.' },
        { who: 'boss', text: "You're FIRED!", fx: 'fired' },
        { who: 'player', text: 'F-fired?! But I\'ve worked here for SEVEN years!' },
        { who: 'boss', text: 'Budget cuts. Pack your desk. And leave the stapler.' },
        { who: 'player', text: '...You know what? FINE. I\'M DONE!' },
        { who: 'narrator', text: '*FLIIIIPS THE TABLE*', fx: 'slam' },
        { who: 'boss', text: 'My... my stapler...' },
      ],
      draw(ctx, s) {
        big(ctx, '#dbe4ee');
        ctx.fillStyle = '#9aa8b8'; ctx.fillRect(-2000, 430, 4800, 2000);
        ctx.fillStyle = '#c3cfdc'; ctx.fillRect(-2000, 420, 4800, 12);
        // window + skyline
        ctx.fillStyle = '#7dd3fc'; ctx.fillRect(110, 110, 220, 170);
        ctx.fillStyle = '#64748b';
        [[120, 190, 40], [165, 160, 35], [205, 200, 45], [255, 150, 30], [290, 185, 35]].forEach(([x, y, w]) => ctx.fillRect(x, y, w, 280 - y));
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 8; ctx.strokeRect(110, 110, 220, 170);
        ctx.beginPath(); ctx.moveTo(220, 110); ctx.lineTo(220, 280); ctx.stroke();
        // sign + clock
        ctx.fillStyle = '#334155'; G.rr(ctx, 470, 130, 200, 44, 8); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('GRINDSTONE CORP', 482, 160);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(700, 230, 26, 0, 7); ctx.fill();
        ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(700, 230); ctx.lineTo(700, 212); ctx.moveTo(700, 230); ctx.lineTo(713, 233); ctx.stroke();
        G.drawEmoji(ctx, '🪴', 60, 395, 60);

        const flipping = s.flags.flipT != null;
        const mood = s.li >= 6 ? 'angry' : s.li >= 5 ? 'angry' : s.li >= 2 ? 'shock' : 'happy';
        const typing = s.li < 1 ? Math.sin(s.t * 20) * 0.3 : 0;
        // Furniture is drawn first so the monitor never hides the player's face/body.
        if (!flipping) {
          desk(ctx);
          ctx.fillStyle = '#1e293b'; G.rr(ctx, 360, 290, 80, 55, 5); ctx.fill();
          ctx.fillStyle = '#38bdf8'; ctx.fillRect(366, 296, 68, 42);
          ctx.fillStyle = '#1e293b'; ctx.fillRect(394, 345, 12, 6);
          G.drawEmoji(ctx, '☕', 470, 336, 26); G.drawEmoji(ctx, '📎', 320, 342, 18);
        } else {
          const k=G.clamp((s.t-s.flags.flipT)/.55,0,1);
          ctx.save();ctx.translate(520+k*40,430-Math.sin(k*Math.PI)*120);
          ctx.rotate(G.easeOutBack(k)*2.9);ctx.translate(-520,-430);desk(ctx);ctx.restore();
        }
        P(ctx,205,432,1.2,G.playerLook({mood,t:s.t,armL:flipping?2.7:1.2+typing,armR:flipping?2.7:1.2-typing}));
        const bx=Math.max(600,900-s.t*220);
        P(ctx,bx,435,1.25,{gender:'male',bald:true,tie:true,shirt:'#475569',pants:'#334155',hair:'#9ca3af',skin:G.SKINS[0],look:-1,walk:bx>600?s.t*2:0,mood:s.li===7?'shock':s.li>=2?'angry':'happy',t:s.t,armR:s.li===2?2.2:null,glasses:true});
        if(flipping){const ft=s.t-s.flags.flipT;[['📄',-1],['📄',1],['💻',.4],['☕',-.6],['📎',1.4],['📄',.1]].forEach(([e,d],i)=>{const x=400+d*140*ft+i*10,y=330-320*ft+500*ft*ft;if(y<440)G.drawEmoji(ctx,e,x,y,28,{rot:ft*(3+i)});});}
        if (s.li === 2) G.outlinedText(ctx, 'FIRED!', 640, 250 + Math.sin(s.t * 30) * 2, 56, '#ef4444', '#fff');
        if (flipping && s.t - s.flags.flipT < 1.5) G.outlinedText(ctx, '(╯°□°)╯︵ ┻━┻', 400, 230, 34, '#fff', '#111');
      },
    },
    { // rainy street
      lines: [
        { who: 'narrator', text: 'Jobless. Soaked. Down to my last 20 bucks...' },
        { who: 'player', text: 'One lottery ticket, please. What\'s the worst that could happen?', fx: 'ding' },
        { who: 'narrator', text: 'Ticket #07-14-21-33-42-08. Lucky numbers... hopefully.' },
      ],
      draw(ctx, s) {
        ctx.fillStyle = grad(ctx, -200, 450, ['#0b1026', '#1e2a52']); ctx.fillRect(-2000, -2000, 4800, 4600);
        ctx.fillStyle = '#111827';
        for (let i = -6; i < 14; i++) { const h = 120 + ((i * 47) % 5) * 35; ctx.fillRect(i * 90, 420 - h, 80, h); }
        ctx.fillStyle = '#fde68a';
        for (let i = -6; i < 14; i++) for (let j = 0; j < 4; j++) if ((i * 7 + j * 3) % 4 === 0) ctx.fillRect(i * 90 + 15 + (j % 2) * 30, 330 - j * 30, 12, 14);
        ctx.fillStyle = '#374151'; ctx.fillRect(-2000, 420, 4800, 2000);
        ctx.fillStyle = '#4b5563'; ctx.fillRect(-2000, 420, 4800, 10);
        // shop
        ctx.fillStyle = '#7c2d12'; ctx.fillRect(520, 230, 240, 192);
        ctx.fillStyle = 'rgba(253,230,138,.9)'; ctx.fillRect(540, 290, 120, 100);
        ctx.fillStyle = '#1f2937'; ctx.fillRect(680, 300, 60, 122);
        const glow = 0.75 + Math.sin(s.t * 6) * 0.25;
        ctx.shadowColor = '#f472b6'; ctx.shadowBlur = 25 * glow;
        ctx.fillStyle = `rgba(244,114,182,${glow})`; ctx.font = 'bold 36px sans-serif'; ctx.fillText('LOTTO', 575, 272);
        ctx.shadowBlur = 0;
        // puddle reflections
        ctx.fillStyle = 'rgba(244,114,182,.18)'; ctx.beginPath(); ctx.ellipse(620, 470, 90, 10, 0, 0, 7); ctx.fill();
        // lamp
        ctx.fillStyle = '#6b7280'; ctx.fillRect(80, 220, 8, 200);
        ctx.fillStyle = 'rgba(253,224,71,.25)'; ctx.beginPath(); ctx.moveTo(84, 225); ctx.lineTo(20, 425); ctx.lineTo(150, 425); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(84, 222, 9, 0, 7); ctx.fill();
        const px = Math.min(470, 180 + s.t * 70);
        P(ctx, px, 440, 1.2, G.playerLook({ mood: s.li >= 2 ? 'happy' : 'sad', t: s.t, walk: px < 470 ? s.t * 1.4 : 0, box: s.li === 0, armL: s.li === 0 ? 1.3 : null, armR: s.li === 0 ? 1.3 : s.li >= 2 ? 2.4 : null }));
        if (s.li >= 2) G.drawEmoji(ctx, '🎟️', px + 20, 360 + Math.sin(s.t * 4) * 4, 34);
        rain(ctx, s.t);
      },
    },
    { // TV jackpot
      lines: [
        { who: 'narrator', text: 'That night...' },
        { who: 'tv', text: "Good evening! Tonight's winning lottery numbers are..." },
        { who: 'tv', text: '07... 14... 21... 33... 42... aaand... 08!' },
        { who: 'player', text: 'Wait. WAIT. Those are... MY NUMBERS?!' },
        { who: 'narrator', text: '💰 JACKPOT! 50,000,000! 💰', fx: 'jackpot' },
        { who: 'player', text: "I'm RICH!!! Time for the vacation of a lifetime!" },
      ],
      draw(ctx, s) {
        big(ctx, '#3b2a59');
        ctx.fillStyle = '#4c3a6e'; for (let i = -8; i < 16; i++) ctx.fillRect(i * 60, -2000, 30, 4000);
        ctx.fillStyle = '#5b4636'; ctx.fillRect(-2000, 430, 4800, 2000);
        // TV
        ctx.fillStyle = '#292524'; ctx.fillRect(470, 380, 220, 52);
        ctx.fillStyle = '#111'; G.rr(ctx, 455, 200, 250, 170, 10); ctx.fill();
        const on = s.li >= 1;
        ctx.fillStyle = on ? '#1e3a8a' : '#1f2937'; ctx.fillRect(467, 212, 226, 146);
        if (on) {
          ctx.save(); ctx.beginPath(); ctx.rect(467, 212, 226, 146); ctx.clip();
          if (s.li === 1) P(ctx, 580, 360, 0.85, { gender: 'female', shirt: '#dc2626', skin: G.SKINS[1], hair: '#facc15', mood: 'joy', t: s.t, noShadow: true, armR: 2 + Math.sin(s.t * 5) * 0.3 });
          if (s.li >= 2) {
            const nums = ['07', '14', '21', '33', '42', '08'];
            const shown = s.li === 2 ? Math.floor(s.lt / 0.45) + 1 : 6;
            nums.forEach((n, i) => {
              if (i >= shown) return;
              const x = 490 + i * 36, y = 285;
              ctx.fillStyle = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'][i];
              ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill();
              ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(n, x, y + 5); ctx.textAlign = 'left';
            });
          }
          ctx.restore();
        }
        // couch
        ctx.fillStyle = '#b45309'; G.rr(ctx, 60, 330, 260, 70, 18); ctx.fill();
        const stand = s.li >= 3;
        const jump = s.li >= 4 ? Math.abs(Math.sin(s.t * 7)) * 40 : 0;
        if (!stand) P(ctx, 190, 420, 1.15, G.playerLook({ sit: true, mood: 'sad', t: s.t, armR: 1.0 }));
        ctx.fillStyle = '#d97706'; G.rr(ctx, 40, 380, 300, 50, 16); ctx.fill();
        G.rr(ctx, 30, 350, 40, 80, 14); ctx.fill(); G.rr(ctx, 310, 350, 40, 80, 14); ctx.fill();
        if (stand) {
          P(ctx, 330, 440 - jump, 1.25, G.playerLook({ mood: s.li >= 4 ? 'joy' : 'shock', t: s.t, armL: s.li >= 4 ? 2.8 : 0.5, armR: 2.7 }));
          G.drawEmoji(ctx, '🎟️', 360, 300 - jump, 36, { rot: Math.sin(s.t * 8) * 0.2 });
        }
        if (s.li >= 4) {
          G.outlinedText(ctx, 'JACKPOT!', 400, 130 + Math.sin(s.t * 6) * 6, 64, '#fde047', '#7c2d12');
          for (let i = 0; i < 6; i++) G.drawEmoji(ctx, '💵', 100 + i * 120, ((s.lt * 160 + i * 97) % 520) - 40, 34, { rot: s.lt * 2 + i });
        }
      },
    },
    { // yacht
      lines: [
        { who: 'player', text: 'Private yacht. Sunshine. Zero emails. THIS is the life!' },
        { who: 'narrator', text: 'Three days into the dream vacation...' },
        { who: 'narrator', text: '...the sky suddenly turned dark.' },
      ],
      draw(ctx, s) {
        const dark = s.li === 2 ? G.clamp(s.lt / 2, 0, 1) : 0;
        ctx.fillStyle = grad(ctx, -200, 380, ['#f97316', '#fbbf24', '#fde68a']); ctx.fillRect(-2000, -2000, 4800, 4600);
        ctx.fillStyle = '#fff7ad'; ctx.beginPath(); ctx.arc(620, 300 + dark * 80, 60, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)';
        [[120, 120], [330, 80], [700, 140]].forEach(([x, y], i) => { const cx = x + Math.sin(s.t * 0.3 + i) * 20; ctx.beginPath(); ctx.ellipse(cx, y, 60, 18, 0, 0, 7); ctx.ellipse(cx + 30, y - 10, 40, 18, 0, 0, 7); ctx.fill(); });
        // Water is drawn behind the yacht and passenger, never across their body.
        waves(ctx,s.t,360,'#0ea5e9',5,.8);waves(ctx,s.t+1,430,'#0284c7',6,1.05);
        const by=380+Math.sin(s.t*1.6)*5,br=Math.sin(s.t*1.2)*.025;
        // Keep the full yacht, mast and sail inside the responsive story frame.
        yacht(ctx,400,by,br,1.12);
        ctx.save();ctx.translate(400,by-42);ctx.rotate(br);
        P(ctx,-10,-50,1.08,G.playerLook({mood:'cool',glasses:true,t:s.t,armL:2.9,armR:2.9,seed:3.4}));
        G.drawEmoji(ctx,'🍹',30,-70,26);ctx.restore();
        ctx.save();ctx.globalAlpha=.2;ctx.strokeStyle='#e0fbff';ctx.lineWidth=2;
        for(let q=0;q<3;q++){const x=335+q*58+Math.sin(s.t+q)*5;ctx.beginPath();ctx.ellipse(x,458+q*3,24+q*7,3,0,0,Math.PI*2);ctx.stroke();}
        ctx.restore();
        if (dark > 0) { ctx.fillStyle = `rgba(15,23,42,${dark * 0.7})`; ctx.fillRect(-2000, -2000, 4800, 4600); }
      },
    },
    { // storm
      lines: [
        { who: 'narrator', text: 'A monster storm came out of nowhere!', fx: 'thunder' },
        { who: 'player', text: 'Whoa... whoa... WHOAAAAA!', fx: 'thunder' },
        { who: 'narrator', text: 'CRAAASH!!!', fx: 'crash' },
        { who: 'narrator', text: '...' },
      ],
      draw(ctx, s) {
        ctx.fillStyle = grad(ctx, -200, 400, ['#020617', '#1e293b']); ctx.fillRect(-2000, -2000, 4800, 4600);
        const flash = (s.t % 2.7) < 0.12;
        if (flash) {
          ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-2000, -2000, 4800, 4600);
          ctx.strokeStyle = '#fef9c3'; ctx.lineWidth = 4; ctx.beginPath();
          let x = 200 + ((s.t * 97) % 400), y = -50; ctx.moveTo(x, y);
          while (y < 300) { x += G.rand(-30, 30); y += 40; ctx.lineTo(x, y); }
          ctx.stroke();
        }
        // rock
        ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.moveTo(560, 470); ctx.lineTo(620, 330); ctx.lineTo(680, 360); ctx.lineTo(760, 470); ctx.fill();
        waves(ctx, s.t * 1.8, 360, '#1e3a8a', 26, 1.5, 70);
        const crashed = s.flags.crashT != null;
        const k = crashed ? G.clamp((s.t - s.flags.crashT) / 0.4, 0, 1) : 0;
        const bx = 330 + k * 160, by = 390 + Math.sin(s.t * 3) * 22 - k * 30;
        const br = crashed ? 0.5 * k : Math.sin(s.t * 2.4) * 0.25;
        ctx.save(); ctx.translate(bx, by); ctx.rotate(br);
        // Already translated to the yacht's animated position above.
        yacht(ctx, 0, 0, br, 1, crashed);
        if (!crashed || k < 0.8) P(ctx, -10, -52, 1, G.playerLook({ mood: 'shock', t: s.t, armL: 2.6 + Math.sin(s.t * 12) * 0.4, armR: 2.6 - Math.sin(s.t * 12) * 0.4 }));
        ctx.restore();
        waves(ctx, s.t * 2.2 + 1, 420, '#1d4ed8', 30, 1.9, 80);
        rain(ctx, s.t, 200, 1.5);
        if (s.li === 3) { ctx.fillStyle = `rgba(0,0,0,${G.clamp(s.lt / 1.2, 0, 0.95)})`; ctx.fillRect(-2000, -2000, 4800, 4600); }
      },
    },
    { // island beach
      lines: [
        { who: 'narrator', text: 'Hours later...' },
        { who: 'player', text: 'Ugh... my head... Where... where am I?' },
        { who: 'chief', text: 'Welcome, stranger! The sea has brought you to Isla Suerte — the Island of Luck!' },
        { who: 'lola', text: 'Oh, you poor thing! You must be starving. Sadly, our harvests have been terrible since the storm...' },
        { who: 'chief', text: 'Our farm is overgrown, Lola\'s café is closed, and the lagoon fish are gone. We are struggling.' },
        { who: 'kiko', text: 'Can you help us? Pleeease?' },
        { who: 'player', text: 'Fired, rich, and shipwrecked... all in one week. My yacht and my millions are at the bottom of the sea.' },
        { who: 'player', text: 'But you know what? Let\'s build something REAL. Count me in!' },
        { who: 'narrator', text: '🌴 Your new life on Isla Suerte begins! 🌴', fx: 'confetti' },
      ],
      draw(ctx, s) {
        ctx.fillStyle = grad(ctx, -200, 300, ['#38bdf8', '#bae6fd']); ctx.fillRect(-2000, -2000, 4800, 4600);
        ctx.fillStyle = '#fff59d'; ctx.beginPath(); ctx.arc(150, 80, 45, 0, 7); ctx.fill();
        ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.ellipse(650, 300, 260, 90, 0, Math.PI, 0); ctx.fill();
        waves(ctx, s.t, 300, '#0ea5e9', 4, 0.8);
        ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.moveTo(-2000, 2000); ctx.lineTo(-2000, 370);
        for (let x = -2000; x <= 2800; x += 40) ctx.lineTo(x, 360 + Math.sin(x / 90) * 6);
        ctx.lineTo(2800, 2000); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath();
        for (let x = -800; x <= 1600; x += 30) ctx.lineTo(x, 352 + Math.sin(x / 50 + s.t * 2) * 4);
        ctx.lineTo(1600, 345); ctx.lineTo(-800, 345); ctx.fill();
        // huts
        [[560, 300], [690, 290]].forEach(([x, y]) => {
          ctx.fillStyle = '#a16207'; ctx.fillRect(x - 30, y - 35, 60, 35);
          ctx.fillStyle = '#ca8a04'; ctx.beginPath(); ctx.moveTo(x - 45, y - 32); ctx.lineTo(x, y - 75); ctx.lineTo(x + 45, y - 32); ctx.fill();
        });
        palm(ctx, 90, 400, 1.1, s.t, 0.25);
        palm(ctx, 760, 390, 0.9, s.t, -0.2);
        // wreckage
        ctx.fillStyle = '#92400e'; ctx.save(); ctx.translate(180, 440); ctx.rotate(-0.2); ctx.fillRect(-50, -6, 100, 12); ctx.restore();
        ctx.save(); ctx.translate(250, 470); ctx.rotate(0.4); ctx.fillRect(-35, -5, 70, 10); ctx.restore();
        G.drawEmoji(ctx, '🦀', 120 + Math.sin(s.t) * 30, 480, 28);
        if (s.li === 0) P(ctx, 330, 450, 1.15, G.playerLook({ rot: -Math.PI / 2, mood: 'sleep', noShadow: true, t: s.t }));
        else P(ctx, 330, 460, 1.2, G.playerLook({ mood: s.li === 1 ? 'shock' : s.li === 6 ? 'sad' : s.li >= 7 ? 'joy' : 'happy', t: s.t, armL: s.li >= 7 ? 2.8 : s.li === 1 ? 2.4 : null, armR: s.li >= 7 ? 2.8 : null }));
        if (s.li === 0) G.outlinedText(ctx, 'z z z', 360, 380 - (s.t * 10) % 20, 22, '#fff', '#64748b');
        const V = G.DATA.villagers;
        const arrive = (start, tx) => (s.li >= start ? Math.max(tx, 900 - (s.t - (s.flags['a' + start] = s.flags['a' + start] ?? s.t)) * 260) : null);
        const cx = arrive(2, 500), lx = arrive(3, 600), kx = arrive(5, 690);
        if (cx != null) P(ctx, cx, 465, 1.2, { gender: 'male', skin: V.chief.skin, shirt: V.chief.shirt, hair: V.chief.hair, feather: true, look: -1, walk: cx > 500 ? s.t * 2 : 0, t: s.t, mood: 'happy', armR: s.li === 2 ? 2.4 : null });
        if (lx != null) P(ctx, lx, 470, 1.1, { gender: 'female', skin: V.lola.skin, shirt: V.lola.shirt, hair: V.lola.hair, apron: true, look: -1, walk: lx > 600 ? s.t * 2 : 0, t: s.t, mood: 'happy' });
        if (kx != null) P(ctx, kx, 480 - (s.li === 5 ? Math.abs(Math.sin(s.t * 8)) * 25 : 0), 0.85, { gender: 'male', skin: V.kiko.skin, shirt: V.kiko.shirt, hair: V.kiko.hair, look: -1, walk: kx > 690 ? s.t * 2.5 : 0, t: s.t, mood: 'joy', armL: s.li === 5 ? 2.8 : null, armR: s.li === 5 ? 2.8 : null });
      },
    },
  ];

  // ---------- EPILOGUE (after finishing "The Yacht" quest) ----------
  Story.epilogue = () => [
    {
      lines: [
        { who: 'tomas', text: 'She\'s fixed! Your yacht is ready to sail you back home, {name}.' },
        { who: 'player', text: 'Home... the city... the office...' },
        { who: 'player', text: 'You know what? I think I\'m already home.' },
        { who: 'chief', text: 'Then Isla Suerte has found its hero! Let\'s celebrate!', fx: 'confetti' },
        { who: 'narrator', text: 'THE END... of the beginning! Keep farming, cooking and fish-keeping — the villagers will always have new requests.' },
      ],
      draw(ctx, s) {
        ctx.fillStyle = grad(ctx, -200, 330, ['#7c3aed', '#f472b6', '#fdba74']); ctx.fillRect(-2000, -2000, 4800, 4600);
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(420, 320, 70, 0, 7); ctx.fill();
        waves(ctx, s.t, 310, '#7c3aed', 4, 0.8);
        yacht(ctx, 640, 330 + Math.sin(s.t * 1.5) * 4, Math.sin(s.t) * 0.02, 0.6);
        ctx.fillStyle = '#fcd34d'; ctx.fillRect(-2000, 380, 4800, 2000);
        palm(ctx, 90, 420, 1, s.t, 0.25);
        const V = G.DATA.villagers;
        const j = s.li >= 3 ? Math.abs(Math.sin(s.t * 7)) * 20 : 0;
        P(ctx, 300, 470 - j, 1.2, G.playerLook({ mood: s.li >= 2 ? 'joy' : 'sad', t: s.t, armL: s.li >= 3 ? 2.8 : null, armR: s.li >= 3 ? 2.8 : null }));
        P(ctx, 420, 470 - j, 1.15, { gender: 'male', skin: V.tomas.skin, shirt: V.tomas.shirt, hair: V.tomas.hair, hat: true, look: -1, t: s.t, mood: 'happy' });
        P(ctx, 510, 470 - j, 1.15, { gender: 'male', skin: V.chief.skin, shirt: V.chief.shirt, hair: V.chief.hair, feather: true, look: -1, t: s.t, mood: 'joy' });
        P(ctx, 200, 470 - j, 1.1, { gender: 'female', skin: V.lola.skin, shirt: V.lola.shirt, hair: V.lola.hair, apron: true, t: s.t, mood: 'joy' });
        P(ctx, 590, 480 - j, 0.85, { gender: 'male', skin: V.kiko.skin, shirt: V.kiko.shirt, hair: V.kiko.hair, look: -1, t: s.t, mood: 'joy' });
      },
    },
  ];
})();
