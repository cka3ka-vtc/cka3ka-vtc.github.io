import { CONFIG } from '../config.js';

function initCtaParticles() {
  const container = document.getElementById('ctaParticles');
  if (!container) return;
  for (let i = 0; i < CONFIG.ctaParticleCount; i++) {
    const p = document.createElement('div');
    p.className = 'cta-particle';
    p.style.left = (Math.random() * 100) + '%';
    p.style.animationDuration = (12 + Math.random() * 14) + 's';
    p.style.animationDelay = (Math.random() * -18) + 's';
    const size = 2 + Math.random() * 2;
    p.style.width = size + 'px';
    p.style.height = size + 'px';
    container.appendChild(p);
  }
}

function initTagline() {
  const els = document.querySelectorAll('[data-tagline]');
  if (els.length === 0) return;
  let idx = 0;

  setInterval(() => {
    idx = (idx + 1) % CONFIG.taglines.length;
    els.forEach(el => el.classList.add('fading'));
    setTimeout(() => {
      els.forEach(el => {
        el.textContent = CONFIG.taglines[idx];
        el.classList.remove('fading');
      });
    }, 350);
  }, CONFIG.taglineInterval);
}

function initBrandParticles() {
  document.querySelectorAll('.brand').forEach(brand => {
    brand.addEventListener('click', (e) => {
      const rect = brand.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      for (let i = 0; i < 8; i++) {
        const p = document.createElement('span');
        p.className = 'brand-particle';
        const angle = (i / 8) * Math.PI * 2;
        const dist = 25 + Math.random() * 25;
        p.style.setProperty('--dx', (Math.cos(angle) * dist) + 'px');
        p.style.setProperty('--dy', (Math.sin(angle) * dist) + 'px');
        p.style.left = x + 'px';
        p.style.top = y + 'px';
        brand.appendChild(p);
        setTimeout(() => p.remove(), 800);
      }
    });
  });
}

function initRipple() {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.width = size + 'px';
      ripple.style.height = size + 'px';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });
}

function initInteractivity() {
  const fine = window.matchMedia('(pointer: fine)').matches;
  if (!fine) return;

  const hero = document.querySelector('.hero');
  const heroInner = document.querySelector('.hero-inner');
  if (hero && heroInner) {
    hero.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 10;
      const y = (e.clientY / window.innerHeight - 0.5) * 10;
      heroInner.style.transform = `translate(${x}px, ${y}px)`;
    });
    hero.addEventListener('mouseleave', () => {
      heroInner.style.transform = '';
    });
  }

  const aboutQuote = document.getElementById('aboutQuote');
  if (aboutQuote) {
    aboutQuote.addEventListener('mousemove', (e) => {
      const rect = aboutQuote.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      aboutQuote.style.transform =
        `perspective(900px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg)`;
    });
    aboutQuote.addEventListener('mouseleave', () => {
      aboutQuote.style.transform = '';
    });
  }

  document.querySelectorAll('.about-feature').forEach(feature => {
    feature.addEventListener('mousemove', e => {
      const rect = feature.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      feature.style.setProperty('--mx', x + 'px');
      feature.style.setProperty('--my', y + 'px');
    });
  });

  document.querySelectorAll('.faq details').forEach(details => {
    details.addEventListener('mousemove', e => {
      const rect = details.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      details.style.setProperty('--mx', x + 'px');
      details.style.setProperty('--my', y + 'px');
    });
  });

  const ctaBlock = document.getElementById('ctaBlock');
  if (ctaBlock) {
    ctaBlock.addEventListener('mousemove', (e) => {
      const rect = ctaBlock.getBoundingClientRect();
      ctaBlock.style.setProperty('--cta-mx', (e.clientX - rect.left) + 'px');
      ctaBlock.style.setProperty('--cta-my', (e.clientY - rect.top) + 'px');
    });
  }

  document.querySelectorAll('.socials').forEach(group => {
    group.addEventListener('mouseenter', () => {
      group.querySelectorAll('a').forEach((a, i) => {
        setTimeout(() => {
          a.style.transform = 'translateY(-2px)';
          setTimeout(() => { a.style.transform = ''; }, 200);
        }, i * 50);
      });
    });
  });
}

export function initDecorations() {
  initCtaParticles();
  initTagline();
  initBrandParticles();
  initRipple();
  initInteractivity();
}