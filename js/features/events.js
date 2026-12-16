const EVENTS_URL = 'data/events.json';

const STATUS = {
  PLAN: 'plan',
  LIVE: 'live',
  DONE: 'done'
};

function decl(n, w) {
  n = Math.abs(n) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return w[2];
  if (n1 > 1 && n1 < 5) return w[1];
  if (n1 === 1) return w[0];
  return w[2];
}

function getStatus(startIso, durationMin) {
  const start = Date.parse(startIso);
  const durationMs = (durationMin || 40) * 60_000;
  const now = Date.now();

  if (now < start) {
    const tot = Math.ceil((start - now) / 60_000);
    const d = Math.floor(tot / 1440);
    const h = Math.floor((tot % 1440) / 60);
    const m = tot % 60;
    const parts = [];
    if (d > 0) parts.push(`${d} ${decl(d, ['день', 'дня', 'дней'])}`);
    if (h > 0) parts.push(`${h} ${decl(h, ['час', 'часа', 'часов'])}`);
    if (m > 0 || !parts.length) parts.push(`${m} ${decl(m, ['минута', 'минуты', 'минут'])}`);
    return { status: STATUS.PLAN, text: `До выезда осталось: ${parts.join(' ')}` };
  }
  if (now <= start + durationMs) {
    return { status: STATUS.LIVE, text: 'Компания находится в пути' };
  }
  return { status: STATUS.DONE, text: 'Компания завершила конвой' };
}

function renderEmpty(container) {
  container.innerHTML = `
    <div class="cv-empty">
      <h3>Пока здесь пусто, но мы уже колдуем над новым маршрутом</h3>
      <p>Как только всё наметим и проверим, он сразу появится тут для вас. А пока смело наливайте кружечку тёплого кофе и отдыхайте!</p>
    </div>
  `;
}

function formatDateRu(isoOrDate) {
  const dt = new Date(isoOrDate);
  if (Number.isNaN(dt.getTime())) return isoOrDate;
  return dt.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Moscow'
  }).replace(/\s*г\.?$/, '');
}

function renderEvents(container, events) {
  container.innerHTML = events.map((e, i) => `
    <article class="cv-card rv in d${i + 1}" data-start="${e.start}" data-dur="${e.durationMin || 40}">
      <div class="cv-body">
        <div class="cv-head">
          <div class="cv-date">${formatDateRu(e.start || e.date)}</div>
          <div class="cv-badge cv-status">
            <span class="cv-st-txt">—</span>
          </div>
        </div>

        <div class="cv-route">
          <div>
            <div class="cv-lbl">Старт</div>
            <div class="cv-city">${e.startCity} ${e.startCompany ? `<span class="cv-comp">(${e.startCompany})</span>` : ''}</div>
          </div>
          <div class="cv-arr">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </div>
          <div class="cv-pt-end">
            <div class="cv-lbl">Финиш</div>
            <div class="cv-city">${e.finishCity} ${e.finishCompany ? `<span class="cv-comp">(${e.finishCompany})</span>` : ''}</div>
          </div>
        </div>

        <div class="cv-mid">
          <div class="cv-box">
            <div class="cv-time-row">
              ${e.meetTime ? `
              <div>
                <div class="cv-lbl">Сборы</div>
                <div class="cv-val">${e.meetTime} <span class="cv-sub">МСК</span></div>
              </div>` : ''}
              <div>
                <div class="cv-lbl">Выезд</div>
                <div class="cv-val">${new Date(e.start).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' })} <span class="cv-sub">МСК</span></div>
              </div>
            </div>
          </div>

          ${e.distance ? `
          <div class="cv-box">
            <div class="cv-lbl">Расстояние</div>
            <div class="cv-val" title="Примерное расстояние">~ ${e.distance.replace(/^[~≈]\s*/, '')}</div>
          </div>` : ''}

          ${e.server ? `
          <div class="cv-box">
            <div class="cv-lbl">Сервер</div>
            <div class="cv-val">${e.server}</div>
          </div>` : ''}
        </div>

        <div class="cv-cargo">
          <div class="cv-c-item"><span>Основной груз:</span> ${e.cargoMain || '—'}</div>
          <div class="cv-c-item"><span>Запасной груз:</span> ${e.cargoAlt || '—'}</div>
        </div>
      </div>

      <div class="cv-map" data-map="${e.map}">
        <img src="${e.map}" alt="Карта маршрута" loading="lazy">
        <div class="cv-zoom">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
          Карта
        </div>
      </div>

      <div class="cv-overlay" aria-hidden="true">
        <div class="cv-overlay-inner">
          <i class="cv-overlay-icon"></i>
          <span class="cv-overlay-text"></span>
        </div>
      </div>
    </article>
  `).join('');
}

function setOverlay(card, iconClass, text) {
  const overlay = card.querySelector('.cv-overlay');
  if (!overlay) return;
  const icon = overlay.querySelector('.cv-overlay-icon');
  const textEl = overlay.querySelector('.cv-overlay-text');
  if (icon) icon.className = `cv-overlay-icon fa-solid ${iconClass}`;
  if (textEl) textEl.textContent = text;
}

function updateConvoys() {
  const now = Date.now();
  document.querySelectorAll('.cv-card').forEach(c => {
    const st = Date.parse(c.dataset.start);
    const dur = (+c.dataset.dur || 40) * 60_000;
    const badge = c.querySelector('.cv-status');
    const txt = c.querySelector('.cv-st-txt');
    if (!st || !badge || !txt) return;

    badge.classList.remove('plan', 'live', 'done');
    c.classList.remove('is-live', 'is-done');

    if (now < st) {
      const tot = Math.ceil((st - now) / 60_000);
      const d = Math.floor(tot / 1440);
      const h = Math.floor((tot % 1440) / 60);
      const m = tot % 60;
      const parts = [];
      if (d > 0) parts.push(`${d} ${decl(d, ['день', 'дня', 'дней'])}`);
      if (h > 0) parts.push(`${h} ${decl(h, ['час', 'часа', 'часов'])}`);
      if (m > 0 || !parts.length) parts.push(`${m} ${decl(m, ['минута', 'минуты', 'минут'])}`);
      badge.classList.add('plan');
      txt.textContent = `До выезда осталось: ${parts.join(' ')}`;
    } else if (now <= st + dur) {
      badge.classList.add('live');
      txt.textContent = 'Компания находится в пути';
      c.classList.add('is-live');
      setOverlay(c, 'fa-truck-fast', 'Компания находится в пути');
    } else {
      badge.classList.add('done');
      txt.textContent = 'Компания завершила конвой';
      c.classList.add('is-done');
      setOverlay(c, 'fa-flag-checkered', 'Компания завершила конвой');
    }
  });
}

let cvModal, cvModalImg, cvModalClose;

function closeMapModal() {
  if (!cvModal) return;
  cvModal.classList.remove('open', 'zoomed');
  if (cvModalImg) cvModalImg.style.transformOrigin = '';
  document.body.classList.remove('modal-open');
}

function openMapModal(src) {
  if (!cvModal || !cvModalImg) return;
  cvModalImg.src = src;
  cvModal.classList.add('open');
  cvModal.classList.remove('zoomed');
  cvModalImg.style.transformOrigin = '';
  document.body.classList.add('modal-open');
}

function bindMapModal() {
  document.querySelectorAll('.cv-map').forEach(map => {
    map.addEventListener('click', () => {
      const src = map.dataset.map || map.querySelector('img')?.src;
      if (src) openMapModal(src);
    });
  });

  if (cvModalClose) cvModalClose.addEventListener('click', closeMapModal);

  if (cvModal) {
    cvModal.addEventListener('click', (e) => {
      if (e.target === cvModal) closeMapModal();
    });
  }

  if (cvModalImg) {
    cvModalImg.addEventListener('click', (e) => {
      e.stopPropagation();
      if (cvModal.classList.contains('zoomed')) {
        cvModal.classList.remove('zoomed');
        cvModalImg.style.transformOrigin = '';
      } else {
        const rect = cvModalImg.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        cvModalImg.style.transformOrigin = `${x}% ${y}%`;
        cvModal.classList.add('zoomed');
      }
    });
  }
}

export async function initEvents() {
  const list = document.getElementById('eventList');
  if (!list) return;

  cvModal = document.getElementById('cvModal');
  cvModalImg = document.getElementById('cvModalImg');
  cvModalClose = document.getElementById('cvModalClose');

  try {
    const res = await fetch(`${EVENTS_URL}?v=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const events = Array.isArray(data.events) ? data.events.slice(0, 3) : [];

    if (events.length === 0) {
      renderEmpty(list);
    } else {
      renderEvents(list, events);
      bindMapModal();
    }
  } catch (err) {
    console.error('Не удалось загрузить события:', err);
    renderEmpty(list);
  }

  updateConvoys();
  setInterval(updateConvoys, 15_000);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cvModal?.classList.contains('open')) {
      closeMapModal();
    }
  });
}