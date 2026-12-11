/* Lucky Castaway - extra-cute chibi character renderer */
(function () {
  const G = window.G;
  G.SKINS = ['#ffdbac', '#f1c27d', '#c68642', '#8d5524'];
  G.HAIRS = ['#2b1d14', '#6b3e1e', '#d4a54a', '#b4441f'];
  G.SHIRTS = ['#3b82f6', '#ec4899', '#22c55e', '#f59e0b', '#8b5cf6', '#ef4444', '#14b8a6', '#f97316'];

  // Big head, tiny body, rounded shapes and expressive faces give everyone a proper chibi silhouette.
  G.drawPerson = function (ctx, x, y, s, o = {}) {
    const g = o.gender || 'male', skin = o.skin || G.SKINS[1];
    const hair = o.hair || G.HAIRS[0], shirt = o.shirt || (g === 'male' ? '#3b82f6' : '#ec4899');
    const pants = o.pants || '#334155';
    const t = o.t || 0, phase = (o.seed || 0) + t;
    const step = Math.sin((o.walk || 0) * Math.PI * 2);
    const moving = !!o.walk;
    const bob = moving ? Math.abs(step) * -2.4 : Math.sin(phase * 2.6) * 1.1;
    const breathe = Math.sin(phase * 1.8) * 0.7;
    const wave = Math.sin(phase * 2.2) * 0.10;

    ctx.save();
    ctx.translate(x, y + bob + breathe);
    ctx.scale(s * (o.look || 1), s);
    if (o.rot) ctx.rotate(o.rot);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    if (!o.noShadow && !o.rot) {
      ctx.fillStyle = 'rgba(31,41,55,.20)';
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Little legs and oversized shoes.
    if (!o.sit) {
      ctx.strokeStyle = pants; ctx.lineWidth = 7.5;
      line(ctx, -5, -22, -5 + step * 4.5, -5);
      line(ctx, 5, -22, 5 - step * 4.5, -5);
      ctx.fillStyle = '#263449';
      ctx.beginPath(); ctx.ellipse(-7 + step * 4.5, -3.5, 7, 4, -.12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(7 - step * 4.5, -3.5, 7, 4, .12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.42)';
      ctx.beginPath(); ctx.ellipse(-8 + step * 4.5, -4.8, 2.4, 1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(6 - step * 4.5, -4.8, 2.4, 1, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = pants;
      G.rr(ctx, -15, -13, 30, 11, 5); ctx.fill();
      ctx.fillStyle = '#263449'; G.rr(ctx, -17, -5, 13, 6, 3); ctx.fill(); G.rr(ctx, 4, -5, 13, 6, 3); ctx.fill();
    }

    // Tiny rounded body with a soft highlight.
    ctx.fillStyle = shirt;
    G.rr(ctx, -13, -51, 26, 31, 10); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.20)';
    G.rr(ctx, -9, -48, 7, 23, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.48)';
    ctx.beginPath(); ctx.moveTo(-6,-49); ctx.lineTo(0,-44); ctx.lineTo(6,-49); ctx.lineTo(3,-51); ctx.lineTo(0,-47); ctx.lineTo(-3,-51); ctx.closePath(); ctx.fill();
    if (o.apron) {
      ctx.fillStyle = '#fff7ed'; G.rr(ctx, -9, -43, 18, 22, 4); ctx.fill();
      ctx.fillStyle = '#f3c17a'; G.rr(ctx, -5, -31, 10, 6, 2); ctx.fill();
      ctx.strokeStyle = '#e8b879'; ctx.lineWidth = 1.4; line(ctx,-8,-42,-8,-20); line(ctx,8,-42,8,-20);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.38)'; G.rr(ctx, 3, -34, 6, 6, 2); ctx.fill();
    }
    if (o.tie) { ctx.fillStyle='#b91c1c'; ctx.beginPath(); ctx.moveTo(0,-48); ctx.lineTo(4,-43); ctx.lineTo(0,-30); ctx.lineTo(-4,-43); ctx.closePath(); ctx.fill(); }

    // Arms swing while walking and make a tiny idle wave.
    const idleWave = o.wave ? Math.sin(phase * 4) * .65 : 0;
    const aL = o.armL != null ? o.armL : (moving ? .18 + step * .42 : .12 + wave + idleWave);
    const aR = o.armR != null ? o.armR : (moving ? .18 - step * .42 : .12 - wave);
    arm(ctx, -11, -44, -1, aL, shirt, skin);
    arm(ctx, 11, -44, 1, aR, shirt, skin);

    if (o.box) {
      ctx.fillStyle='#c08b4f'; G.rr(ctx,-14,-42,28,19,3); ctx.fill();
      ctx.strokeStyle='#8a5a2b'; ctx.lineWidth=1.3; ctx.strokeRect(-14,-42,28,19);
      G.drawEmoji(ctx,'🪴',6,-46,11);
    }

    // Head: roughly half the character height, with soft cheek volume.
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(0, -72, 23, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    ctx.beginPath(); ctx.ellipse(-8, -82, 8, 7, -.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(-21, -72, 4.5, 0, Math.PI*2); ctx.arc(21, -72, 4.5, 0, Math.PI*2); ctx.fill();

    // Back hair frames the face and moves a little in the breeze.
    if (g === 'female' && !o.bald) {
      ctx.fillStyle = hair;
      G.rr(ctx,-22,-91,12,37,7); ctx.fill(); G.rr(ctx,10,-91,12,37,7); ctx.fill();
    }
    if (!o.bald) {
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(0,-78,23,Math.PI*1.02,Math.PI*1.98); ctx.fill();
      if (g === 'female') {
        ctx.beginPath(); ctx.ellipse(-10,-91,13,8,-.35,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(7,-94,13,8,.25,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(18,-82,7,13,.18,0,Math.PI*2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.ellipse(-3,-94,15,8,-.12,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(12,-88,9,7,.4,0,Math.PI*2); ctx.fill();
      }
      // Tiny hair shine.
      ctx.strokeStyle='rgba(255,255,255,.22)'; ctx.lineWidth=2;
      line(ctx,-13,-91,-7,-96);
    } else {
      ctx.fillStyle=hair; G.rr(ctx,-23,-78,5,13,3); ctx.fill(); G.rr(ctx,18,-78,5,13,3); ctx.fill();
    }

    if (o.hat) {
      ctx.fillStyle='#e7c07a'; ctx.beginPath(); ctx.ellipse(0,-94,25,6,0,0,Math.PI*2); ctx.fill();
      G.rr(ctx,-14,-108,28,17,8); ctx.fill();
      ctx.fillStyle='#f8dda5'; G.rr(ctx,-9,-105,18,4,2); ctx.fill();
    }
    if (o.chefHat) {
      ctx.fillStyle='#fff'; G.rr(ctx,-13,-103,26,12,4); ctx.fill();
      ctx.beginPath(); ctx.arc(-8,-105,8,0,Math.PI*2); ctx.arc(8,-105,8,0,Math.PI*2); ctx.arc(0,-111,9,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='rgba(0,0,0,.08)'; ctx.lineWidth=1; line(ctx,-10,-98,10,-98);
    }
    if (o.feather) {
      ctx.fillStyle='#ef4444'; G.rr(ctx,-21,-91,42,5,2); ctx.fill();
      ctx.fillStyle='#facc15'; ctx.beginPath(); ctx.ellipse(10,-105,4,12,.35,0,Math.PI*2); ctx.fill();
    }

    face(ctx, o.mood || 'happy', t);
    if (o.bow) {
      ctx.fillStyle=o.bow; ctx.beginPath(); ctx.moveTo(-17,-91); ctx.lineTo(-29,-99); ctx.lineTo(-27,-85); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-17,-91); ctx.lineTo(-5,-99); ctx.lineTo(-7,-85); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#fff1f2'; ctx.beginPath(); ctx.arc(-17,-91,2.5,0,Math.PI*2); ctx.fill();
    }
    if (o.bandana) {
      ctx.fillStyle=o.bandana; G.rr(ctx,-22,-91,44,6,2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(16,-88); ctx.lineTo(25,-81); ctx.lineTo(16,-80); ctx.closePath(); ctx.fill();
    }
    if (o.glasses) {
      ctx.strokeStyle='#334155'; ctx.lineWidth=1.8;
      G.rr(ctx,-16,-81,12,9,4); ctx.stroke(); G.rr(ctx,4,-81,12,9,4); ctx.stroke();
      line(ctx,-4,-77,4,-77);
    }
    ctx.restore();
  };

  function line(ctx,x1,y1,x2,y2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  function arm(ctx,sx,sy,side,a,shirt,skin){
    const L=19, ex=sx+side*Math.sin(a)*L, ey=sy+Math.cos(a)*L;
    ctx.strokeStyle=shirt;ctx.lineWidth=7.5;line(ctx,sx,sy,ex,ey);
    ctx.fillStyle=skin;ctx.beginPath();ctx.arc(ex,ey,4.2,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.arc(ex-1,ey-1,1.5,0,Math.PI*2);ctx.fill();
  }
  function face(ctx,mood,t){
    ctx.lineCap='round';ctx.strokeStyle='#3b2630';ctx.fillStyle='#3b2630';ctx.lineWidth=2.2;
    const blink=Math.sin((t||0)*1.35)>0.992;
    // Big glossy eyes, with happy crescent eyes for joy.
    if(mood==='sleep'||blink){
      line(ctx,-10,-73,-4,-73);line(ctx,4,-73,10,-73);
    } else if(mood==='joy'){
      ctx.beginPath();ctx.arc(-7,-73,4,Math.PI,0);ctx.stroke();
      ctx.beginPath();ctx.arc(7,-73,4,Math.PI,0);ctx.stroke();
    } else {
      const wide=mood==='shock';
      ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-7,-75,wide?5:4.2,wide?6.2:5.5,0,0,Math.PI*2);ctx.ellipse(7,-75,wide?5:4.2,wide?6.2:5.5,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#382536';ctx.beginPath();ctx.ellipse(-6.5,-74,2.6,3.8,0,0,Math.PI*2);ctx.ellipse(7.5,-74,2.6,3.8,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-7.5,-76,1.5,0,Math.PI*2);ctx.arc(6.5,-76,1.5,0,Math.PI*2);ctx.fill();
    }
    if(mood==='angry'){ctx.lineWidth=2.5;line(ctx,-12,-84,-4,-81);line(ctx,12,-84,4,-81);}
    else if(mood==='sad'){line(ctx,-11,-82,-5,-84);line(ctx,11,-82,5,-84);}
    // rosy cheeks and little freckles.
    ctx.fillStyle='rgba(244,114,182,.38)';ctx.beginPath();ctx.ellipse(-14,-66,5,2.8,0,0,Math.PI*2);ctx.ellipse(14,-66,5,2.8,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(190,90,95,.45)';ctx.beginPath();ctx.arc(-16,-66,1,0,7);ctx.arc(-12,-65,1,0,7);ctx.arc(12,-65,1,0,7);ctx.arc(16,-66,1,0,7);ctx.fill();
    ctx.strokeStyle='#9b4b55';ctx.fillStyle='#9b4b55';ctx.lineWidth=2;
    if(mood==='happy'||mood==='cool'){ctx.beginPath();ctx.arc(0,-65,5,.12*Math.PI,.88*Math.PI);ctx.stroke();}
    else if(mood==='joy'){ctx.beginPath();ctx.arc(0,-65,6,0,Math.PI);ctx.fill();}
    else if(mood==='sad'){ctx.beginPath();ctx.arc(0,-59,4.5,1.15*Math.PI,1.85*Math.PI);ctx.stroke();}
    else if(mood==='angry'){G.rr(ctx,-4,-66,8,4,2);ctx.fill();}
    else if(mood==='shock'){ctx.beginPath();ctx.ellipse(0,-61,3.5,4.5,0,0,Math.PI*2);ctx.fill();}
    else if(mood==='sleep'){line(ctx,-3,-63,3,-63);}
  }
  G.playerLook=(extra={})=>{
    const p=(G.state&&G.state.player)||G.draftPlayer||{gender:'male'};
    return Object.assign({gender:p.gender,skin:p.skin,hair:p.hair,shirt:p.gender==='female'?'#ec4899':'#3b82f6'},extra);
  };
})();