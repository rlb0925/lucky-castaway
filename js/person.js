/* Lucky Castaway - expressive chibi character cast */
(function () {
  const G=window.G;
  G.SKINS=['#ffdbac','#f1c27d','#c68642','#8d5524'];
  G.HAIRS=['#2b1d14','#6b3e1e','#d4a54a','#b4441f'];
  G.SHIRTS=['#3b82f6','#ec4899','#22c55e','#f59e0b','#8b5cf6','#ef4444','#14b8a6','#f97316'];

  G.drawPerson=function(ctx,x,y,s,o={}){
    const gender=o.gender||'male',skin=o.skin||G.SKINS[1],hair=o.hair||G.HAIRS[0];
    const shirt=o.shirt||(gender==='female'?'#ec4899':'#3b82f6'),pants=o.pants||'#40516a';
    const t=o.t||0,phase=t+(o.seed||0),walk=o.walk||0,step=Math.sin(walk*Math.PI*2);
    const moving=walk>0,bob=moving?-Math.abs(step)*2.5:Math.sin(phase*3)*.8;
    const headTilt=Math.sin(phase*1.4)*.035,blink=Math.sin(phase*1.1+(o.seed||0))>.988;
    ctx.save();ctx.translate(x,y+bob);ctx.scale(s*(o.look||1),s);if(o.rot)ctx.rotate(o.rot);
    ctx.lineCap='round';ctx.lineJoin='round';
    const line=(x1,y1,x2,y2)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();};
    // tiny legs and oversized rounded shoes
    if(!o.sit){
      ctx.strokeStyle='#344054';ctx.lineWidth=6;line(-5,-17,-6+step*3,-6);line(5,-17,6-step*3,-6);
      ctx.fillStyle='#26364b';ctx.beginPath();ctx.ellipse(-9+step*3,-5,7.5,4.2,-.12,0,Math.PI*2);ctx.ellipse(9-step*3,-5,7.5,4.2,.12,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.ellipse(-11+step*3,-6,2.5,1.2,0,0,Math.PI*2);ctx.ellipse(7-step*3,-6,2.5,1.2,0,0,Math.PI*2);ctx.fill();
    }else{
      ctx.fillStyle=pants;G.rr(ctx,-15,-15,30,11,6);ctx.fill();
      ctx.fillStyle='#26364b';G.rr(ctx,-17,-5,13,6,3);ctx.fill();G.rr(ctx,4,-5,13,6,3);ctx.fill();
    }
    // compact body with a clear waist and collar
    ctx.fillStyle=pants;G.rr(ctx,-9,-29,18,13,5);ctx.fill();
    ctx.fillStyle=shirt;G.rr(ctx,-13,-48,26,25,9);ctx.fill();
    ctx.strokeStyle='rgba(62,43,48,.72)';ctx.lineWidth=1.8;G.rr(ctx,-13,-48,26,25,9);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.3)';G.rr(ctx,-9,-44,5,15,3);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.moveTo(-5,-46);ctx.lineTo(0,-40);ctx.lineTo(5,-46);ctx.lineTo(2,-48);ctx.lineTo(0,-44);ctx.lineTo(-2,-48);ctx.closePath();ctx.fill();
    if(o.apron){ctx.fillStyle='#fff7e8';G.rr(ctx,-9,-43,18,19,4);ctx.fill();ctx.strokeStyle='#d7ad79';ctx.lineWidth=1.2;G.rr(ctx,-9,-43,18,19,4);ctx.stroke();ctx.fillStyle='#e8b86f';G.rr(ctx,-4,-32,8,5,2);ctx.fill();}
    if(o.tie){ctx.fillStyle='#dc4b4b';ctx.beginPath();ctx.moveTo(0,-46);ctx.lineTo(3,-41);ctx.lineTo(0,-30);ctx.lineTo(-3,-41);ctx.closePath();ctx.fill();}
    const swing=moving?step*.55:Math.sin(phase*2.4)*.12;
    const arm=(sx,side,a)=>{const ex=sx+side*Math.sin(a)*15,ey=-43+Math.cos(a)*15;ctx.strokeStyle='#704b40';ctx.lineWidth=7;line(sx,-43,ex,ey);ctx.strokeStyle=shirt;ctx.lineWidth=5.5;line(sx,-43,ex,ey);ctx.fillStyle=skin;ctx.beginPath();ctx.arc(ex,ey,4.2,0,Math.PI*2);ctx.fill();};
    arm(-11,-1,o.armL!=null?o.armL:.25+swing+(o.wave?Math.sin(phase*4)*.9:0));
    arm(11,1,o.armR!=null?o.armR:.25-swing);

    // Face silhouette has soft cheeks and a tapered chin, not a round potato shape.
    ctx.save();ctx.rotate(headTilt);
    ctx.fillStyle=skin;ctx.beginPath();ctx.moveTo(-24,-83);ctx.quadraticCurveTo(-25,-105,-10,-108);ctx.quadraticCurveTo(10,-112,23,-96);ctx.quadraticCurveTo(28,-81,19,-66);ctx.quadraticCurveTo(12,-54,0,-53);ctx.quadraticCurveTo(-14,-54,-21,-68);ctx.quadraticCurveTo(-27,-76,-24,-83);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#704b40';ctx.lineWidth=2.2;ctx.stroke();
    // ears and warm cheek highlights
    ctx.fillStyle=skin;ctx.beginPath();ctx.arc(-23,-80,5,0,Math.PI*2);ctx.arc(23,-80,5,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.ellipse(-10,-94,8,7,-.45,0,Math.PI*2);ctx.fill();
    // sculpted hairstyle and signature fringe
    if(!o.bald){
      ctx.fillStyle=hair;ctx.beginPath();ctx.moveTo(-24,-83);ctx.quadraticCurveTo(-31,-107,-10,-113);ctx.quadraticCurveTo(12,-120,25,-99);ctx.quadraticCurveTo(28,-92,23,-83);ctx.quadraticCurveTo(16,-94,7,-94);ctx.quadraticCurveTo(-1,-84,-8,-91);ctx.quadraticCurveTo(-15,-83,-24,-83);ctx.closePath();ctx.fill();
      if(gender==='female'){
        ctx.beginPath();ctx.ellipse(-17,-94,8,17,-.2,0,Math.PI*2);ctx.ellipse(18,-91,7,17,.2,0,Math.PI*2);ctx.ellipse(-7,-112,12,7,-.2,0,Math.PI*2);ctx.ellipse(9,-111,12,7,.2,0,Math.PI*2);ctx.fill();
      }else{
        ctx.beginPath();ctx.ellipse(-7,-114,13,7,-.15,0,Math.PI*2);ctx.ellipse(10,-108,10,6,.2,0,Math.PI*2);ctx.fill();
      }
      ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=2;line(-15,-106,-8,-112);
    }
    if(o.hat){ctx.fillStyle='#e7c07a';ctx.beginPath();ctx.ellipse(0,-108,26,6,0,0,Math.PI*2);ctx.fill();G.rr(ctx,-14,-123,28,16,7);ctx.fill();ctx.fillStyle='#fff0bf';G.rr(ctx,-10,-118,20,4,2);ctx.fill();}
    if(o.chefHat){ctx.fillStyle='#fff';G.rr(ctx,-14,-110,28,11,4);ctx.fill();ctx.beginPath();ctx.arc(-8,-111,8,0,Math.PI*2);ctx.arc(8,-111,8,0,Math.PI*2);ctx.arc(0,-117,9,0,Math.PI*2);ctx.fill();}
    // Big separated eyes, visible pupils, tiny nose and expression
    if(o.glasses){ctx.strokeStyle='#334155';ctx.lineWidth=1.8;G.rr(ctx,-18,-87,14,11,4);ctx.stroke();G.rr(ctx,4,-87,14,11,4);ctx.stroke();line(-4,-82,4,-82);}
    if(o.mood==='sleep'||blink){
      ctx.strokeStyle='#553b3b';ctx.lineWidth=2.5;line(-13,-82,-5,-82);line(5,-82,13,-82);
    }else if(o.mood==='joy'){
      ctx.strokeStyle='#553b3b';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(-9,-82,4.5,Math.PI,0);ctx.stroke();ctx.beginPath();ctx.arc(9,-82,4.5,Math.PI,0);ctx.stroke();
    }else{
      ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-9,-83,5.5,7,0,0,Math.PI*2);ctx.ellipse(9,-83,5.5,7,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#382536';ctx.beginPath();ctx.ellipse(-8,-82,3.2,4.8,0,0,Math.PI*2);ctx.ellipse(10,-82,3.2,4.8,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-9,-85,1.8,0,Math.PI*2);ctx.arc(9,-85,1.8,0,Math.PI*2);ctx.fill();
    }
    ctx.strokeStyle='#553b3b';ctx.lineWidth=2;
    if(o.mood==='angry'){line(-15,-94,-7,-91);line(15,-94,7,-91);}else{line(-13,-94,-7,-95);line(13,-94,7,-95);}
    ctx.fillStyle='rgba(244,114,182,.48)';ctx.beginPath();ctx.ellipse(-17,-72,6,3.5,0,0,Math.PI*2);ctx.ellipse(17,-72,6,3.5,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(190,90,95,.55)';ctx.beginPath();ctx.arc(-18,-72,1,0,7);ctx.arc(-15,-71,1,0,7);ctx.arc(15,-71,1,0,7);ctx.arc(18,-72,1,0,7);ctx.fill();
    ctx.fillStyle='#9b4b55';ctx.strokeStyle='#9b4b55';ctx.lineWidth=1.8;
    if(o.mood==='shock'){ctx.beginPath();ctx.ellipse(0,-64,3.2,4.2,0,0,Math.PI*2);ctx.fill();}
    else if(o.mood==='sad'){ctx.beginPath();ctx.arc(0,-59,4,1.15*Math.PI,1.85*Math.PI);ctx.stroke();}
    else if(o.mood==='angry'){G.rr(ctx,-3,-67,6,3,1.5);ctx.fill();}
    else if(o.mood==='sleep'){line(-2,-63,2,-63);}
    else if(o.mood==='joy'){ctx.beginPath();ctx.arc(0,-66,6,0,Math.PI);ctx.fill();}
    else{ctx.beginPath();ctx.arc(0,-66,5,.12*Math.PI,.88*Math.PI);ctx.stroke();}
    if(o.bow){ctx.fillStyle=o.bow;ctx.beginPath();ctx.moveTo(-19,-103);ctx.lineTo(-30,-110);ctx.lineTo(-28,-96);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-19,-103);ctx.lineTo(-8,-110);ctx.lineTo(-10,-96);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-19,-103,2,0,7);ctx.fill();}
    if(o.bandana){ctx.fillStyle=o.bandana;G.rr(ctx,-24,-101,48,6,3);ctx.fill();}
    ctx.restore();ctx.restore();
  };
  G.playerLook=(extra={})=>{const p=(G.state&&G.state.player)||G.draftPlayer||{gender:'male'};return Object.assign({gender:p.gender,skin:p.skin,hair:p.hair,shirt:p.gender==='female'?'#ec4899':'#3b82f6'},extra);};
})();