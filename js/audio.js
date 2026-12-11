/* Lucky Castaway - soft, sunny, original island-pop soundtrack + sound effects */
(function () {
  const G=window.G;
  let ac=null, master=null, musicTimer=null, nextAt=0, step=0;
  let musicOn=true;
  function ctx(){
    if(!ac){
      try{
        ac=new (window.AudioContext||window.webkitAudioContext)();
        master=ac.createGain(); master.gain.value=.58; master.connect(ac.destination);
      }catch(e){return null;}
    }
    if(ac.state==='suspended')ac.resume();
    return ac;
  }
  function out(){const a=ctx();return a?master:null;}
  function tone(freq,dur,type='sine',vol=.09,slide=0,delay=0){
    const a=ctx();if(!a)return;const t=a.currentTime+delay;
    const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);
    if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g).connect(master);o.start(t);o.stop(t+dur+.03);
  }
  function note(midi,at,dur,vol,wave='sine'){
    const a=ctx();if(!a)return;const o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();
    o.type=wave;o.frequency.setValueAtTime(440*Math.pow(2,(midi-69)/12),at);
    f.type='lowpass';f.frequency.value=wave==='triangle'?2600:1900;
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+dur);
    o.connect(f).connect(g).connect(master);o.start(at);o.stop(at+dur+.04);
  }
  // A cheerful C-major island groove: rounded mallet melody, warm ukulele-like chord plucks and gentle bass.
  const melody=[72,76,79,84,79,76,74,76,79,83,86,83,79,76,74,72,72,76,79,84,86,84,79,76,74,77,81,84,81,77,76,72];
  const chords=[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]];
  function pluck(m,at,vol=.025,dur=.28){
    note(m,at,dur,vol,'triangle');
    note(m+12,at+.012,dur*.45,vol*.19,'sine');
  }
  function schedule(){
    const a=ctx();if(!a||!musicOn||(G.state&&G.state.settings&&G.state.settings.mute))return;
    const beat=.29;
    while(nextAt<a.currentTime+.24){
      const n=step%32, chord=chords[Math.floor(n/8)%4];
      // Soft offbeat melody with little gaps so it feels breezy, not like an alarm.
      if(n%4!==3)pluck(melody[n],nextAt,.022,.30);
      if(n%8===0){
        chord.forEach((m,i)=>pluck(m+12,nextAt+i*.025,.010,.42));
        note(chord[0]-12,nextAt,.62,.032,'sine');
      }
      // A quiet, rounded beat every other pulse.
      if(n%2===1)note(chord[1],nextAt,.10,.006,'sine');
      nextAt+=beat;step++;
    }
  }
  function startMusic(){
    const a=ctx();if(!a||!musicOn)return;
    if(!musicTimer){nextAt=a.currentTime+.12;musicTimer=setInterval(schedule,100);}
  }
  function stopMusic(){if(musicTimer)clearInterval(musicTimer);musicTimer=null;}
  G.startMusic=startMusic;
  G.stopMusic=stopMusic;
  G.setMusicEnabled=(enabled)=>{musicOn=!!enabled;if(musicOn)startMusic();else stopMusic();};
  const S={
    tap:()=>tone(740,.055,'sine',.035,90),
    plant:()=>{tone(420,.10,'sine',.055,-80);tone(620,.12,'sine',.035,0,.06);},
    harvest:()=>{tone(660,.09,'sine',.045);tone(880,.13,'sine',.04,0,.07);},
    coin:()=>{tone(988,.07,'sine',.045);tone(1319,.12,'sine',.035,0,.06);},
    cook:()=>{tone(520,.08,'sine',.025);tone(620,.08,'sine',.02,0,.1);},
    ding:()=>{tone(1047,.18,'sine',.055);tone(1319,.22,'sine',.035,0,.07);},
    levelup:()=>[523,659,784,988].forEach((f,i)=>tone(f,.17,'sine',.045,0,i*.09)),
    error:()=>tone(260,.12,'sine',.035,-35),
    splash:()=>{tone(660,.12,'sine',.025,-240);tone(440,.16,'sine',.02,-130,.04);},
    thunder:()=>tone(95,.7,'sine',.08,-40),
    slam:()=>tone(120,.22,'triangle',.07,-45),
    jackpot:()=>[523,659,784,988,1175].forEach((f,i)=>tone(f,.18,'sine',.045,0,i*.07)),
    pop:()=>tone(520,.07,'sine',.045,300),
    quest:()=>{tone(784,.11,'sine',.04);tone(988,.15,'sine',.035,0,.09);},
    crash:()=>tone(85,.5,'triangle',.10,-30),
    water:()=>{tone(740,.12,'sine',.035,-260);tone(520,.18,'sine',.025,-160,.08);},
    fishing:()=>{tone(330,.18,'triangle',.04,110);tone(520,.12,'sine',.03,0,.12);},
    catch:()=>{tone(880,.08,'sine',.05);tone(1175,.13,'sine',.045,0,.07);tone(1568,.16,'sine',.025,0,.13);},
    feed:()=>{tone(390,.08,'sine',.03,80);tone(590,.11,'sine',.035,0,.08);},
    serve:()=>{tone(660,.08,'triangle',.035);tone(880,.12,'sine',.045,0,.07);},
    cookDone:()=>{tone(523,.10,'sine',.04);tone(659,.10,'sine',.04,0,.08);tone(784,.16,'sine',.04,0,.16);},
    collect:()=>{tone(520,.07,'sine',.035);tone(740,.1,'sine',.04,0,.06);}
  };
  G.sfx=(name)=>{if(G.state&&G.state.settings&&G.state.settings.mute)return;try{S[name]&&S[name]();}catch(e){}};
  G.unlockAudio=()=>{const a=ctx();if(a&&musicOn&&!(G.state&&G.state.settings&&G.state.settings.mute))startMusic();return a;};
  // Browser speech voices are device-provided. Cache them and choose a voice
  // whose name strongly signals the requested gender before using a neutral fallback.
  let voiceList=[];
  const refreshVoices=()=>{try{voiceList=window.speechSynthesis.getVoices()||[];}catch(e){}};
  if('speechSynthesis' in window){
    refreshVoices();
    window.speechSynthesis.onvoiceschanged=refreshVoices;
  }
  const voiceHints={
    female:['samantha','ava','jenny','aria','zira','susan','karen','moira','tessa',' victoria','female','google us english'],
    male:['guy','david','mark','daniel','james','tom','alex','fred','brian','eric','christopher','male','aaron']
  };
  function chooseVoice(gender){
    refreshVoices();
    const english=voiceList.filter(v=>/^en([_-]|$)/i.test(v.lang));
    const pool=english.length?english:voiceList;
    const hints=voiceHints[gender==='female'?'female':'male'];
    let best=null,bestScore=-1;
    for(const v of pool){
      const name=(v.name||'').toLowerCase();
      let score=0;
      hints.forEach((hint,i)=>{if(name.includes(hint.trim()))score=Math.max(score,100-i);});
      if(/natural|neural|premium|enhanced/.test(name))score+=12;
      if(/online|google/.test(name))score+=4;
      if(v.lang&&/^en-US/i.test(v.lang))score+=5;
      if(v.default)score+=1;
      if(score>bestScore){best=v;bestScore=score;}
    }
    return best;
  }
  G.speak=(message,opts={})=>{
    if(!G.state||!G.state.settings||!G.state.settings.voice||!('speechSynthesis' in window)||!message)return;
    try{
      const synth=window.speechSynthesis;
      synth.cancel();
      const gender=opts.gender==='female'?'female':'male';
      const u=new SpeechSynthesisUtterance(String(message).slice(0,180));
      u.lang='en-US';
      u.rate=opts.rate||(gender==='female'?.92:.90);
      u.pitch=opts.pitch||(gender==='female'?1.12:.91);
      u.volume=.9;
      const selected=chooseVoice(gender);
      if(selected){u.voice=selected;u.lang=selected.lang||'en-US';}
      synth.speak(u);
    }catch(e){}
  };
})();