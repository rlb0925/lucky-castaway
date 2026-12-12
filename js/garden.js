/* Lucky Castaway - island garden editor and decoration placement */
(function(){
  const G=window.G,D=G.DATA;
  const Garden=G.Garden={
    editing:false,placingId:null,drag:null,preview:null,
    actions(){
      const a=[{icon:this.editing?'✅':'🧰',label:this.editing?'Finish Editing':'Edit Island',f:()=>this.toggle()},
        {icon:'🛍️',label:'Decoration Shop',f:()=>G.ui.islandDecorShop()}];
      if(this.placingId)a.push({icon:'✖️',label:'Cancel Placement',f:()=>this.cancelPlace()});
      return a;
    },
    toggle(){this.editing=!this.editing;this.drag=null;this.preview=null;G.ui.refresh();G.save();G.ui.toast(this.editing?'Edit mode: drag decorations to move them.':'Island layout saved!');},
    beginPlace(id){this.editing=true;this.placingId=id;this.drag=null;this.preview=null;G.ui.close();G.ui.refresh();G.ui.toast('Drag onto an open patch of land to place your '+(D.islandDecor.find(x=>x.id===id)||{}).name+'.');},
    cancelPlace(){this.placingId=null;this.drag=null;this.preview=null;G.ui.refresh();G.save();},
    tileAt(sx,sy){const w=G.Farm.toWorld(sx,sy);return G.Farm.worldTile(w.x,w.y);},
    pointerDown(sx,sy){
      if(!this.editing)return false;
      const items=G.state.islandDecorations;let hit=-1;
      for(let n=items.length-1;n>=0;n--){
        const wx=(items[n].i-items[n].j)*32,wy=(items[n].i+items[n].j-8)*16,p=G.Farm.toScreen(wx,wy);
        if(Math.hypot(sx-p.x,sy-(p.y-10*G.Farm.cam.zoom))<22*G.Farm.cam.zoom+10){hit=n;break;}
      }
      if(this.placingId){this.drag={type:'new',id:this.placingId,index:-1};this.preview=this.tileAt(sx,sy);return true;}
      if(hit>=0){this.drag={type:'move',index:hit};this.preview=this.tileAt(sx,sy);return true;}
      this.drag={type:'empty'};this.preview=this.tileAt(sx,sy);return true;
    },
    pointerMove(sx,sy,moved){if(this.editing&&this.drag)this.preview=this.tileAt(sx,sy);},
    pointerUp(sx,sy,moved){
      if(!this.editing||!this.drag)return;
      const drag=this.drag;this.drag=null;const tile=this.tileAt(sx,sy);
      if(drag.type==='empty'){this.preview=null;return;}
      if(drag.type==='move'&&!moved){this.preview=null;G.ui.decorItemMenu(drag.index);return;}
      if(drag.type==='new'||drag.type==='move'){
        const ignore=drag.type==='move'?drag.index:-1;
        if(G.Farm.canPlaceDecoration(tile.i,tile.j,ignore)){
          if(drag.type==='new'){
            const inv=G.state.decorInventory;
            if((inv[drag.id]||0)>0){inv[drag.id]--;G.state.islandDecorations.push({id:drag.id,i:tile.i,j:tile.j});this.placingId=null;G.sfx('coin');G.fx.sparkle(sx,sy,10);G.ui.toast('Decoration placed! ✨');}
          }else{G.state.islandDecorations[drag.index].i=tile.i;G.state.islandDecorations[drag.index].j=tile.j;G.sfx('tap');G.ui.toast('Moved!');}
          G.save();G.ui.refresh();
        }else G.ui.toast('Choose an open patch of grass or sand, away from buildings and plots.');
      }
      this.preview=null;
    },
    tap(sx,sy){
      const items=G.state.islandDecorations;
      for(let n=items.length-1;n>=0;n--){
        const p=G.Farm.toScreen((items[n].i-items[n].j)*32,(items[n].i+items[n].j-8)*16);
        if(Math.hypot(sx-p.x,sy-(p.y-10*G.Farm.cam.zoom))<24*G.Farm.cam.zoom+8){G.ui.decorItemMenu(n);return;}
      }
    },
    buy(id){
      const item=D.islandDecor.find(x=>x.id===id);if(!item)return;
      if(G.state.level<item.level)return G.ui.toast(item.name+' unlocks at level '+item.level+'.');
      if(!G.spendCoins(item.cost))return;
      G.state.decorInventory[id]=(G.state.decorInventory[id]||0)+1;G.track('buy','islandDecor',1);G.save();this.beginPlace(id);
    },
    pickup(index){
      const item=G.state.islandDecorations[index];if(!item)return;
      G.state.decorInventory[item.id]=(G.state.decorInventory[item.id]||0)+1;
      G.state.islandDecorations.splice(index,1);G.save();G.ui.refresh();G.ui.toast('Returned to decoration storage.');
    },
    drawItem(ctx,item,index,z,t){
      const def=D.islandDecor.find(x=>x.id===item.id);if(!def)return;
      const p=G.Farm.toScreen((item.i-item.j)*32,(item.i+item.j-8)*16);
      ctx.save();ctx.fillStyle='rgba(30,48,29,.18)';ctx.beginPath();ctx.ellipse(p.x,p.y+4*z,13*z,5*z,0,0,Math.PI*2);ctx.fill();
      G.drawEmoji(ctx,def.icon,p.x,p.y-8*z,def.size*z,{alpha:1});
      if(this.editing&&this.drag&&this.drag.type==='move'&&this.drag.index===index){ctx.strokeStyle='#fff2a8';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y-8*z,20*z,18*z,0,0,Math.PI*2);ctx.stroke();}
      ctx.restore();
    },
    drawOverlay(ctx,z){
      if(!this.editing)return;
      if(this.preview){
        const p=G.Farm.toScreen((this.preview.i-this.preview.j)*32,(this.preview.i+this.preview.j-8)*16);
        const ok=G.Farm.canPlaceDecoration(this.preview.i,this.preview.j,this.drag&&this.drag.type==='move'?this.drag.index:-1);
        ctx.save();ctx.globalAlpha=.8;ctx.strokeStyle=ok?'#dcfce7':'#fecaca';ctx.fillStyle=ok?'rgba(74,222,128,.15)':'rgba(248,113,113,.16)';ctx.lineWidth=2;
        ctx.beginPath();ctx.ellipse(p.x,p.y,18*z,10*z,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();
      }
      G.outlinedText(ctx,this.placingId?'Drag to place decoration':'EDIT MODE · Drag items to move',G.main.w/2,118,13,'#fff');
    }
  };
})();