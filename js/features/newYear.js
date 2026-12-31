import { CONFIG } from '../config.js';

const FORCE_NEW_YEAR = false;

export function isNewYearSeason(date = new Date()) {
  if (FORCE_NEW_YEAR) return true;

  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('ny') === '1') return true;
    if (params.get('ny') === '0') return false;
  }

  const month = date.getMonth(); // 11 = декабрь, 0 = январь
  const day = date.getDate();

  // Строго с 15 декабря по 15 января включительно
  return (month === 11 && day >= 15) || (month === 0 && day <= 15);
}

function getHolidayYear(date = new Date()) {
  return date.getMonth() === 11 ? date.getFullYear() + 1 : date.getFullYear();
}

/* 1. Цветная гирлянда под шапкой */
function createGarland() {
  const nav = document.getElementById('nav');
  if (!nav || document.querySelector('.ny-garland')) return;

  const garland = document.createElement('div');
  garland.className = 'ny-garland';
  garland.setAttribute('aria-hidden', 'true');

  const count = Math.max(12, Math.floor(window.innerWidth / 54));
  for (let i = 0; i < count; i++) {
    const bulb = document.createElement('span');
    bulb.className = 'ny-bulb';
    bulb.style.animationDelay = `${(i * 0.28) % 2.2}s`;
    garland.appendChild(bulb);
  }

  nav.insertAdjacentElement('afterend', garland);
}

/* 2. Плавные сугробы во всю ширину блока */
const SNOW_SHAPES = [
  '<svg viewBox="0 0 400 20" preserveAspectRatio="none"><defs><linearGradient id="nySnowG1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="65%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient></defs><path d="M4,2 Q25,0 60,0 L340,0 Q375,0 396,2 C390,9 370,15 340,12 C308,9 280,5 245,9 C210,13 180,15 145,10 C110,5 80,6 48,12 C24,16 10,9 4,2 Z" fill="url(#nySnowG1)"/></svg>',
  '<svg viewBox="0 0 400 20" preserveAspectRatio="none"><defs><linearGradient id="nySnowG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="65%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient></defs><path d="M4,2 Q25,0 60,0 L340,0 Q375,0 396,2 C388,10 364,14 332,10 C300,6 270,13 235,15 C200,17 170,8 135,9 C100,10 68,16 36,12 C18,10 8,7 4,2 Z" fill="url(#nySnowG2)"/></svg>',
  '<svg viewBox="0 0 400 20" preserveAspectRatio="none"><defs><linearGradient id="nySnowG3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="65%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient></defs><path d="M4,2 Q25,0 60,0 L340,0 Q375,0 396,2 C386,11 355,16 320,12 C285,8 250,6 215,11 C180,16 145,15 110,10 C75,5 42,8 18,12 C10,13 6,7 4,2 Z" fill="url(#nySnowG3)"/></svg>'
];

let shapeCounter = 0;

function applySnowToElements() {
  const targets = document.querySelectorAll(
    '.hero-meta, .convoy-mini-card, .about-feature, #cta > .container'
  );

  targets.forEach((el) => {
    if (el.dataset.nySnowApplied) return;
    el.dataset.nySnowApplied = '1';

    const cap = document.createElement('div');
    cap.className = 'ny-snow-cap';
    cap.setAttribute('aria-hidden', 'true');
    cap.innerHTML = SNOW_SHAPES[shapeCounter % SNOW_SHAPES.length];
    shapeCounter++;
    el.appendChild(cap);
  });
}

function initSnowCapsObserver() {
  applySnowToElements();

  const observer = new MutationObserver(() => {
    applySnowToElements();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

/* 3. Отрисовка резной шестилучевой снежинки */
function drawSnowflake(ctx, x, y, r, angle, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = Math.max(1, r * 0.16);
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.28, -r * 0.78);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.28, -r * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}

/* 4. Плавные падающие снежинки */
function initSnowfall() {
  if (document.getElementById('nySnowCanvas')) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'nySnowCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let W = 0, H = 0, DPR = 1;
  const flakes = [];
  const COUNT = window.innerWidth < 640 ? 20 : 38;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  for (let i = 0; i < COUNT; i++) {
    const isCrystal = i % 3 === 0;
    flakes.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: isCrystal ? (4.5 + Math.random() * 4.5) : (1.6 + Math.random() * 2.4),
      vy: 20 + Math.random() * 32,
      drift: Math.random() * Math.PI * 2,
      driftSpeed: 0.65 + Math.random() * 0.95,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.1,
      alpha: 0.32 + Math.random() * 0.5,
      isCrystal
    });
  }

  let last = performance.now();
  function loop(now) {
    if (!document.hidden) {
      const dt = Math.min((now - last) / 1000, 0.05);
      ctx.clearRect(0, 0, W, H);

      for (const f of flakes) {
        f.y += f.vy * dt;
        f.drift += f.driftSpeed * dt;
        f.x += Math.sin(f.drift) * 16 * dt;
        f.rot += f.rotSpeed * dt;

        if (f.y > H + 14) {
          f.y = -14;
          f.x = Math.random() * W;
        }
        if (f.x > W + 14) f.x = -14;
        else if (f.x < -14) f.x = W + 14;

        if (f.isCrystal) {
          drawSnowflake(ctx, f.x, f.y, f.r, f.rot, f.alpha);
        } else {
          ctx.globalAlpha = f.alpha;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    last = now;
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}

export function initNewYear() {
  const now = new Date();
  if (!isNewYearSeason(now)) return;

  const holidayYear = getHolidayYear(now);
  document.documentElement.classList.add('theme-newyear');

  CONFIG.taglines = [
    `с новым ${holidayYear} годом!`,
    'зимний рейс открыт',
    'вместе в новый год',
    'снег на трассе',
    'новогодняя сказка',
    'тёплых рейсов в пути'
  ];

  const taglineEl = document.querySelector('[data-tagline]');
  if (taglineEl) taglineEl.textContent = CONFIG.taglines[0];

  const loaderMeta = document.querySelector('.loader-meta');
  if (loaderMeta) loaderMeta.textContent = 'Прогрев зимнего двигателя';

  createGarland();
  initSnowCapsObserver();
  initSnowfall();
}
