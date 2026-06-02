(() => {
  const canvas = document.getElementById('confetti');
  const ctx = canvas.getContext('2d');
  const colors = ['#FF5A5F', '#FFB347', '#FFE066', '#4DD0E1', '#B388FF', '#7BD389', '#FFB3C7'];
  const shapes = ['rect', 'circle', 'triangle'];

  let dpr = Math.max(1, window.devicePixelRatio || 1);
  let particles = [];
  let running = false;

  function resize() {
    dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function spawnBurst(x, y, count) {
    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(4, 11);
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - rand(2, 5),
        gravity: rand(0.18, 0.28),
        drag: rand(0.985, 0.995),
        size: rand(6, 12),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.25, 0.25),
        color: pick(colors),
        shape: pick(shapes),
        life: rand(140, 220)
      });
    }
  }

  function spawnRain(count) {
    const w = window.innerWidth;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: rand(0, w),
        y: rand(-window.innerHeight, -10),
        vx: rand(-1.2, 1.2),
        vy: rand(2, 5),
        gravity: rand(0.05, 0.1),
        drag: 0.999,
        size: rand(6, 11),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.2, 0.2),
        color: pick(colors),
        shape: pick(shapes),
        life: rand(260, 420)
      });
    }
  }

  function drawShape(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.shape === 'rect') {
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
    } else if (p.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -p.size / 1.6);
      ctx.lineTo(p.size / 1.8, p.size / 2);
      ctx.lineTo(-p.size / 1.8, p.size / 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 1;
      drawShape(p);
      if (p.life <= 0 || p.y > window.innerHeight + 40) {
        particles.splice(i, 1);
      }
    }
    if (particles.length > 0) {
      requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }

  function start() {
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  }

  function celebrate() {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    spawnBurst(cx, cy, 140);
    spawnBurst(window.innerWidth * 0.2, window.innerHeight * 0.4, 70);
    spawnBurst(window.innerWidth * 0.8, window.innerHeight * 0.4, 70);
    spawnRain(80);
    start();
  }

  window.addEventListener('resize', resize);
  resize();

  // initial celebration after a tiny delay so layout settles
  setTimeout(celebrate, 250);

  document.getElementById('again').addEventListener('click', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 120);
    spawnRain(60);
    start();
  });

  // a little extra: click anywhere on the page for a small burst
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest('#again')) return;
    spawnBurst(e.clientX, e.clientY, 40);
    start();
  });
})();
