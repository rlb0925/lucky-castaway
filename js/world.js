/* Lucky Castaway - living world clock, tropical seasons and weather. */
(function () {
  const G = window.G;
  const World = (G.World = {});
  const DAY_SECONDS = 720; // one complete island day lasts twelve real minutes
  const SEASON_DAYS = 12;
  const seasons = [
    { name: 'Bloom', icon: '🌺', tint: 'rgba(244,190,210,.035)', particle: 'petal' },
    { name: 'Sun', icon: '☀️', tint: 'rgba(255,207,112,.045)', particle: 'glint' },
    { name: 'Monsoon', icon: '🌧️', tint: 'rgba(105,160,184,.055)', particle: 'rain' },
    { name: 'Harvest', icon: '🍂', tint: 'rgba(222,164,83,.045)', particle: 'leaf' },
  ];
  const weatherNames = {
    clear: 'Clear skies', cloudy: 'Cloudy', rain: 'Rain', storm: 'Thunderstorm'
  };
  const weatherIcons = { clear: '☀️', cloudy: '☁️', rain: '🌦️', storm: '⛈️' };
  const particles = [];
  let lightning = 0;
  let nextLightning = 0;
  let elapsedForParticles = 0;

  function data() {
    if (!G.state) return { elapsed: 0, weather: 'clear', weatherTimer: 135 };
    if (!G.state.world) G.state.world = { elapsed: 0, weather: 'clear', weatherTimer: 135 };
    return G.state.world;
  }
  function seasonFor(day) { return seasons[Math.floor((day - 1) / SEASON_DAYS) % seasons.length]; }
  function clockParts() {
    const w = data();
    const day = Math.floor(w.elapsed / DAY_SECONDS) + 1;
    const phase = (w.elapsed % DAY_SECONDS) / DAY_SECONDS;
    const totalMinutes = (6 * 60 + Math.floor(phase * 1440)) % 1440;
    const hour = Math.floor(totalMinutes / 60), minute = totalMinutes % 60;
    const suffix = hour >= 12 ? 'PM' : 'AM';
    const shownHour = hour % 12 || 12;
    return { day, hour, minute, phase, season: seasonFor(day) };
  }
  World.display = () => {
    const c = clockParts(), w = data();
    return {
      day: c.day,
      time: String(c.hour % 12 || 12).padStart(2, '0') + ':' + String(c.minute).padStart(2, '0') + ' ' + (c.hour >= 12 ? 'PM' : 'AM'),
      season: c.season.name,
      weather: weatherIcons[w.weather] + ' ' + weatherNames[w.weather]
    };
  };
  function chooseWeather(previous) {
    const roll = Math.random();
    let next = roll < .48 ? 'clear' : roll < .72 ? 'cloudy' : roll < .94 ? 'rain' : 'storm';
    if (next === previous && Math.random() < .55) next = next === 'clear' ? 'cloudy' : 'clear';
    return next;
  }
  World.update = (dt) => {
    const w = data();
    w.elapsed = Math.max(0, Number(w.elapsed) || 0) + dt;
    w.weatherTimer = (Number(w.weatherTimer) || 0) - dt;
    if (w.weatherTimer <= 0) {
      w.weather = chooseWeather(w.weather);
      w.weatherTimer = 105 + Math.random() * 150;
    }
    const weather = w.weather;
    const maxRain = G.lowPower ? 34 : 76;
    if (weather === 'rain' || weather === 'storm') {
      const rate = weather === 'storm' ? 22 : 13;
      elapsedForParticles += dt * rate;
      while (elapsedForParticles >= 1 && particles.length < maxRain) {
        elapsedForParticles -= 1;
        particles.push({ x: Math.random() * (G.main ? G.main.w : 800), y: -12 - Math.random() * 80, speed: 270 + Math.random() * 190, drift: 42 + Math.random() * 38, length: 7 + Math.random() * 9 });
      }
    } else {
      particles.length = 0;
      elapsedForParticles = 0;
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += (p.drift + (weather === 'storm' ? 95 : 0)) * dt;
      p.y += p.speed * dt;
      if (p.y > (G.main ? G.main.h : 700) + 20 || p.x > (G.main ? G.main.w : 800) + 30) particles.splice(i, 1);
    }
    if (weather === 'storm') {
      nextLightning -= dt;
      if (nextLightning <= 0) { lightning = .12 + Math.random() * .12; nextLightning = 7 + Math.random() * 13; }
    }
    lightning = Math.max(0, lightning - dt);
  };
  World.drawOverlay = (ctx, w, h) => {
    const c = clockParts(), world = data(), season = c.season;
    const hour = c.hour + c.minute / 60;
    let night = hour < 5 ? .58 : hour < 7 ? .58 * (7 - hour) / 2 : hour < 18 ? 0 : hour < 20.5 ? .58 * (hour - 18) / 2.5 : .58;
    const dusk = hour >= 17 && hour <= 20.5 ? Math.max(0, 1 - Math.abs(hour - 18.8) / 1.8) : hour >= 5 && hour <= 7 ? Math.max(0, 1 - Math.abs(hour - 6) / 1) : 0;
    ctx.save();
    if (season.tint !== 'rgba(0,0,0,0)') { ctx.fillStyle = season.tint; ctx.fillRect(0, 0, w, h); }
    if (dusk > 0) {
      const glow = ctx.createLinearGradient(0, 0, 0, h);
      glow.addColorStop(0, 'rgba(255,151,104,' + (.12 * dusk) + ')');
      glow.addColorStop(.56, 'rgba(245,139,111,' + (.055 * dusk) + ')');
      glow.addColorStop(1, 'rgba(44,51,93,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    }
    if (night > 0) {
      ctx.fillStyle = 'rgba(10,20,55,' + night + ')'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.globalAlpha = Math.min(.9, night * 1.3);
      for (let i = 0; i < 22; i++) {
        const x = ((i * 127.7) % w), y = 12 + ((i * 43.3) % Math.max(70, h * .32));
        const twinkle = .45 + .55 * Math.sin(world.elapsed * 2 + i * 1.8);
        ctx.fillStyle = '#f7f2d0'; ctx.globalAlpha = twinkle * night;
        ctx.beginPath(); ctx.arc(x, y, i % 5 === 0 ? 1.5 : .85, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (world.weather === 'cloudy' || world.weather === 'rain' || world.weather === 'storm') {
      const cloudAlpha = world.weather === 'cloudy' ? .13 : world.weather === 'rain' ? .19 : .26;
      const cloud = ctx.createLinearGradient(0, 0, 0, h * .58);
      cloud.addColorStop(0, 'rgba(47,67,83,' + cloudAlpha + ')');
      cloud.addColorStop(1, 'rgba(47,67,83,0)');
      ctx.fillStyle = cloud; ctx.fillRect(0, 0, w, h * .58);
      for (let i = 0; i < 4; i++) {
        const x = ((i * (w / 3) + world.elapsed * (world.weather === 'storm' ? 8 : 3)) % (w + 180)) - 90;
        const y = h * (.08 + (i % 3) * .055);
        ctx.globalAlpha = cloudAlpha * 1.6; ctx.fillStyle = '#e4edf0';
        ctx.beginPath(); ctx.ellipse(x, y, 48, 11, 0, 0, Math.PI * 2);
        ctx.ellipse(x + 23, y - 5, 28, 14, 0, 0, Math.PI * 2);
        ctx.ellipse(x - 24, y - 3, 25, 10, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (world.weather === 'rain' || world.weather === 'storm') {
      ctx.strokeStyle = world.weather === 'storm' ? 'rgba(210,229,239,.42)' : 'rgba(222,243,249,.34)';
      ctx.lineWidth = world.weather === 'storm' ? 1.25 : .9;
      ctx.beginPath();
      for (const p of particles) { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.length * .32, p.y + p.length); }
      ctx.stroke();
      if (world.weather === 'storm' && lightning > 0) {
        ctx.fillStyle = 'rgba(229,242,255,' + (lightning * 1.9) + ')'; ctx.fillRect(0, 0, w, h);
      }
    }
    if (season.particle === 'petal' || season.particle === 'leaf') {
      const count = G.lowPower ? 5 : 10;
      for (let i = 0; i < count; i++) {
        const x = ((i * 137 + world.elapsed * (season.particle === 'leaf' ? 9 : 5)) % (w + 30)) - 15;
        const y = ((i * 71 + world.elapsed * 10) % (h * .72));
        ctx.save(); ctx.translate(x, y); ctx.rotate(world.elapsed * .7 + i);
        ctx.globalAlpha = .22; ctx.fillStyle = season.particle === 'petal' ? '#f6a9c4' : '#c98d48';
        ctx.beginPath(); ctx.ellipse(0, 0, 3.5, 1.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
    ctx.restore();
  };
})();