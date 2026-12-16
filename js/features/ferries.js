import { CONFIG } from '../config.js';

const FERRIES = [
  // Албания
  { country: "Албания", route: "Дуррес ⟷ Анкона", distance: 580 },
  { country: "Албания", route: "Дуррес ⟷ Бари", distance: 225 },

  // Германия
  { country: "Германия", route: "Росток ⟷ Гедсер", distance: 65 },
  { country: "Германия", route: "Росток ⟷ Треллеборг", distance: 180 },
  { country: "Германия", route: "Травемюнде ⟷ Хельсинки", distance: 1256 },
  { country: "Германия", route: "Травемюнде ⟷ Лиепая", distance: 730 },
  { country: "Германия", route: "Травемюнде ⟷ Привалл", distance: 1 },

  // Дания
  { country: "Дания", route: "Гедсер ⟷ Росток", distance: 65 },
  { country: "Дания", route: "Эсбьерг ⟷ Кингстон-апон-Халл (Гримсби)", distance: 615 },
  { country: "Дания", route: "Фредериксхавн ⟷ Гётеборг", distance: 95 },
  { country: "Дания", route: "Хиртсхальс ⟷ Берген", distance: 591 },
  { country: "Дания", route: "Хиртсхальс ⟷ Ставангер", distance: 386 },
  { country: "Дания", route: "Хиртсхальс ⟷ Кристиансанн", distance: 146 },
  { country: "Дания", route: "Хиртсхальс ⟷ Сейдисфьордюр", distance: 1581 },

  // Великобритания
  { country: "Великобритания", route: "Тайн (Ньюкасл-апон-Тайн) ⟷ Эймёйден (Амстердам)", distance: 509 },
  { country: "Великобритания", route: "Кингстон-апон-Халл (Гримсби) ⟷ Эсбьерг", distance: 615 },
  { country: "Великобритания", route: "Кингстон-апон-Халл (Гримсби) ⟷ Европорт (Роттердам)", distance: 370 },
  { country: "Великобритания", route: "Харидж (Филикстоу) ⟷ Европорт (Роттердам)", distance: 207 },
  { country: "Великобритания", route: "Дувр ⟷ Кале", distance: 49 },
  { country: "Великобритания", route: "Фолкстон (Дувр) ⟷ Кале(жд)", distance: 60 },
  { country: "Великобритания", route: "Плимут ⟷ Роскоф", distance: 196 },
  { country: "Великобритания", route: "Плимут ⟷ Бильбао", distance: 842 },
  { country: "Великобритания", route: "Плимут ⟷ Сантандер", distance: 846 },

  // Греция
  { country: "Греция", route: "Игуменица (Янина) ⟷ Бари", distance: 446 },
  { country: "Греция", route: "Игуменица (Янина) ⟷ Анкона", distance: 811 },
  { country: "Греция", route: "Игуменица (Янина) ⟷ Триест", distance: 1026 },
  { country: "Греция", route: "Игуменица (Янина) ⟷ Аргостолион", distance: 246 },
  { country: "Греция", route: "Патры ⟷ Бари", distance: 600 },
  { country: "Греция", route: "Патры ⟷ Анкона", distance: 961 },
  { country: "Греция", route: "Патры ⟷ Триест", distance: 1200 },
  { country: "Греция", route: "Патры ⟷ Аргостолион", distance: 131 },
  { country: "Греция", route: "Ханья ⟷ Пирей (Афины)", distance: 290 },
  { country: "Греция", route: "Ханья ⟷ Каламата", distance: 290 },
  { country: "Греция", route: "Ираклион ⟷ Пирей (Афины)", distance: 320 },
  { country: "Греция", route: "Родос ⟷ Пирей (Афины)", distance: 480 },
  { country: "Греция", route: "Хиос ⟷ Кавала", distance: 350 },
  { country: "Греция", route: "Хиос ⟷ Пирей (Афины)", distance: 290 },
  { country: "Греция", route: "Хиос ⟷ Митилена", distance: 120 },
  { country: "Греция", route: "Митилена ⟷ Кавала", distance: 370 },
  { country: "Греция", route: "Ликсури ⟶ Аргостолион", distance: 6 },

  // Испания
  { country: "Испания", route: "Бильбао ⟷ Плимут", distance: 842 },
  { country: "Испания", route: "Сантандер ⟷ Плимут", distance: 846 },
  { country: "Испания", route: "Барселона ⟷ Порто-Торрес (Сассари)", distance: 578 },
  { country: "Испания", route: "Барселона ⟷ Неаполь", distance: 1050 },
  { country: "Испания", route: "Валенсия ⟷ Палермо", distance: 1250 },

  // Италия
  { country: "Италия", route: "Порто-Торрес (Сассари) ⟷ Аяччо", distance: 135 },
  { country: "Италия", route: "Порто-Торрес (Сассари) ⟷ Барселона", distance: 578 },
  { country: "Италия", route: "Кальяри ⟷ Неаполь", distance: 500 },
  { country: "Италия", route: "Кальяри ⟷ Палермо", distance: 420 },
  { country: "Италия", route: "Мессина ⟷ Вилла-Сан-Джованни", distance: 8 },
  { country: "Италия", route: "Палермо ⟷ Валенсия", distance: 1250 },
  { country: "Италия", route: "Палермо ⟷ Неаполь", distance: 335 },
  { country: "Италия", route: "Неаполь ⟷ Барселона", distance: 1050 },
  { country: "Италия", route: "Триест ⟷ Анкона", distance: 251 },
  { country: "Италия", route: "Триест ⟷ Бари", distance: 735 },
  { country: "Италия", route: "Триест ⟷ Игуменица (Янина)", distance: 1026 },
  { country: "Италия", route: "Триест ⟷ Патры", distance: 1200 },
  { country: "Италия", route: "Анкона ⟷ Сплит", distance: 240 },
  { country: "Италия", route: "Анкона ⟷ Дуррес", distance: 580 },
  { country: "Италия", route: "Анкона ⟷ Игумениция (Янина)", distance: 811 },
  { country: "Италия", route: "Анкона ⟷ Патры", distance: 961 },
  { country: "Италия", route: "Бари ⟷ Дуррес", distance: 225 },
  { country: "Италия", route: "Бари ⟷ Игуменица (Янина)", distance: 446 },
  { country: "Италия", route: "Бари ⟷ Патры", distance: 600 },

  // Нидерланды
  { country: "Нидерланды", route: "Эймёйден (Амстердам) ⟷ Тайн (Ньюкасл-апон-Тайн)", distance: 509 },
  { country: "Нидерланды", route: "Европорт (Роттердам) ⟷ Кингстон-апон-Халл (Гримсби)", distance: 370 },
  { country: "Нидерланды", route: "Европорт (Роттердам) ⟷ Харидж (Филикстоу)", distance: 207 },
  { country: "Нидерланды", route: "Европорт (Роттердам) ⟷ Торлауксхёбн", distance: 2073 },

  // Норвегия
  { country: "Норвегия", route: "Берген ⟷ Хиртсхальс", distance: 591 },
  { country: "Норвегия", route: "Ставангер ⟷ Хиртсхальс", distance: 386 },
  { country: "Норвегия", route: "Кристиансанн ⟷ Хиртсхальс", distance: 146 },
  { country: "Норвегия", route: "Осло ⟷ Фредериксхавн", distance: 291 },
  { country: "Норвегия", route: "Богнес (Будё) ⟷ Скарбергет (Нарвик)", distance: 11 },
  { country: "Норвегия", route: "Свольвер ⟷ Скутвик (Будё)", distance: 41 },
  { country: "Норвегия", route: "Олесун ⟷ Сейдисфьордюр", distance: 1051 },

  // Исландия
  { country: "Исландия", route: "Сейдисфьордюр ⟷ Олесун", distance: 1051 },
  { country: "Исландия", route: "Сейдисфьордюр ⟷ Хиртсхальс", distance: 1581 },
  { country: "Исландия", route: "Торлауксхёбн ⟷ Европорт (Роттердам)", distance: 2073 },
  { country: "Исландия", route: "Стиккисхоульмюр ⟷ Брьяунслайкюр", distance: 60 },

  // Польша
  { country: "Польша", route: "Гдыня (Гданьск) ⟷ Карлскруна", distance: 325 },
  { country: "Польша", route: "Гданьск ⟷ Нюнесхамн", distance: 515 },

  // Финляндия
  { country: "Финляндия", route: "Наантали ⟷ Капельшер", distance: 207 },
  { country: "Финляндия", route: "Хельсинки ⟷ Таллин", distance: 82 },
  { country: "Финляндия", route: "Хельсинки ⟷ Травемюнде", distance: 1256 },
  { country: "Финляндия", route: "Вааса ⟷ Умео", distance: 101 },

  // Франция
  { country: "Франция", route: "Кале ⟷ Дувр", distance: 49 },
  { country: "Франция", route: "Кале(жд) ⟷ Фолкстон (Дувр)", distance: 60 },
  { country: "Франция", route: "Роскоф ⟷ Плимут", distance: 196 },
  { country: "Франция", route: "Марсель ⟷ Барселона", distance: 368 },
  { country: "Франция", route: "Марсель ⟷ Порто-Веккью", distance: 460 },
  { country: "Франция", route: "Аяччо ⟷ Порто-Торрес (Сассари)", distance: 135 },

  // Швеция
  { country: "Швеция", route: "Гётеборг ⟷ Фредериксхавн", distance: 95 },
  { country: "Швеция", route: "Треллеборг ⟷ Росток", distance: 180 },
  { country: "Швеция", route: "Карлскруна ⟷ Гдыня (Гданьск)", distance: 325 },
  { country: "Швеция", route: "Нюнесхамн ⟷ Гданьск", distance: 515 },
  { country: "Швеция", route: "Нюнесхамн ⟷ Вентспилс", distance: 276 },
  { country: "Швеция", route: "Капельшер ⟷ Палдиски", distance: 284 },
  { country: "Швеция", route: "Капельшер ⟷ Наантали", distance: 207 },
  { country: "Швеция", route: "Умео ⟷ Вааса", distance: 101 },

  // Эстония
  { country: "Эстония", route: "Таллин ⟷ Хельсинки", distance: 82 },
  { country: "Эстония", route: "Палдиски ⟷ Капельшер", distance: 284 },

  // Латвия
  { country: "Латвия", route: "Вентспилс ⟷ Нюнесхамн", distance: 276 },
  { country: "Латвия", route: "Лиепая ⟷ Травемюнде", distance: 730 },

  // Хорватия
  { country: "Хорватия", route: "Сплит ⟷ Анкона", distance: 240 }
];

const state = {
  page: 1,
  sort: { key: 'country', dir: 'asc' },
  filter: { search: '', country: '' }
};

let modal, closeBtn, searchInput, countryFilter, sortSelect, resetBtn;
let resultsInfo, tbody, pagination, prevFocus = null;

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderRoute(route) {
  return escapeHtml(route).replace(/(⟷|⟶)/g, '<span class="route-separator">$1</span>');
}

function getFiltered() {
  const q = state.filter.search.trim().toLowerCase();
  const items = FERRIES.filter(f => {
    if (state.filter.country && f.country !== state.filter.country) return false;
    if (q) {
      const hay = `${f.country} ${f.route}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const dir = state.sort.dir === 'asc' ? 1 : -1;
  items.sort((a, b) => {
    if (state.sort.key === 'distance') return (a.distance - b.distance) * dir;
    if (state.sort.key === 'country') return a.country.localeCompare(b.country, 'ru') * dir;
    if (state.sort.key === 'route') return a.route.localeCompare(b.route, 'ru') * dir;
    return 0;
  });

  return items;
}

function renderPagination(totalPages) {
  if (!pagination) return;
  pagination.innerHTML = '';
  if (totalPages <= 1) return;

  const prev = document.createElement('button');
  prev.className = 'page-btn-modal';
  prev.disabled = state.page === 1;
  prev.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
  prev.addEventListener('click', () => {
    if (state.page > 1) { state.page--; render(); }
  });
  pagination.appendChild(prev);

  const maxVisible = 7;
  let start = Math.max(1, state.page - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);

  for (let p = start; p <= end; p++) {
    const btn = document.createElement('button');
    btn.className = 'page-btn-modal' + (p === state.page ? ' active' : '');
    btn.textContent = p;
    btn.addEventListener('click', () => { state.page = p; render(); });
    pagination.appendChild(btn);
  }

  const next = document.createElement('button');
  next.className = 'page-btn-modal';
  next.disabled = state.page === totalPages;
  next.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
  next.addEventListener('click', () => {
    if (state.page < totalPages) { state.page++; render(); }
  });
  pagination.appendChild(next);
}

function render() {
  const filtered = getFiltered();
  const perPage = CONFIG.ferriesPerPage;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  if (state.page > totalPages) state.page = totalPages;

  const start = (state.page - 1) * perPage;
  const pageData = filtered.slice(start, start + perPage);

  if (resultsInfo) {
    resultsInfo.textContent = `Найдено: ${filtered.length} из ${FERRIES.length}`;
  }

  if (!tbody) return;
  if (pageData.length === 0) {
    tbody.innerHTML = '<tr class="modal-empty-row"><td colspan="3">Ничего не найдено</td></tr>';
  } else {
    tbody.innerHTML = pageData.map(f => `
      <tr>
        <td>${escapeHtml(f.country)}</td>
        <td>${renderRoute(f.route)}</td>
        <td class="distance-cell">${f.distance.toLocaleString('ru-RU')} км</td>
      </tr>
    `).join('');
  }

  renderPagination(totalPages);
}

function populateCountryFilter() {
  if (!countryFilter) return;
  const countries = [...new Set(FERRIES.map(f => f.country))].sort((a, b) => a.localeCompare(b, 'ru'));
  countries.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    countryFilter.appendChild(opt);
  });
}

function open() {
  if (!modal) return;
  prevFocus = document.activeElement;
  modal.classList.add('active');
  document.body.classList.add('modal-open');
  render();
  setTimeout(() => searchInput?.focus(), 150);
}

function close() {
  if (!modal) return;
  modal.classList.remove('active');
  document.body.classList.remove('modal-open');
  if (prevFocus) { prevFocus.focus(); prevFocus = null; }
}

export function initFerries() {
  modal = document.getElementById('ferriesModal');
  closeBtn = document.getElementById('closeModalBtn');
  searchInput = document.getElementById('modalSearch');
  countryFilter = document.getElementById('modalCountryFilter');
  sortSelect = document.getElementById('modalSortSelect');
  resetBtn = document.getElementById('modalResetBtn');
  resultsInfo = document.getElementById('modalResultsCount');
  tbody = document.getElementById('modalFerriesBody');
  pagination = document.getElementById('modalPagination');

  const navLink = document.getElementById('ferriesNavLink');
  if (!modal) return;

  populateCountryFilter();

  if (navLink) navLink.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) close();
  });

  modal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = modal.querySelectorAll('button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])');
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

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.filter.search = searchInput.value;
      state.page = 1;
      render();
    });
  }

  if (countryFilter) {
    countryFilter.addEventListener('change', () => {
      state.filter.country = countryFilter.value;
      state.page = 1;
      render();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      const [key, dir] = sortSelect.value.split('-');
      state.sort.key = key;
      state.sort.dir = dir;
      state.page = 1;
      render();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.filter = { search: '', country: '' };
      state.sort = { key: 'country', dir: 'asc' };
      state.page = 1;
      if (searchInput) searchInput.value = '';
      if (countryFilter) countryFilter.value = '';
      if (sortSelect) sortSelect.value = 'country-asc';
      render();
    });
  }

  document.querySelectorAll('table.ferries-table-modal thead th').forEach(th => {
    th.addEventListener('click', () => {
      const key = th.dataset.sort;
      if (!key) return;
      if (state.sort.key === key) {
        state.sort.dir = state.sort.dir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sort.key = key;
        state.sort.dir = 'asc';
      }
      const map = {
        country: state.sort.dir === 'asc' ? 'country-asc' : 'country-desc',
        distance: state.sort.dir === 'asc' ? 'distance-asc' : 'distance-desc',
        route: state.sort.dir === 'asc' ? 'route-asc' : 'route-desc'
      };
      if (sortSelect && map[key]) sortSelect.value = map[key];
      state.page = 1;
      render();
    });
  });
}