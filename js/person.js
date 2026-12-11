/* Lucky Castaway - expressive, clearly proportioned chibi character cast */
(function () {
  const G=window.G;
  G.SKINS=['#ffdbac','#f1c27d','#c68642','#8d5524'];
  G.HAIRS=['#2b1d14','#6b3e1e','#d4a54a','#b4441f'];
  G.SHIRTS=['#3b82f6','#ec4899','#22c55e','#f59e0b','#8b5cf6','#ef4444','#14b8a6','#f97316'];

  G.drawPerson=function(ctx,x,y,s,o={}){
    const gender=o.gender||'male',skin=o.skin||G.SKINS[1],hair=o.hair||G.HAIRS[0];
    const shirt=o.shirt||(gender==='female'?'#ec4899':'#3b82f6'),pants=o.pants||'#40516a';
    const t=o.t||0,phase=t+(o.seed||0),walk=o.walk||0,step=Math.sin(walk*Math.PI*2);
    const moving=walk>0,bob=moving?-Math.abs(step)*3.2:Math.sin(phase*2.4)*1.45+Math.sin(phase*4.1)*.35;
    const blinkPhase=((phase*.72)%6+6)%6;
    const blink=blinkPhase>5.82;
    ctx.save();ctx.translate(x,y+bob);ctx.scale(s*(o.look||1),s);if(o.rot)ctx.rotate(o.rot);
    ctx.lineCap='round';ctx.lineJoin='round';
    const line=(x1,y1,x2,y2)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();};
    // Short legs, distinct shoes and a visible waist keep the silhouette human.
    if(!o.sit){
      const stride=step*4.2;
      ctx.strokeStyle='#344054';ctx.lineWidth=5;line(-6,-17,-7+stride,-6);line(6,-17,7-stride,-6);
      ctx.fillStyle='#26364b';ctx.beginPath();ctx.ellipse(-9+stride,-5,6.5,3.5,-.12,0,Math.PI*2);ctx.ellipse(9-stride,-5,6.5,3.5,.12,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.78)';ctx.beginPath();ctx.ellipse(-11+step*3,-6,2,1,0,0,Math.PI*2);ctx.ellipse(7-step*3,-6,2,1,0,0,Math.PI*2);ctx.fill();
    }else{
      ctx.fillStyle=pants;G.rr(ctx,-14,-15,28,10,5);ctx.fill();
      ctx.fillStyle='#26364b';G.rr(ctx,-16,-5,12,6,3);ctx.fill();G.rr(ctx,4,-5,12,6,3);ctx.fill();
    }
    // A shaped torso, waist and neck give the silhouette a grown-up chibi proportion.
    ctx.fillStyle=pants;G.rr(ctx,-9,-27,18,11,3);ctx.fill();
    ctx.fillStyle='#26364b';ctx.fillRect(-9,-20,18,2);
    ctx.fillStyle='#d7b77b';G.rr(ctx,-2,-22,4,4,1);ctx.fill();
    const shirtShade=ctx.createLinearGradient(-14,-54,14,-27);shirtShade.addColorStop(0,shirt);shirtShade.addColorStop(.55,shirt);shirtShade.addColorStop(1,'rgba(28,35,55,.28)');
    ctx.fillStyle=shirtShade;ctx.beginPath();
    ctx.moveTo(-8,-53);ctx.quadraticCurveTo(-13,-51,-14,-44);
    ctx.lineTo(-11,-29);ctx.quadraticCurveTo(0,-25,11,-29);
    ctx.lineTo(14,-44);ctx.quadraticCurveTo(13,-51,8,-53);
    ctx.quadraticCurveTo(0,-57,-8,-53);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(45,35,50,.34)';ctx.lineWidth=1;ctx.stroke();
    // Shoulder seams, short sleeves and a tailored center placket.
    ctx.fillStyle=shirt;ctx.beginPath();ctx.moveTo(-9,-51);ctx.lineTo(-16,-47);ctx.lineTo(-14,-38);ctx.lineTo(-9,-40);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(9,-51);ctx.lineTo(16,-47);ctx.lineTo(14,-38);ctx.lineTo(9,-40);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(35,35,55,.26)';ctx.lineWidth=1;
    line(-9,-49,-13,-40);line(9,-49,13,-40);
    ctx.strokeStyle='rgba(255,255,255,.48)';ctx.lineWidth=1.1;line(0,-39,0,-28);
    ctx.fillStyle='rgba(255,255,255,.28)';G.rr(ctx,-9,-47,3,12,1.5);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();
    ctx.moveTo(-5,-51);ctx.lineTo(0,-44);ctx.lineTo(5,-51);ctx.lineTo(2,-53);ctx.lineTo(0,-49);ctx.lineTo(-2,-53);ctx.closePath();ctx.fill();
    ctx.fillStyle=skin;G.rr(ctx,-4,-58,8,8,2.5);ctx.fill();
    if(o.outfit==='overalls'){ctx.fillStyle=o.outfitColor||'#2563eb';G.rr(ctx,-10,-39,20,13,3);ctx.fill();ctx.fillStyle='#facc15';ctx.fillRect(-7,-39,3,3);ctx.fillRect(4,-39,3,3);ctx.strokeStyle=o.outfitColor||'#2563eb';ctx.lineWidth=3;line(-8,-48,-6,-39);line(8,-48,6,-39);}
    if(o.outfit==='jacket'){ctx.fillStyle=o.outfitColor||'#7c3aed';ctx.beginPath();ctx.moveTo(-10,-51);ctx.lineTo(0,-45);ctx.lineTo(10,-51);ctx.lineTo(13,-31);ctx.lineTo(-13,-31);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1.2;line(0,-45,0,-31);}
    if(o.outfit==='dress'){ctx.fillStyle=o.outfitColor||'#db2777';ctx.beginPath();ctx.moveTo(-9,-32);ctx.lineTo(9,-32);ctx.lineTo(15,-9);ctx.lineTo(-15,-9);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(255,255,255,.65)';ctx.lineWidth=1;line(-9,-27,9,-27);}
    if(o.outfit==='stripe'){ctx.save();ctx.strokeStyle=o.outfitColor||'#fef3c7';ctx.lineWidth=2;line(-11,-43,11,-43);line(-12,-36,12,-36);ctx.restore();}
    if(o.necklace){ctx.strokeStyle=o.necklace;ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(0,-47,7,.15*Math.PI,.85*Math.PI);ctx.stroke();ctx.fillStyle=o.necklace;ctx.beginPath();ctx.arc(0,-40,2,0,Math.PI*2);ctx.fill();}
    if(o.apron){ctx.fillStyle='#fff7e8';G.rr(ctx,-8,-44,16,18,3);ctx.fill();ctx.strokeStyle='#d7ad79';ctx.lineWidth=1;G.rr(ctx,-8,-44,16,18,3);ctx.stroke();ctx.fillStyle='#e8b86f';G.rr(ctx,-3,-32,6,4,1);ctx.fill();}
    if(o.tie){ctx.fillStyle='#dc4b4b';ctx.beginPath();ctx.moveTo(0,-48);ctx.lineTo(3,-43);ctx.lineTo(0,-32);ctx.lineTo(-3,-43);ctx.closePath();ctx.fill();}
    const swing=moving?step*.98:Math.sin(phase*2.1)*.48;
    const breathe=1+Math.sin(phase*1.7)*.012;
    // Gentle breathing and a tiny idle lean keep characters from looking frozen.
    ctx.translate(0, moving ? 0 : Math.sin(phase * 1.6) * .65);
    ctx.scale(1,breathe);
    ctx.rotate(moving ? step * .026 : Math.sin(phase * 1.15) * .018);
    const arm=(sx,side,a)=>{
      const ex=sx+side*Math.sin(a)*10,ey=-44+Math.cos(a)*10;
      const hx=ex+side*Math.sin(a+.45)*7,hy=ey+Math.cos(a+.45)*7;
      ctx.strokeStyle=shirt;ctx.lineWidth=8;line(sx,-46,ex,ey);
      ctx.strokeStyle=skin;ctx.lineWidth=5.2;line(ex,ey,hx,hy);
      ctx.fillStyle=skin;ctx.beginPath();ctx.arc(hx,hy,3.1,0,Math.PI*2);ctx.fill();
    };
    arm(-10,-1,o.armL!=null?o.armL:.2+swing+(o.wave?Math.sin(phase*4)*1.25:0));
    arm(10,1,o.armR!=null?o.armR:.2-swing);

    // Compact the head slightly: still unmistakably chibi, but with more mature proportions.
    ctx.save();
    ctx.translate(0,-79);ctx.scale(o.chibiScale||1.2,o.chibiScale||1.2);ctx.translate(0,79);
    // Opaque base skin first. Never let a translucent gradient define the face itself.
    ctx.fillStyle=skin;ctx.beginPath();
    if(o.faceShape==='broad'){
      ctx.moveTo(-19,-77);ctx.bezierCurveTo(-23,-91,-15,-101,0,-102);
      ctx.bezierCurveTo(15,-101,23,-91,19,-77);ctx.bezierCurveTo(18,-64,10,-56,0,-56);
      ctx.bezierCurveTo(-10,-56,-18,-64,-19,-77);
    }else if(o.faceShape==='soft'){
      ctx.moveTo(-17,-78);ctx.bezierCurveTo(-22,-91,-14,-102,0,-102);
      ctx.bezierCurveTo(14,-102,22,-91,17,-78);ctx.bezierCurveTo(15,-63,8,-57,0,-57);
      ctx.bezierCurveTo(-8,-57,-15,-63,-17,-78);
    }else{
      ctx.moveTo(-18,-76);ctx.bezierCurveTo(-22,-89,-16,-101,0,-102);
      ctx.bezierCurveTo(16,-102,22,-90,18,-76);ctx.bezierCurveTo(16,-64,9,-57,0,-57);
      ctx.bezierCurveTo(-10,-57,-16,-65,-18,-76);
    }
    ctx.closePath();ctx.fill();
    // Subtle opaque shading is clipped to the face silhouette.
    ctx.save();ctx.clip();
    const faceShade=ctx.createLinearGradient(-8,-102,12,-58);
    faceShade.addColorStop(0,'#fff0d8');faceShade.addColorStop(.28,skin);faceShade.addColorStop(.78,skin);faceShade.addColorStop(1,'#a96e52');
    ctx.fillStyle=faceShade;ctx.fillRect(-23,-106,46,54);
    ctx.fillStyle='rgba(255,255,255,.13)';ctx.beginPath();ctx.ellipse(-8,-89,5,7,-.4,0,Math.PI*2);ctx.fill();
    ctx.restore();
    ctx.strokeStyle='rgba(91,55,42,.72)';ctx.lineWidth=1.35;ctx.stroke();
    ctx.fillStyle=skin;ctx.beginPath();ctx.arc(-17,-77,3.8,0,Math.PI*2);ctx.arc(17,-77,3.8,0,Math.PI*2);ctx.fill();
    // Hair cap, side locks and fringe frame rather than swallow the face.
    if(!o.bald){
      ctx.fillStyle=hair;ctx.beginPath();ctx.moveTo(-18,-79);
      ctx.quadraticCurveTo(-24,-98,-8,-103);ctx.quadraticCurveTo(8,-109,18,-94);
      ctx.quadraticCurveTo(21,-87,17,-80);ctx.quadraticCurveTo(9,-91,2,-88);
      ctx.quadraticCurveTo(-5,-80,-10,-87);ctx.quadraticCurveTo(-14,-79,-18,-79);ctx.closePath();ctx.fill();
      const hairStyle=o.hairStyle|| (gender==='female'?'bob':'swept');
      if(hairStyle==='bun'){
        ctx.beginPath();ctx.ellipse(-16,-83,5,12,-.15,0,Math.PI*2);ctx.ellipse(16,-82,5,12,.15,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(12,-103,8,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.arc(10,-106,3,0,Math.PI*2);ctx.fill();ctx.fillStyle=hair;
      }else if(hairStyle==='wavy'){
        ctx.beginPath();ctx.ellipse(-16,-82,6,15,-.18,0,Math.PI*2);ctx.ellipse(16,-82,6,15,.18,0,Math.PI*2);
        ctx.ellipse(-9,-101,8,6,-.4,0,Math.PI*2);ctx.ellipse(2,-104,9,6,.2,0,Math.PI*2);ctx.ellipse(11,-99,8,6,.45,0,Math.PI*2);ctx.fill();
      }else if(hairStyle==='coily'){
        for(let r=0;r<3;r++)for(let c=0;c<5;c++){ctx.beginPath();ctx.arc(-16+c*8,-99+r*4+(c%2)*1.5,5.2,0,Math.PI*2);ctx.fill();}
        ctx.beginPath();ctx.ellipse(-17,-83,5.5,13,0,0,Math.PI*2);ctx.ellipse(17,-83,5.5,13,0,0,Math.PI*2);ctx.fill();
      }else if(hairStyle==='locs'){
        for(let c=0;c<7;c++){const hx=-15+c*5;ctx.strokeStyle=hair;ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(hx,-99+(c%2)*3);ctx.quadraticCurveTo(hx-3,-88,hx+(c%2?4:-3),-75+(c%3)*2);ctx.stroke();}
      }else if(hairStyle==='braids'){
        ctx.beginPath();ctx.ellipse(-16,-83,5,14,-.12,0,Math.PI*2);ctx.ellipse(16,-83,5,14,.12,0,Math.PI*2);ctx.fill();
        for(const side of [-1,1])for(let q=0;q<4;q++){ctx.strokeStyle=hair;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(side*15,-78+q*4);ctx.lineTo(side*(18+(q%2)*2),-72+q*5);ctx.stroke();}
      }else if(hairStyle==='bob'){
        ctx.beginPath();ctx.ellipse(0,-91,20,13,0,Math.PI,Math.PI*2);ctx.ellipse(-17,-79,5,12,0,0,Math.PI*2);ctx.ellipse(17,-79,5,12,0,0,Math.PI*2);ctx.fill();
      }else if(hairStyle==='messy'){
        ctx.beginPath();ctx.ellipse(-5,-104,9,5,-.15,0,Math.PI*2);ctx.ellipse(8,-101,8,5,.2,0,Math.PI*2);
        ctx.moveTo(-15,-96);ctx.lineTo(-19,-105);ctx.lineTo(-8,-101);ctx.moveTo(1,-100);ctx.lineTo(5,-109);ctx.lineTo(10,-100);ctx.fill();
      }else if(hairStyle==='sidepart'){
        ctx.beginPath();ctx.ellipse(-5,-103,10,5,-.2,0,Math.PI*2);ctx.ellipse(10,-99,8,4,.2,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=1.4;line(-2,-102,7,-106);
      }else{
        ctx.beginPath();ctx.ellipse(-16,-83,5,14,-.15,0,Math.PI*2);ctx.ellipse(16,-82,5,14,.15,0,Math.PI*2);
        ctx.ellipse(-6,-101,9,5,-.2,0,Math.PI*2);ctx.ellipse(7,-100,9,5,.2,0,Math.PI*2);ctx.fill();
      }
      ctx.strokeStyle='rgba(255,255,255,.32)';ctx.lineWidth=1.5;line(-11,-97,-6,-102);
    }
    if(o.hat){ctx.fillStyle='#e7c07a';ctx.beginPath();ctx.ellipse(0,-98,21,5,0,0,Math.PI*2);ctx.fill();G.rr(ctx,-11,-111,22,14,5);ctx.fill();ctx.fillStyle='#fff0bf';G.rr(ctx,-9,-106,18,3,1);ctx.fill();}
    if(o.chefHat){ctx.fillStyle='#fff';G.rr(ctx,-12,-98,24,9,3);ctx.fill();ctx.beginPath();ctx.arc(-7,-99,7,0,Math.PI*2);ctx.arc(7,-99,7,0,Math.PI*2);ctx.arc(0,-105,8,0,Math.PI*2);ctx.fill();}
    if(o.glasses){ctx.strokeStyle='#334155';ctx.lineWidth=1.5;G.rr(ctx,-14,-81,12,9,3);ctx.stroke();G.rr(ctx,2,-81,12,9,3);ctx.stroke();line(-2,-77,2,-77);}
    // Large, readable eyes with layered irises, catchlights and brows give each NPC a real expression.
    if(o.mood==='sleep'||blink){
      ctx.strokeStyle='#553b3b';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(-7,-77,4.6,Math.PI+.12,.88*Math.PI);ctx.stroke();ctx.beginPath();ctx.arc(7,-77,4.6,Math.PI+.12,.88*Math.PI);ctx.stroke();
    }else{
      const eyeH=(o.mood==='shock'||o.mood==='excited')?7.5:o.mood==='tired'?4.8:6.7;
      ctx.fillStyle='#fffdf8';ctx.beginPath();
      if(o.eyeStyle==='almond'){ctx.moveTo(-12,-78);ctx.quadraticCurveTo(-7,-78-eyeH,-2,-78);ctx.quadraticCurveTo(-7,-78+eyeH,-12,-78);ctx.moveTo(2,-78);ctx.quadraticCurveTo(7,-78-eyeH,12,-78);ctx.quadraticCurveTo(7,-78+eyeH,2,-78);ctx.fill();}
      else{ctx.ellipse(-7,-78,5.35,eyeH,0,0,Math.PI*2);ctx.ellipse(7,-78,5.35,eyeH,0,0,Math.PI*2);ctx.fill();}
      ctx.fillStyle=o.eyeColor||'#493047';ctx.beginPath();ctx.ellipse(-6.4,-77,3.35,o.eyeStyle==='almond'?3.7:4.55,0,0,Math.PI*2);ctx.ellipse(7.6,-77,3.35,o.eyeStyle==='almond'?3.7:4.55,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#171827';ctx.beginPath();ctx.ellipse(-6.2,-76,1.9,3.0,0,0,Math.PI*2);ctx.ellipse(7.8,-76,1.9,3.0,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-7.8,-80.3,1.75,0,Math.PI*2);ctx.arc(6.2,-80.3,1.75,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.arc(-4.8,-74.3,.75,0,Math.PI*2);ctx.arc(9.2,-74.3,.75,0,Math.PI*2);ctx.fill();
    }
    // Eyebrows sit above the eye line and move with the character's mood.
    ctx.strokeStyle='#553b3b';ctx.lineCap='round';ctx.lineWidth=2;
    if(o.mood==='angry'){line(-12,-87,-5,-84);line(12,-87,5,-84);}
    else if(o.mood==='sad'||o.mood==='worried'){line(-12,-85,-5,-88);line(12,-88,5,-85);}
    else if(o.mood==='excited'||o.mood==='joy'){line(-12,-89,-5,-91);line(12,-91,5,-89);}
    else if(o.mood==='curious'){line(-12,-88,-5,-86);line(12,-88,5,-86);}
    else{line(-11,-87,-5,-88);line(11,-88,5,-87);}
    // Tiny nose and soft cheek color add depth without cluttering the face.
    ctx.fillStyle='rgba(125,70,65,.55)';ctx.beginPath();ctx.ellipse(0,-70,1.15,.8,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=o.blush===false?'rgba(244,114,182,0)':'rgba(244,114,182,.34)';ctx.beginPath();ctx.ellipse(-13,-70,3.8,2.1,0,0,Math.PI*2);ctx.ellipse(13,-70,3.8,2.1,0,0,Math.PI*2);ctx.fill();
    if(o.freckles){ctx.fillStyle='rgba(75,43,35,.62)';for(const side of [-1,1])for(let q=0;q<3;q++){ctx.beginPath();ctx.arc(side*(10+q%2*2),-72+Math.floor(q/2)*2,0.65,0,Math.PI*2);ctx.fill();}}
    ctx.fillStyle='#9b4b55';ctx.strokeStyle='#9b4b55';ctx.lineWidth=1.6;
    if(o.mood==='shock'){ctx.beginPath();ctx.ellipse(0,-64,2.8,4,0,0,Math.PI*2);ctx.fill();}
    else if(o.mood==='sad'||o.mood==='worried'){ctx.beginPath();ctx.arc(0,-62,4,1.12*Math.PI,1.88*Math.PI);ctx.stroke();}
    else if(o.mood==='angry'){G.rr(ctx,-3,-66,6,2.7,1);ctx.fill();}
    else if(o.mood==='sleep'||o.mood==='tired'){line(-2,-63,2,-63);}
    else if(o.mood==='joy'||o.mood==='excited'||o.mood==='love'){ctx.beginPath();ctx.ellipse(0,-64,o.mood==='excited'?6:5.3,3.5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fda4af';ctx.fillRect(-3,-62,6,1.2);}
    else if(o.mood==='curious'){ctx.beginPath();ctx.arc(0,-63,2.4,Math.PI,Math.PI*2);ctx.stroke();}
    else{ctx.beginPath();ctx.moveTo(-4,-65);ctx.quadraticCurveTo(0,-60,4,-65);ctx.stroke();}
    if(o.mood==='worried'||o.mood==='sad'){ctx.fillStyle='rgba(125,211,252,.9)';ctx.beginPath();ctx.ellipse(13,-69,1.5,3,0,0,Math.PI*2);ctx.fill();}
    if(o.mood==='love'){ctx.fillStyle='#fb7185';ctx.font='7px sans-serif';ctx.fillText('♥',-16,-89);ctx.fillText('♥',10,-89);}
    if(o.mood==='excited'){ctx.strokeStyle='#fbbf24';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-20,-91);ctx.lineTo(-24,-95);ctx.moveTo(20,-91);ctx.lineTo(24,-95);ctx.stroke();}
    if(o.bow){ctx.fillStyle=o.bow;ctx.beginPath();ctx.moveTo(-14,-94);ctx.lineTo(-24,-100);ctx.lineTo(-22,-87);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-14,-94);ctx.lineTo(-4,-100);ctx.lineTo(-6,-87);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-14,-94,1.7,0,7);ctx.fill();}
    if(o.bandana){ctx.fillStyle=o.bandana;G.rr(ctx,-18,-91,36,5,2);ctx.fill();}
    ctx.restore();ctx.restore();
  };
  G.playerLook=(extra={})=>{const p=(G.state&&G.state.player)||G.draftPlayer||{gender:'male'};return Object.assign({gender:p.gender,skin:p.skin,hair:p.hair,shirt:p.gender==='female'?'#ec4899':'#3b82f6'},extra);};
})();
