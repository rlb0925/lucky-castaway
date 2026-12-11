/* Lucky Castaway - super-deformed chibi cast */
(function () {
  const G=window.G;
  G.SKINS=['#ffdbac','#f1c27d','#c68642','#8d5524'];
  G.HAIRS=['#2b1d14','#6b3e1e','#d4a54a','#b4441f'];
  G.SHIRTS=['#3b82f6','#ec4899','#22c55e','#f59e0b','#8b5cf6','#ef4444','#14b8a6','#f97316'];

  G.drawPerson=function(ctx,x,y,s,o={}){
    const gender=o.gender||'male',skin=o.skin||G.SKINS[1],hair=o.hair||G.HAIRS[0];
    const shirt=o.shirt||(gender==='female'?'#ec4899':'#3b82f6'),pants=o.pants||'#40516a';
    const t=o.t||0,phase=t+(o.seed||0),walk=o.walk||0,step=Math.sin(walk*Math.PI*2);
    const moving=walk>0,bob=moving?-Math.abs(step)*3:Math.sin(phase*3)*1.35;
    const headTilt=Math.sin(phase*1.4)*.025,blink=Math.sin(phase*1.1+(o.seed||0))>.988;
    ctx.save();ctx.translate(x,y+bob);ctx.scale(s*(o.look||1),s);if(o.rot)ctx.rotate(o.rot);
    ctx.lineCap='round';ctx.lineJoin='round';
    const stroke=(color='#633f37',width=2.5)=>{ctx.strokeStyle=color;ctx.lineWidth=width;};
    // Ground shadow and tiny feet.
    if(!o.noShadow){ctx.fillStyle='rgba(35,48,39,.22)';ctx.beginPath();ctx.ellipse(0,0,18,4.5,0,0,Math.PI*2);ctx.fill();}
    if(!o.sit){
      stroke('#334155',7);line(ctx,-5,-17,-6+step*4,-5);line(ctx,5,-17,6-step*4,-5);
      ctx.fillStyle='#29364b';ctx.beginPath();ctx.ellipse(-8+step*4,-4,8,4.5,-.1,0,Math.PI*2);ctx.ellipse(8-step*4,-4,8,4.5,.1,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.65)';ctx.beginPath();ctx.ellipse(-10+step*4,-5,3,1.3,0,0,Math.PI*2);ctx.ellipse(6-step*4,-5,3,1.3,0,0,Math.PI*2);ctx.fill();
    }else{
      ctx.fillStyle=pants;G.rr(ctx,-17,-15,34,12,6);ctx.fill();
      ctx.fillStyle='#29364b';G.rr(ctx,-18,-5,14,6,3);ctx.fill();G.rr(ctx,4,-5,14,6,3);ctx.fill();
    }
    // Tiny body, rounded sleeves and clothing accents.
    ctx.fillStyle=pants;G.rr(ctx,-11,-29,22,15,6);ctx.fill();
    ctx.fillStyle=shirt;G.rr(ctx,-15,-49,30,29,11);ctx.fill();
    ctx.strokeStyle='rgba(66,40,35,.65)';ctx.lineWidth=2;G.rr(ctx,-15,-49,30,29,11);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.23)';G.rr(ctx,-10,-45,7,19,4);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.moveTo(-6,-47);ctx.lineTo(0,-41);ctx.lineTo(6,-47);ctx.lineTo(3,-49);ctx.lineTo(0,-45);ctx.lineTo(-3,-49);ctx.closePath();ctx.fill();
    if(o.apron){ctx.fillStyle='#fff7e8';G.rr(ctx,-10,-43,20,22,5);ctx.fill();ctx.strokeStyle='#d7ad79';ctx.lineWidth=1.5;G.rr(ctx,-10,-43,20,22,5);ctx.stroke();ctx.fillStyle='#e8b86f';G.rr(ctx,-5,-31,10,6,2);ctx.fill();}
    if(o.tie){ctx.fillStyle='#dc4b4b';ctx.beginPath();ctx.moveTo(0,-47);ctx.lineTo(4,-42);ctx.lineTo(0,-29);ctx.lineTo(-4,-42);ctx.closePath();ctx.fill();}
    const swing=moving?step*.55:Math.sin(phase*2.4)*.12;
    const aL=o.armL!=null?o.armL:.25+swing+(o.wave?Math.sin(phase*4)*.9:0);
    const aR=o.armR!=null?o.armR:.25-swing;
    drawArm(ctx,-13,-43,-1,aL,shirt,skin);drawArm(ctx,13,-43,1,aR,shirt,skin);
    // Oversized round head: the head is almost as tall as the whole body.
    ctx.save();ctx.rotate(headTilt);
    ctx.fillStyle=skin;ctx.beginPath();ctx.ellipse(0,-76,30,31,0,0,Math.PI*2);ctx.fill();
    stroke('#704b40',2.7);ctx.stroke();
    // Soft cheek light and ears.
    ctx.fillStyle='rgba(255,255,255,.24)';ctx.beginPath();ctx.ellipse(-11,-88,10,9,-.45,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=skin;ctx.beginPath();ctx.arc(-28,-75,6,0,Math.PI*2);ctx.arc(28,-75,6,0,Math.PI*2);ctx.fill();
    // Hair cap and distinct fringe silhouette.
    if(!o.bald){
      ctx.fillStyle=hair;ctx.beginPath();ctx.arc(0,-83,30,Math.PI*1.02,Math.PI*1.98);ctx.lineTo(29,-80);ctx.quadraticCurveTo(17,-91,4,-91);ctx.quadraticCurveTo(-9,-88,-28,-78);ctx.closePath();ctx.fill();
      if(gender==='female'){
        ctx.beginPath();ctx.ellipse(-12,-101,15,10,-.35,0,Math.PI*2);ctx.ellipse(7,-104,16,10,.25,0,Math.PI*2);ctx.ellipse(25,-82,8,19,.12,0,Math.PI*2);ctx.ellipse(-25,-80,7,16,-.1,0,Math.PI*2);ctx.fill();
      }else{
        ctx.beginPath();ctx.ellipse(-8,-105,17,9,-.12,0,Math.PI*2);ctx.ellipse(12,-99,12,8,.3,0,Math.PI*2);ctx.fill();
      }
      ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=2.6;line(ctx,-17,-101,-9,-107);
    }
    if(o.hat){ctx.fillStyle='#e7c07a';ctx.beginPath();ctx.ellipse(0,-105,31,7,0,0,Math.PI*2);ctx.fill();G.rr(ctx,-17,-122,34,19,9);ctx.fill();ctx.fillStyle='#fff0bf';G.rr(ctx,-12,-117,24,5,2);ctx.fill();}
    if(o.chefHat){ctx.fillStyle='#fff';G.rr(ctx,-16,-112,32,13,5);ctx.fill();ctx.beginPath();ctx.arc(-9,-113,9,0,Math.PI*2);ctx.arc(9,-113,9,0,Math.PI*2);ctx.arc(0,-120,10,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(70,50,40,.2)';ctx.lineWidth=1.5;line(ctx,-12,-105,12,-105);}
    // Huge sparkling eyes, eyebrows, blush and tiny expressive mouth.
    if(o.glasses){stroke('#334155',2);G.rr(ctx,-20,-83,15,12,5);ctx.stroke();G.rr(ctx,5,-83,15,12,5);ctx.stroke();line(ctx,-5,-78,5,-78);}
    if(o.mood==='sleep'||blink){stroke('#553b3b',2.8);line(ctx,-13,-76,-5,-76);line(ctx,5,-76,13,-76);}
    else if(o.mood==='joy'){
      stroke('#553b3b',2.8);ctx.beginPath();ctx.arc(-9,-77,5,Math.PI,0);ctx.stroke();ctx.beginPath();ctx.arc(9,-77,5,Math.PI,0);ctx.stroke();
    }else{
      ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-10,-78,6.2,8,o.rot||0,0,Math.PI*2);ctx.ellipse(10,-78,6.2,8,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#382536';ctx.beginPath();ctx.ellipse(-9,-77,3.7,5.2,0,0,Math.PI*2);ctx.ellipse(11,-77,3.7,5.2,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-10.5,-80,2.1,0,Math.PI*2);ctx.arc(9.5,-80,2.1,0,Math.PI*2);ctx.fill();
    }
    if(o.mood==='angry'){stroke('#553b3b',2.8);line(ctx,-17,-89,-7,-85);line(ctx,17,-89,7,-85);}
    else{stroke('#553b3b',2.2);line(ctx,-15,-89,-7,-90);line(ctx,15,-89,7,-90);}
    ctx.fillStyle='rgba(244,114,182,.43)';ctx.beginPath();ctx.ellipse(-19,-66,7,4,0,0,Math.PI*2);ctx.ellipse(19,-66,7,4,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(190,90,95,.5)';ctx.beginPath();ctx.arc(-20,-66,1.2,0,7);ctx.arc(-16,-65,1.2,0,7);ctx.arc(16,-65,1.2,0,7);ctx.arc(20,-66,1.2,0,7);ctx.fill();
    ctx.strokeStyle='#9b4b55';ctx.fillStyle='#9b4b55';ctx.lineWidth=2.3;
    if(o.mood==='shock'){ctx.beginPath();ctx.ellipse(0,-62,4,5,0,0,Math.PI*2);ctx.fill();}
    else if(o.mood==='sad'){ctx.beginPath();ctx.arc(0,-58,5,1.15*Math.PI,1.85*Math.PI);ctx.stroke();}
    else if(o.mood==='angry'){G.rr(ctx,-4,-65,8,4,2);ctx.fill();}
    else if(o.mood==='sleep'){line(ctx,-3,-62,3,-62);}
    else if(o.mood==='joy'){ctx.beginPath();ctx.arc(0,-65,7,0,Math.PI);ctx.fill();}
    else{ctx.beginPath();ctx.arc(0,-66,6,.12*Math.PI,.88*Math.PI);ctx.stroke();}
    if(o.bow){ctx.fillStyle=o.bow;ctx.beginPath();ctx.moveTo(-22,-98);ctx.lineTo(-35,-107);ctx.lineTo(-32,-91);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-22,-98);ctx.lineTo(-9,-107);ctx.lineTo(-12,-91);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-22,-98,2.7,0,7);ctx.fill();}
    if(o.bandana){ctx.fillStyle=o.bandana;G.rr(ctx,-29,-99,58,7,3);ctx.fill();ctx.beginPath();ctx.moveTo(22,-95);ctx.lineTo(34,-86);ctx.lineTo(23,-87);ctx.closePath();ctx.fill();}
    ctx.restore();
    ctx.restore();
  };
  function line(ctx,x1,y1,x2,y2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  function drawArm(ctx,sx,sy,side,a,shirt,skin){
    const ex=sx+side*Math.sin(a)*19,ey=sy+Math.cos(a)*19;
    ctx.strokeStyle='#704b40';ctx.lineWidth=9;line(ctx,sx,sy,ex,ey);
    ctx.strokeStyle=shirt;ctx.lineWidth=7;line(ctx,sx,sy,ex,ey);
    ctx.fillStyle=skin;ctx.beginPath();ctx.arc(ex,ey,5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#704b40';ctx.lineWidth=1.5;ctx.stroke();
  }
  G.playerLook=(extra={})=>{const p=(G.state&&G.state.player)||G.draftPlayer||{gender:'male'};return Object.assign({gender:p.gender,skin:p.skin,hair:p.hair,shirt:p.gender==='female'?'#ec4899':'#3b82f6'},extra);};
})();