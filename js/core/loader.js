import { startAll } from '../main.js';

const VISITED_KEY = 'cka3ka-visited';

function whenFontsReady(fn) {
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fn).catch(fn);
  } else {
    fn();
  }
}

export function initLoader() {
  const loader = document.getElementById('loader');
  const isRepeat = localStorage.getItem(VISITED_KEY) === '1';

  if (isRepeat) {
    loader.classList.add('done');
    document.body.style.overflow = '';
    whenFontsReady(() => setTimeout(startAll, 50));
    return;
  }

  document.body.style.overflow = 'hidden';

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('done');
      document.body.style.overflow = '';
      localStorage.setItem(VISITED_KEY, '1');
      whenFontsReady(() => setTimeout(startAll, 150));
    }, 1600);
  });
}