/* Lucky Castaway - tiny synth sound effects (no audio files needed) */
(function () {
  const G = window.G;
  let ac = null;
  function ctx() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(freq, dur, type = 'sine', vol = 0.15, slide = 0, delay = 0) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + delay;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol = 0.2, delay = 0, freq = 1200) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + delay;
    const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
    const g = a.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(a.destination);
    src.start(t);
  }
  let musicTimer = null;
  let nextStepAt = 0, musicStep = 0;
  const melody = [76,79,83,88,83,79,76,72,74,79,81,86,81,79,74,71,72,76,79,84,79,76,72,67,69,74,76,81,76,74,69,67];
  const bass = [48,55,52,59,45,52,48,55];
  function musicNote(freq, at, dur, volume, wave) {
    const a=ctx(); if(!a)return; const o=a.createOscillator(),g=a.createGain();
    o.type=wave||'sine'; o.frequency.setValueAtTime(freq,at);
    g.gain.setValueAtTime(.0001,at); g.gain.exponentialRampToValueAtTime(volume,at+.018); g.gain.exponentialRampToValueAtTime(.0001,at+dur);
    o.connect(g).connect(a.destination); o.start(at); o.stop(at+dur+.03);
  }
  function scheduleMusic(){
    const a=ctx(); if(!a||(G.state&&G.state.settings&&G.state.settings.mute))return;
    while(nextStepAt<a.currentTime+.22){
      const step=musicStep%32,n=melody[step];
      musicNote(440*Math.pow(2,(n-69)/12),nextStepAt,.22,.032,'triangle');
      if(step%4===0){const b=bass[Math.floor(step/4)%bass.length];musicNote(440*Math.pow(2,(b-69)/12),nextStepAt,.48,.022,'sine');}
      if(step%2===1){
        const buf=a.createBuffer(1,Math.floor(a.sampleRate*.04),a.sampleRate),d=buf.getChannelData(0);
        for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
        const src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();
        src.buffer=buf;f.type='highpass';f.frequency.value=5200;
        g.gain.setValueAtTime(.0001,nextStepAt);g.gain.exponentialRampToValueAtTime(.007,nextStepAt+.008);g.gain.exponentialRampToValueAtTime(.0001,nextStepAt+.05);
        src.connect(f).connect(g).connect(a.destination);src.start(nextStepAt);
      }
      nextStepAt+=.24;musicStep++;
    }
  }
  function startMusic(){const a=ctx();if(!a)return;if(!musicTimer){nextStepAt=a.currentTime+.08;musicTimer=setInterval(scheduleMusic,90);}}
  G.startMusic=startMusic;
  G.stopMusic=()=>{if(musicTimer)clearInterval(musicTimer);musicTimer=null;};
  G.setMusicEnabled=(enabled)=>{if(enabled)startMusic();else G.stopMusic();};

  const S = {
    tap: () => tone(620, 0.06, 'triangle', 0.07),
    plant: () => { tone(320, 0.12, 'triangle', 0.12, -120); noise(0.12, 0.05, 0, 600); },
    harvest: () => { tone(520, 0.08, 'square', 0.05); tone(780, 0.14, 'square', 0.05, 0, 0.07); },
    coin: () => { tone(988, 0.07, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, 0, 0.07); },
    cook: () => noise(0.35, 0.08, 0, 3000),
    ding: () => { tone(1568, 0.25, 'sine', 0.12); tone(2093, 0.3, 'sine', 0.08, 0, 0.05); },
    levelup: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, 0, i * 0.12)),
    error: () => tone(220, 0.18, 'sawtooth', 0.06, -80),
    splash: () => noise(0.25, 0.1, 0, 2000),
    thunder: () => { noise(1.4, 0.4, 0, 400); noise(0.3, 0.3, 0, 3000); },
    slam: () => { noise(0.35, 0.35, 0, 800); tone(90, 0.35, 'sine', 0.3, -40); },
    jackpot: () => [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.25, 'square', 0.06, 0, i * 0.09)),
    pop: () => tone(380, 0.09, 'sine', 0.12, 420),
    quest: () => { tone(660, 0.12, 'triangle', 0.1); tone(880, 0.2, 'triangle', 0.1, 0, 0.1); },
    crash: () => { noise(1.0, 0.5, 0, 1500); tone(70, 0.8, 'sawtooth', 0.2, -30); },
  };
  G.sfx = (n) => {
    if (G.state && G.state.settings && G.state.settings.mute) return;
    try { S[n] && S[n](); } catch (e) { /* ignore */ }
  };
  G.unlockAudio = () => { const a=ctx(); if(a&&!(G.state&&G.state.settings&&G.state.settings.mute))startMusic(); return a; };
})();
