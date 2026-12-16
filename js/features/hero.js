import { CONFIG } from '../config.js';

let heroSpawnBurstFn = null;

function initHeroParticles() {
  const hero = document.getElementById('hero');
  if (!hero) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-particles';
  canvas.setAttribute('aria-hidden', 'true');
  if (hero.firstChild) hero.insertBefore(canvas, hero.firstChild);
  else hero.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let W = 0, H = 0, DPR = 1;

  function resize() {
    const rect = hero.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const particles = [];

  function spawn(x, y) {
    const count = 14 + Math.floor(Math.random() * 8);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 180;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 3,
        life: 0.5 + Math.random() * 0.4,
        age: 0,
        accent: Math.random() < 0.5
      });
    }
  }

  heroSpawnBurstFn = spawn;

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
    }

    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      const t = p.age / p.life;
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = p.accent ? '#00baf9' : '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1 - t * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

function initHeroDots() {
  const container = document.getElementById('heroDots');
  if (!container) return;
  for (let i = 0; i < CONFIG.heroDotCount; i++) {
    const dot = document.createElement('div');
    dot.className = 'hero-dot';
    dot.style.left = (Math.random() * 100) + '%';
    dot.style.animationDuration = (14 + Math.random() * 18) + 's';
    dot.style.animationDelay = (Math.random() * -22) + 's';
    const size = 2 + Math.random() * 3;
    dot.style.width = size + 'px';
    dot.style.height = size + 'px';
    container.appendChild(dot);
  }
}

export function startHeroBrand() {
  const brand = document.querySelector('.hero-brand');
  const word = brand ? brand.querySelector('.hero-brand-word') : null;
  if (!brand || !word) return;

  const letters = word.querySelectorAll('.l');
  if (letters.length === 0) return;

  const wordCenterX = word.offsetWidth / 2;
  const wordCenterY = word.offsetHeight / 2;

  letters.forEach((letter) => {
    const tEl = letter.querySelector('.t');
    if (!tEl) return;
    const cx = letter.offsetLeft + letter.offsetWidth / 2;
    const cy = letter.offsetTop + letter.offsetHeight / 2;
    tEl.style.setProperty('--tx', (wordCenterX - cx) + 'px');
    tEl.style.setProperty('--ty', (wordCenterY - cy) + 'px');
  });

  requestAnimationFrame(() => {
    brand.classList.add('hero-brand--ready');

    const hero = document.getElementById('hero');
    if (!hero) return;
    const heroRect = hero.getBoundingClientRect();

    letters.forEach((letter, i) => {
      const delay = (CONFIG.heroLetterDelays[i] !== undefined ? CONFIG.heroLetterDelays[i] : 0.2) * 1000;
      setTimeout(() => {
        const rect = letter.getBoundingClientRect();
        const x = rect.left + rect.width / 2 - heroRect.left;
        const y = rect.top + rect.height / 2 - heroRect.top;
        if (heroSpawnBurstFn) heroSpawnBurstFn(x, y);
      }, delay);
    });
  });
}

export function initHero() {
  initHeroParticles();
  initHeroDots();
}