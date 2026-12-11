/* Lucky Castaway - handcrafted character art with distinct silhouettes and signature details */
(function () {
  const G=window.G;
  G.SKINS=['#ffdbac','#f1c27d','#c68642','#8d5524'];
  G.HAIRS=['#2b1d14','#6b3e1e','#d4a54a','#b4441f'];
  G.drawPerson=function(ctx,x,y,s,o={}){
    const skin=o.skin||'#c68642',hair=o.hair||'#2b1d14',shirt=o.shirt||'#3b82f6',pants=o.pants||'#40516a';
    const t=o.t||0,phase=t+(o.seed||0),walk=o.walk||0,step=Math.sin(walk*Math.PI*2);
    const bob=walk>0?-Math.abs(step)*2.7:Math.sin(phase*2.1)*1.2;
    const kind=o.build||'classic',head=o.chibiScale||(kind==='kid'?1.34:kind==='elder'?1.23:1.27);
    const sway=Math.sin(phase*1.55),breath=1+Math.sin(phase*1.8)*.014;
    ctx.save();ctx.translate(x,y+bob);ctx.scale(s*(o.look||1),s);if(o.rot)ctx.rotate(o.rot);
    ctx.lineCap='round';ctx.lineJoin='round';
    const line=(a,b,c,d)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();};
    const fillRound=(x,y,w,h,r,color)=>{ctx.fillStyle=color;G.rr(ctx,x,y,w,h,r);ctx.fill();};
    // Footwear, leg stance and body proportions are intentionally different per villager.
    const legGap=kind==='broad'?8:kind==='slim'?6:kind==='kid'?5:7;
    if(!o.sit){
      const stride=step*(kind==='kid'?3.2:4.1);
      ctx.strokeStyle=o.socks||'#f4e8d2';ctx.lineWidth=kind==='kid'?5:6;
      line(-legGap,-19,-legGap+stride,-7);line(legGap,-19,legGap-stride,-7);
      fillRound(-legGap-5+stride,-9,11,5,2,o.shoes||'#3c3544');
      fillRound(legGap-5-stride,-9,11,5,2,o.shoes||'#3c3544');
      ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(-legGap-2+stride,-8,3,1.2);
    }else{
      fillRound(-14,-16,28,10,4,pants);fillRound(-16,-6,12,6,3,o.shoes||'#3c3544');fillRound(4,-6,12,6,3,o.shoes||'#3c3544');
    }
    // Torso silhouette: broad, petite, tapered or rounded, never one shared capsule.
    ctx.save();ctx.translate(0,-40);ctx.scale(kind==='broad'?1.17:kind==='slim'?.86:kind==='kid'?.9:kind==='elder'?1.05:1,1);
    ctx.scale(1,breath);
    const bodyGrad=ctx.createLinearGradient(-15,-17,15,14);bodyGrad.addColorStop(0,o.trim||shirt);bodyGrad.addColorStop(.55,shirt);bodyGrad.addColorStop(1,o.shadow||'#334155');
    ctx.fillStyle=bodyGrad;ctx.beginPath();
    if(kind==='broad'){ctx.moveTo(-9,-16);ctx.quadraticCurveTo(-18,-16,-17,-7);ctx.lineTo(-13,12);ctx.quadraticCurveTo(0,18,13,12);ctx.lineTo(17,-7);ctx.quadraticCurveTo(17,-16,9,-16);}
    else if(kind==='slim'){ctx.moveTo(-7,-16);ctx.quadraticCurveTo(-13,-15,-12,-6);ctx.lineTo(-9,13);ctx.quadraticCurveTo(0,16,9,13);ctx.lineTo(12,-6);ctx.quadraticCurveTo(13,-15,7,-16);}
    else if(kind==='kid'){ctx.moveTo(-8,-15);ctx.quadraticCurveTo(-13,-15,-14,-7);ctx.lineTo(-11,13);ctx.quadraticCurveTo(0,16,11,13);ctx.lineTo(14,-7);ctx.quadraticCurveTo(13,-15,8,-15);}
    else{ctx.moveTo(-8,-16);ctx.quadraticCurveTo(-15,-15,-14,-6);ctx.lineTo(-11,12);ctx.quadraticCurveTo(0,16,11,12);ctx.lineTo(14,-6);ctx.quadraticCurveTo(15,-15,8,-16);}
    ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(42,35,40,.3)';ctx.lineWidth=1;ctx.stroke();
    // Individual garment construction.
    if(o.outfit==='overalls'){
      fillRound(-10, -7,20,20,4,o.outfitColor||'#2774c7');
      ctx.strokeStyle=o.outfitColor||'#2774c7';ctx.lineWidth=4;line(-8,-14,-7,-5);line(8,-14,7,-5);
      ctx.fillStyle='#f7c94b';ctx.fillRect(-8,-6,3,3);ctx.fillRect(5,-6,3,3);
      ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1;line(-6,2,6,2);
    }else if(o.outfit==='dress'||o.outfit==='kimono'){
      ctx.fillStyle=o.outfitColor||'#db2777';ctx.beginPath();ctx.moveTo(-9,-7);ctx.lineTo(9,-7);ctx.lineTo(16,17);ctx.quadraticCurveTo(0,21,-16,17);ctx.closePath();ctx.fill();
      if(o.outfit==='kimono'){ctx.fillStyle=o.trim||'#fff0d2';ctx.beginPath();ctx.moveTo(-5,-15);ctx.lineTo(0,-3);ctx.lineTo(5,-15);ctx.lineTo(2,-17);ctx.lineTo(0,-8);ctx.lineTo(-2,-17);ctx.fill();}
      ctx.strokeStyle='rgba(255,255,255,.72)';ctx.lineWidth=1.5;line(-10,1,10,1);
      if(o.pattern==='flowers'){for(const px of [-8,0,8]){ctx.fillStyle=o.trim||'#ffe7a8';ctx.beginPath();ctx.arc(px,10,2,0,Math.PI*2);ctx.fill();}}
    }else if(o.outfit==='jacket'){
      ctx.fillStyle=o.outfitColor||'#7c3aed';ctx.beginPath();ctx.moveTo(-10,-15);ctx.lineTo(0,-8);ctx.lineTo(10,-15);ctx.lineTo(13,15);ctx.lineTo(-13,15);ctx.closePath();ctx.fill();
      ctx.strokeStyle=o.trim||'#f8dfad';ctx.lineWidth=2;line(0,-8,0,14);line(-9,-9,-5,-3);line(9,-9,5,-3);
      if(o.badge){ctx.fillStyle=o.badge;ctx.beginPath();ctx.arc(6,3,2.2,0,Math.PI*2);ctx.fill();}
    }else if(o.outfit==='vest'){
      ctx.fillStyle=o.outfitColor||'#a16207';ctx.beginPath();ctx.moveTo(-10,-15);ctx.lineTo(0,-8);ctx.lineTo(10,-15);ctx.lineTo(12,14);ctx.lineTo(-12,14);ctx.closePath();ctx.fill();
      ctx.fillStyle=o.trim||'#fef3c7';ctx.beginPath();ctx.moveTo(-4,-13);ctx.lineTo(0,-7);ctx.lineTo(4,-13);ctx.lineTo(2,4);ctx.lineTo(-2,4);ctx.fill();
    }else if(o.outfit==='stripe'||o.outfit==='sailor'){
      ctx.strokeStyle=o.trim||'#fef3c7';ctx.lineWidth=2;
      for(let yy=-5;yy<=10;yy+=6)line(-11,yy,11,yy);
      if(o.outfit==='sailor'){ctx.fillStyle=o.trim||'#fff';ctx.beginPath();ctx.moveTo(-7,-15);ctx.lineTo(0,-7);ctx.lineTo(7,-15);ctx.lineTo(3,-17);ctx.lineTo(0,-11);ctx.lineTo(-3,-17);ctx.fill();}
    }else{
      ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.2;line(0,-8,0,12);
      if(o.pattern==='pockets'){fillRound(-10,1,6,6,1,'rgba(255,255,255,.25)');fillRound(4,1,6,6,1,'rgba(255,255,255,.25)');}
    }
    // Apron, sash, collar and jewelry sit on top of the clothing.
    if(o.apron){fillRound(-9,-5,18,21,3,'#fff5df');ctx.strokeStyle='#d9b77d';ctx.lineWidth=1;ctx.strokeRect(-8,-4,16,19);fillRound(-4,8,8,5,1,'#e8b86f');}
    if(o.sash){ctx.strokeStyle=o.sash;ctx.lineWidth=4;line(-11,-13,10,9);}
    if(o.necklace){ctx.strokeStyle=o.necklace;ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(0,-14,7,.1*Math.PI,.9*Math.PI);ctx.stroke();ctx.fillStyle=o.necklace;ctx.beginPath();ctx.arc(0,-7,2.1,0,Math.PI*2);ctx.fill();}
    if(o.tie){ctx.fillStyle=o.tie;ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(3,-10);ctx.lineTo(0,1);ctx.lineTo(-3,-10);ctx.closePath();ctx.fill();}
    ctx.restore();
    // Arms animate differently for walking, waving, fishing and idle gestures.
    const armSwing=walk>0?step*.9:sway*.16;
    const pose=o.pose||'relaxed';
    const arm=(side)=>{const shoulder=side*10,angle=(side===-1?(o.armL??armSwing):(o.armR??-armSwing));
      let elbowX=shoulder+side*Math.sin(angle)*9,elbowY=-45+Math.cos(angle)*8;
      if(pose==='hip'&&side===1){elbowX=side*18;elbowY=-35;}
      if(pose==='wave'&&side===1){elbowX=side*15;elbowY=-59+Math.sin(t*5)*2;}
      if(pose==='hold'&&side===1){elbowX=side*14;elbowY=-37;}
      ctx.strokeStyle=shirt;ctx.lineWidth=kind==='kid'?7:8;line(shoulder,-49,elbowX,elbowY);
      ctx.strokeStyle=skin;ctx.lineWidth=5;line(elbowX,elbowY,elbowX+side*4,elbowY+7);
      ctx.fillStyle=skin;ctx.beginPath();ctx.arc(elbowX+side*4,elbowY+7,3,0,Math.PI*2);ctx.fill();
    };
    arm(-1);arm(1);
    // Head is intentionally oversized and individually shaped.
    ctx.save();ctx.translate(0,-79);ctx.scale(head,head);ctx.translate(0,79);
    const shape=o.faceShape||'soft';
    const hw=o.headWidth||1, hh=o.headHeight||1;
    ctx.save();ctx.translate(0,-81);ctx.scale(hw,hh);ctx.translate(0,81);
    ctx.fillStyle=skin;ctx.beginPath();
    if(shape==='broad'){
      ctx.moveTo(-18,-99);ctx.bezierCurveTo(-27,-100,-25,-83,-22,-73);ctx.bezierCurveTo(-20,-62,-12,-56,0,-56);ctx.bezierCurveTo(12,-56,20,-62,22,-73);ctx.bezierCurveTo(25,-83,27,-100,18,-99);ctx.bezierCurveTo(9,-107,-9,-107,-18,-99);
    }else if(shape==='oval'){
      ctx.moveTo(-17,-99);ctx.bezierCurveTo(-23,-91,-21,-72,-15,-63);ctx.bezierCurveTo(-8,-53,8,-53,15,-63);ctx.bezierCurveTo(21,-72,23,-91,17,-99);ctx.bezierCurveTo(8,-107,-8,-107,-17,-99);
    }else if(shape==='square'){
      ctx.moveTo(-17,-101);ctx.bezierCurveTo(-25,-101,-25,-91,-23,-81);ctx.lineTo(-20,-69);ctx.quadraticCurveTo(-17,-57,0,-57);ctx.quadraticCurveTo(17,-57,20,-69);ctx.lineTo(23,-81);ctx.bezierCurveTo(25,-91,25,-101,17,-101);ctx.quadraticCurveTo(0,-107,-17,-101);
    }else if(shape==='heart'){
      ctx.moveTo(-19,-96);ctx.bezierCurveTo(-25,-105,-9,-109,0,-101);ctx.bezierCurveTo(9,-109,25,-105,19,-96);ctx.bezierCurveTo(23,-84,19,-68,10,-61);ctx.quadraticCurveTo(0,-54,-10,-61);ctx.bezierCurveTo(-19,-68,-23,-84,-19,-96);
    }else if(shape==='round'){
      ctx.moveTo(-19,-99);ctx.bezierCurveTo(-27,-93,-24,-72,-16,-63);ctx.bezierCurveTo(-8,-54,8,-54,16,-63);ctx.bezierCurveTo(24,-72,27,-93,19,-99);ctx.bezierCurveTo(9,-108,-9,-108,-19,-99);
    }else{
      ctx.moveTo(-19,-98);ctx.bezierCurveTo(-25,-92,-23,-73,-16,-64);ctx.bezierCurveTo(-8,-55,8,-55,16,-64);ctx.bezierCurveTo(23,-73,25,-92,19,-98);ctx.bezierCurveTo(9,-106,-9,-106,-19,-98);
    }
    ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(77,45,35,.48)';ctx.lineWidth=1.1;ctx.stroke();
    ctx.fillStyle=skin;ctx.beginPath();ctx.ellipse(-20,-79,4,5,0,0,Math.PI*2);ctx.ellipse(20,-79,4,5,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.16)';ctx.beginPath();ctx.ellipse(-8,-91,5,8,-.3,0,Math.PI*2);ctx.fill();
    ctx.restore();
    // Hair silhouette: afro, locs, braids, bun, bob, undercut, swept fringe.
    const hs=o.hairStyle||'swept';ctx.fillStyle=hair;
    if(hs==='afro'||hs==='coily'){
      for(let i=0;i<18;i++){const a=i/18*Math.PI*2;ctx.beginPath();ctx.arc(Math.cos(a)*14,-96+Math.sin(a)*8,6.2,0,Math.PI*2);ctx.fill();}
      ctx.beginPath();ctx.ellipse(0,-99,17,10,0,Math.PI,Math.PI*2);ctx.fill();
    }else{
      ctx.beginPath();ctx.moveTo(-19,-78);ctx.quadraticCurveTo(-26,-102,-9,-106);ctx.quadraticCurveTo(9,-113,19,-96);ctx.quadraticCurveTo(23,-86,18,-78);ctx.quadraticCurveTo(8,-92,0,-88);ctx.quadraticCurveTo(-9,-80,-19,-78);ctx.closePath();ctx.fill();
      if(hs==='braids'||hs==='locs'){
        for(const side of [-1,1]){ctx.strokeStyle=hair;ctx.lineWidth=hs==='locs'?4.5:3.2;for(let j=0;j<4;j++){ctx.beginPath();ctx.moveTo(side*(13+j*.5),-94+j*3);ctx.quadraticCurveTo(side*(22+j),-81+j*3,side*(17+j*.6),-61+j*2);ctx.stroke();}}
        if(hs==='braids'){ctx.fillStyle=o.braidTie||'#f4c95d';for(const side of [-1,1])for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(side*(17+j*.6),-73+j*5,1.7,0,Math.PI*2);ctx.fill();}ctx.fillStyle=hair;}
      }else if(hs==='bun'){
        ctx.beginPath();ctx.arc(12,-107,9,0,Math.PI*2);ctx.ellipse(-17,-83,5,13,-.1,0,Math.PI*2);ctx.fill();
        ctx.fillStyle=o.bow||'#d9a441';ctx.beginPath();ctx.arc(12,-107,3,0,Math.PI*2);ctx.fill();ctx.fillStyle=hair;
      }else if(hs==='bob'){
        ctx.beginPath();ctx.ellipse(0,-91,21,16,0,Math.PI,Math.PI*2);ctx.ellipse(-18,-80,5,13,0,0,Math.PI*2);ctx.ellipse(18,-80,5,13,0,0,Math.PI*2);ctx.fill();
      }else if(hs==='wavy'){
        for(let j=0;j<4;j++){ctx.beginPath();ctx.arc(-13+j*8,-101+(j%2)*3,7,0,Math.PI*2);ctx.fill();}
        ctx.beginPath();ctx.ellipse(-17,-83,5,14,0,0,Math.PI*2);ctx.ellipse(17,-83,5,14,0,0,Math.PI*2);ctx.fill();
      }else if(hs==='undercut'){
        ctx.fillRect(-19,-91,5,13);ctx.beginPath();ctx.ellipse(2,-105,15,6,-.2,Math.PI,Math.PI*2);ctx.fill();
      }else if(hs==='messy'){
        ctx.beginPath();ctx.moveTo(-18,-95);ctx.lineTo(-20,-108);ctx.lineTo(-8,-102);ctx.lineTo(-2,-112);ctx.lineTo(5,-103);ctx.lineTo(15,-109);ctx.lineTo(18,-91);ctx.fill();
      }else if(hs==='sidepart'){
        ctx.beginPath();ctx.ellipse(-6,-105,12,5,-.2,0,Math.PI*2);ctx.ellipse(10,-100,8,4,.2,0,Math.PI*2);ctx.fill();
      }else{
        ctx.beginPath();ctx.ellipse(-7,-103,10,5,-.2,0,Math.PI*2);ctx.ellipse(8,-101,9,5,.2,0,Math.PI*2);ctx.fill();
      }
    }
    if(o.hairAccessory){ctx.fillStyle=o.hairAccessory;ctx.beginPath();ctx.arc(-12,-99,3.5,0,Math.PI*2);ctx.arc(-7,-102,3,0,Math.PI*2);ctx.fill();}
    if(o.hat){ctx.fillStyle=o.hatColor||'#d7aa65';ctx.beginPath();ctx.ellipse(0,-101,23,5,0,0,Math.PI*2);ctx.fill();G.rr(ctx,-13,-114,26,14,5);ctx.fill();ctx.fillStyle=o.hatBand||'#f8e7bd';ctx.fillRect(-12,-105,24,3);}
    if(o.chefHat){fillRound(-12,-102,24,9,3,'#fff');ctx.beginPath();ctx.arc(-7,-102,7,0,Math.PI*2);ctx.arc(7,-102,7,0,Math.PI*2);ctx.arc(0,-108,8,0,Math.PI*2);ctx.fill();}
    if(o.glasses){ctx.strokeStyle=o.glassesColor||'#344054';ctx.lineWidth=1.7;G.rr(ctx,-14,-83,12,9,3);ctx.stroke();G.rr(ctx,2,-83,12,9,3);ctx.stroke();line(-2,-79,2,-79);}
    // Truly different eye construction for every character, including lids and iris proportions.
    const style=o.eyeStyle||'soft', eyeY=style==='sleepy'?-78:-79;
    const blink=Math.pow(Math.max(0,Math.sin(phase*1.73+(o.seed||0)*2.1)),34);
    const iris=o.eyeColor||'#493047', gaze=Math.sin(phase*.7+(o.seed||0))*.8;
    const drawEye=(cx,which)=>{
      const side=which;
      ctx.save();ctx.translate(cx,eyeY);ctx.scale(1,Math.max(.09,1-blink*.94));
      ctx.fillStyle='#fffaf1';ctx.beginPath();
      if(style==='round'){ctx.ellipse(0,0,5.6,7.1,0,0,Math.PI*2);}
      else if(style==='droopy'||style==='sleepy'){ctx.ellipse(0,1,5.8,4.6,side*.08,0,Math.PI*2);}
      else if(style==='narrow'){ctx.moveTo(-6,0);ctx.quadraticCurveTo(0,-4.6,6,0);ctx.quadraticCurveTo(0,3.8,-6,0);}
      else if(style==='cat'){ctx.moveTo(-6,0);ctx.quadraticCurveTo(-1,-6,5,0);ctx.quadraticCurveTo(0,5,-6,0);ctx.lineTo(-9,-2);ctx.closePath();}
      else if(style==='monolid'){ctx.ellipse(0,0,6.2,4.2,0,0,Math.PI*2);}
      else if(style==='sparkle'){ctx.ellipse(0,0,5.5,6.7,0,0,Math.PI*2);}
      else{ctx.moveTo(-6,0);ctx.quadraticCurveTo(0,-5.2,6,0);ctx.quadraticCurveTo(0,5.2,-6,0);}
      ctx.fill();
      const irisY=style==='droopy'||style==='sleepy'?1.5:0;
      ctx.fillStyle=iris;ctx.beginPath();ctx.ellipse(gaze*.55,irisY,style==='round'?3.4:style==='monolid'?3.5:2.9,style==='round'?4.4:3.4,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#171827';ctx.beginPath();ctx.arc(gaze*.55,irisY+.8,1.7,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-1.2,-2,1.45,0,Math.PI*2);ctx.arc(1.8,1,0.7,0,Math.PI*2);ctx.fill();
      if(style==='monolid'||style==='droopy'||style==='sleepy'){ctx.strokeStyle=hair;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-5,-1.5);ctx.quadraticCurveTo(0,-4,5,-1.5);ctx.stroke();}
      if(style==='cat'){ctx.strokeStyle=hair;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(4,-1);ctx.lineTo(8,-4);ctx.stroke();}
      ctx.restore();
    };
    if(style==='smile'){
      ctx.strokeStyle=hair;ctx.lineWidth=2.4;
      ctx.beginPath();ctx.moveTo(-13,-78);ctx.quadraticCurveTo(-7,-72,-1,-78);ctx.moveTo(1,-78);ctx.quadraticCurveTo(7,-72,13,-78);ctx.stroke();
    }else{drawEye(-7,-1);drawEye(7,1);}
    ctx.strokeStyle=o.browColor||hair;ctx.lineWidth=style==='droopy'?2.8:2.1;
    if(o.mood==='angry'){line(-13,-89,-5,-86);line(13,-89,5,-86);}
    else if(o.mood==='sad'||o.mood==='worried'){line(-13,-87,-5,-90);line(13,-90,5,-87);}
    else if(o.mood==='excited'||o.mood==='joy'){line(-13,-91,-5,-94);line(13,-94,5,-91);}
    else if(style==='droopy'||style==='sleepy'){line(-12,-86,-5,-87);line(12,-87,5,-86);}
    else{line(-12,-89,-5,-90);line(12,-90,5,-89);}
    ctx.fillStyle='rgba(244,114,182,.3)';ctx.beginPath();ctx.ellipse(-14,-70,4,2.4,0,0,Math.PI*2);ctx.ellipse(14,-70,4,2.4,0,0,Math.PI*2);ctx.fill();
    if(o.freckles){ctx.fillStyle='rgba(70,42,32,.75)';for(const side of [-1,1])for(let j=0;j<4;j++){ctx.beginPath();ctx.arc(side*(10+(j%2)*2),-73+Math.floor(j/2)*3,.8,0,Math.PI*2);ctx.fill();}}
    if(o.beard){ctx.fillStyle=hair;ctx.beginPath();ctx.moveTo(-12,-67);ctx.quadraticCurveTo(0,-53,12,-67);ctx.lineTo(8,-60);ctx.quadraticCurveTo(0,-55,-8,-60);ctx.closePath();ctx.fill();}
    ctx.fillStyle='#984d55';ctx.strokeStyle='#984d55';ctx.lineWidth=1.7;
    if(o.mood==='shock'){ctx.beginPath();ctx.ellipse(0,-63,2.5,3.5,0,0,Math.PI*2);ctx.fill();}
    else if(o.mood==='sad'||o.mood==='worried'){ctx.beginPath();ctx.arc(0,-62,4,1.1*Math.PI,1.9*Math.PI);ctx.stroke();}
    else if(o.mood==='sleep'||o.mood==='tired'){line(-2,-63,2,-63);}
    else if(o.mood==='excited'||o.mood==='joy'||o.mood==='love'){ctx.beginPath();ctx.ellipse(0,-64,5,3.3,0,0,Math.PI*2);ctx.fill();}
    else{ctx.beginPath();ctx.moveTo(-4,-65);ctx.quadraticCurveTo(0,-60,4,-65);ctx.stroke();}
    if(o.mood==='love'){ctx.fillStyle='#fb7185';ctx.font='7px sans-serif';ctx.fillText('♥',-17,-91);ctx.fillText('♥',11,-91);}
    if(o.mood==='excited'){ctx.strokeStyle='#fbbf24';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-21,-92);ctx.lineTo(-25,-97);ctx.moveTo(21,-92);ctx.lineTo(25,-97);ctx.stroke();}
    if(o.earrings){ctx.fillStyle=o.earrings;ctx.beginPath();ctx.arc(-20,-72,2.2,0,Math.PI*2);ctx.arc(20,-72,2.2,0,Math.PI*2);ctx.fill();}
    ctx.restore();ctx.restore();
  };
  G.playerLook=(extra={})=>{const p=(G.state&&G.state.player)||G.draftPlayer||{gender:'male'};return Object.assign({gender:p.gender,skin:p.skin,hair:p.hair,shirt:p.gender==='female'?'#ec4899':'#3b82f6',build:'classic',hairStyle:'swept',faceShape:'round'},extra);};
})();