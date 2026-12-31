import { initLoader } from './core/loader.js';
import { startObservers } from './core/observers.js';
import { initNav } from './core/nav.js';
import { initHero, startHeroBrand } from './features/hero.js';
import { initConvoy } from './features/convoy.js'; 
import { initFaq } from './features/faq.js';
import { initFerries } from './features/ferries.js';
import { initDecorations } from './features/decorations.js';
import { initFooterAge } from './features/footerAge.js';
import { initNewYear } from './features/newYear.js';

export function startAll() {
  startObservers();
  startHeroBrand();
}

function initImmediate() {
  document.getElementById('currentYear').textContent = new Date().getFullYear();
  initNewYear();
  initNav();
  initHero();
  initConvoy();
  initFaq();
  initFerries();
  initDecorations();
  initFooterAge();
}

initImmediate();
initLoader();
