let navLinks, burger, toTop;

function openMenu() {
  navLinks.classList.add('open');
  burger.classList.add('on');
  burger.setAttribute('aria-expanded', 'true');
  burger.setAttribute('aria-label', 'Закрыть меню');
  document.body.classList.add('modal-open');
  const firstLink = navLinks.querySelector('a, button');
  if (firstLink) setTimeout(() => firstLink.focus(), 300);
}

function closeMenu(returnFocus) {
  navLinks.classList.remove('open');
  burger.classList.remove('on');
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', 'Открыть меню');
  document.body.classList.remove('modal-open');
  if (returnFocus) burger.focus();
}

function onScroll() {
  const y = window.scrollY;
  toTop.classList.toggle('show', y > 700);

  const sections = document.querySelectorAll('main section[id]');
  let current = '';
  sections.forEach(sec => {
    if (y >= sec.offsetTop - 140) current = sec.id;
  });
  document.querySelectorAll('[data-nav]').forEach(link => {
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      link.classList.toggle('active', href === '#' + current);
    }
  });
}

export function initNav() {
  navLinks = document.getElementById('navLinks');
  burger = document.getElementById('burger');
  toTop = document.getElementById('toTop');
  if (!navLinks || !burger || !toTop) return;

  burger.addEventListener('click', () => {
    if (navLinks.classList.contains('open')) closeMenu(false);
    else openMenu();
  });

  navLinks.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !navLinks.classList.contains('open')) return;
    const focusables = navLinks.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])');
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (!navLinks.classList.contains('open')) return;
    if (navLinks.contains(e.target) || burger.contains(e.target)) return;
    closeMenu(false);
  });

  navLinks.querySelectorAll('a, .nav-ferries').forEach(el => {
    el.addEventListener('click', () => closeMenu(false));
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}