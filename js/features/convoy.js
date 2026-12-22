export function initConvoy() {
  'use strict';

  const EVENTS_URL = 'data/events.json';

  const container = document.getElementById('eventList');
  if (!container) {
    console.warn('[convoy] Контейнер #eventList не найден');
    return;
  }

  const modal = document.getElementById('convoyModal');
  const enginePanel = document.getElementById('enginePanel');

  const requiredModalIds = [
    'closeConvoyBtn', 'cancelConvoyBtn',
    'routeMapCard', 'routeMapImage',
    'countdownTimer', 'countdownLabel',
    'modalScrollBody', 'zoomBtnText'
  ];
  const missingIds = modal
    ? requiredModalIds.filter(id => !document.getElementById(id))
    : requiredModalIds;

  const modalReady = !!(modal && enginePanel && !missingIds.length);

  if (!modalReady) {
    console.error(
      '[convoy] Модалка не инициализирована — ' +
      (!modal || !enginePanel
        ? 'не найден #convoyModal или #enginePanel'
        : 'не хватает элементов: ' + missingIds.join(', ')) +
      '. Карточки будут отрисованы, но клик не откроет модалку.'
    );
  }

  // ---- Утилиты ----
  function pluralizeRu(number, forms) {
    const n = Math.abs(number) % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return forms[2];
    if (n1 > 1 && n1 < 5) return forms[1];
    if (n1 === 1) return forms[0];
    return forms[2];
  }

  function formatRemainingText(diffMs) {
    const totalMinutes = Math.max(1, Math.ceil(diffMs / 60000));
    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutes = totalMinutes % 60;
    const parts = [];
    if (days > 0) parts.push(`${days} ${pluralizeRu(days, ['день', 'дня', 'дней'])}`);
    if (hours > 0) parts.push(`${hours} ${pluralizeRu(hours, ['час', 'часа', 'часов'])}`);
    if (minutes > 0 || parts.length === 0) parts.push(`${minutes} ${pluralizeRu(minutes, ['минута', 'минуты', 'минут'])}`);
    return parts.join(' ');
  }

  function formatDateRu(isoDate, includeYear = true) {
    if (!isoDate) return '—';
    const d = new Date(String(isoDate) + 'T00:00:00');
    if (isNaN(d.getTime())) return String(isoDate);
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
                    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const base = `${d.getDate()} ${months[d.getMonth()]}`;
    return includeYear ? `${base} ${d.getFullYear()} г.` : base;
  }

  // ---- Нормализация события ----
  function normalizeEvent(raw) {
    const tzMatch = String(raw.start || '').match(/([+-]\d{2}:\d{2}|Z)$/);
    const tz = tzMatch ? tzMatch[1] : '+03:00';

    let departureIso = raw.start;
    let gatherIso = null;

    if (raw.meetTime) {
      const [hh, mm] = String(raw.meetTime).split(':');
      gatherIso = `${raw.date}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00${tz}`;
    } else if (raw.start) {
      gatherIso = new Date(new Date(raw.start).getTime() - 30 * 60000).toISOString();
    }

    return {
      id: raw.id || String(Math.random()),
      status: 'upcoming',
      mpServer: raw.server || '—',
      distance: raw.distance || '—',
      startCity: raw.startCity || '—',
      startBase: 'База: ' + (raw.startCompany || '—'),
      endCity: raw.finishCity || '—',
      endBase: 'База: ' + (raw.finishCompany || '—'),
      date: formatDateRu(raw.date),
      dateShort: formatDateRu(raw.date, false),
      gatherTime: raw.meetTime ? raw.meetTime + ' (МСК)' : '—',
      departureTime: raw.timeRaw ? raw.timeRaw + ' (МСК)' : '—',
      gatherIso,
      departureIso,
      durationMin: Number(raw.durationMin) || 60,
      mainCargo: raw.cargoMain || '—',
      extraCargo: raw.cargoAlt || '-',
      mapImage: raw.map || ''
    };
  }

  function computeStatus(ev, now = new Date()) {
    const gather = new Date(ev.gatherIso);
    const depart = new Date(ev.departureIso);
    const finish = new Date(depart.getTime() + ev.durationMin * 60000);
    if (now >= finish) return 'finished';
    if (now >= depart) return 'enroute';
    if (now >= gather) return 'gathering';
    return 'upcoming';
  }

  // ---- Рендер карточки ----
  function buildCard(ev) {
    const status = ev.status;
    const isUpcoming = status === 'upcoming';

    const stateClass = {
      upcoming: '',
      gathering: ' convoy-mini-card--gathering',
      enroute: ' convoy-mini-card--enroute',
      finished: ' convoy-mini-card--finished'
    }[status];

    const overlayText = {
      gathering: 'Сбор колонны',
      enroute: 'Колонна в пути',
      finished: 'Конвой завершён'
    }[status];

    const overlayHint = {
      gathering: 'Нажмите для просмотра маршрута →',
      enroute: 'Нажмите для просмотра маршрута →',
      finished: 'Открыть архив рейса →'
    }[status];

    const cta = status === 'finished' ? 'Архив →' : 'Подробнее →';

    const el = document.createElement('article');
    el.className = 'convoy-mini-card' + stateClass;
    el.dataset.convoyId = ev.id;
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', `Открыть подробности: ${ev.startCity} — ${ev.endCity}`);

    el.innerHTML = `
      <div class="mini-card-content">
        <div class="mini-top">
          <span class="mp-server-badge"></span>
          <span class="mini-distance"></span>
        </div>
        <div class="mini-route">
          <span class="mini-start"></span>
          <span class="mini-route__arrow">→</span>
          <span class="mini-end"></span>
        </div>
        <div class="mini-cargo"></div>
      </div>
      <div class="mini-footer">
        <span class="mini-time"></span>
        <span class="mini-cta"></span>
      </div>
      ${!isUpcoming ? `
        <div class="mini-full-overlay mini-full-overlay--${status}">
          <div class="mini-full-overlay__badge"><span></span></div>
          <span class="mini-full-overlay__hint"></span>
        </div>` : ''}
    `;

    el.querySelector('.mp-server-badge').textContent = ev.mpServer;
    el.querySelector('.mini-distance').textContent = ev.distance;
    el.querySelector('.mini-start').textContent = ev.startCity;
    el.querySelector('.mini-end').textContent = ev.endCity;
    el.querySelector('.mini-cargo').textContent = 'Груз: ' + ev.mainCargo;
    el.querySelector('.mini-time').textContent = `${ev.dateShort} · Выезд ${ev.departureTime}`;
    el.querySelector('.mini-cta').textContent = cta;

    if (!isUpcoming) {
      el.querySelector('.mini-full-overlay__badge span').textContent = overlayText;
      el.querySelector('.mini-full-overlay__hint').textContent = overlayHint;
    }

    return el;
  }

  // ---- Состояние ----
  const eventsById = new Map();
  let activeEvent = null;
  let hasValidMapImage = false;

  let applyEventToModal = () => {};
  let openModal = () => {};
  let updateCountdown = () => {};

  if (modalReady) {
    const routeMapCard = document.getElementById('routeMapCard');
    const routeMapImage = document.getElementById('routeMapImage');
    const timerEl = document.getElementById('countdownTimer');
    const labelEl = document.getElementById('countdownLabel');
    const modalScroll = document.getElementById('modalScrollBody');
    const zoomBtnText = document.getElementById('zoomBtnText');
    const closeBtn = document.getElementById('closeConvoyBtn');
    const cancelBtn = document.getElementById('cancelConvoyBtn');

    function showMapFallback() {
      hasValidMapImage = false;
      resetMapZoom();
      routeMapCard.classList.add('is-fallback');
      routeMapImage.removeAttribute('src');
    }
    function showMapImage() {
      hasValidMapImage = true;
      routeMapCard.classList.remove('is-fallback');
    }
    routeMapImage.addEventListener('load', () => {
      if (routeMapImage.getAttribute('src')) showMapImage();
    });
    routeMapImage.addEventListener('error', showMapFallback);

    function setRouteMap(src) {
      resetMapZoom();
      const cleanSrc = typeof src === 'string' ? src.trim() : '';
      if (!cleanSrc) { showMapFallback(); return; }
      routeMapCard.classList.remove('is-fallback');
      routeMapImage.src = cleanSrc;
    }

    let isMapExpanded = false;
    let autoResetTimer = null;
    let expandRafId = null;
    let lastPointerPos = { x: null, y: null };

    function clearAutoResetTimer() {
      if (autoResetTimer) { clearTimeout(autoResetTimer); autoResetTimer = null; }
    }
    function stopExpandAnimation() {
      if (expandRafId) { cancelAnimationFrame(expandRafId); expandRafId = null; }
      routeMapCard.classList.remove('is-animating');
    }
    function resetMapZoom() {
      clearAutoResetTimer();
      stopExpandAnimation();
      isMapExpanded = false;
      routeMapCard.classList.remove('is-expanded', 'is-panning');
      zoomBtnText.textContent = 'Приблизить';
      routeMapImage.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
      lastPointerPos = { x: null, y: null };
    }
    function startAutoResetTimer() {
      clearAutoResetTimer();
      if (!isMapExpanded) return;
      autoResetTimer = setTimeout(resetMapZoom, 5000);
    }
    function mapRangeWithMargin(val, margin) {
      margin = margin === undefined ? 0.08 : margin;
      return Math.max(0, Math.min(1, (val - margin) / (1 - 2 * margin)));
    }
    function updateMapPan(clientX, clientY) {
      if (!isMapExpanded || !hasValidMapImage) return;
      lastPointerPos = { x: clientX, y: clientY };
      const rect = routeMapCard.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const xRatio = mapRangeWithMargin((clientX - rect.left) / rect.width);
      const yRatio = mapRangeWithMargin((clientY - rect.top) / rect.height);
      const zoomScale = 2.05;
      const maxShiftX = Math.max(0, rect.width * zoomScale - rect.width);
      const maxShiftY = Math.max(0, rect.height * zoomScale - rect.height);
      routeMapImage.style.transform =
        `translate3d(${(-xRatio * maxShiftX).toFixed(2)}px, ${(-yRatio * maxShiftY).toFixed(2)}px, 0) scale(${zoomScale})`;
    }
    function trackContainerResizeDuringExpand(durationMs) {
      durationMs = durationMs || 460;
      stopExpandAnimation();
      routeMapCard.classList.add('is-animating');
      const startTime = performance.now();
      function step(now) {
        if (!isMapExpanded) { stopExpandAnimation(); return; }
        if (lastPointerPos.x !== null) updateMapPan(lastPointerPos.x, lastPointerPos.y);
        if (now - startTime < durationMs) expandRafId = requestAnimationFrame(step);
        else { expandRafId = null; routeMapCard.classList.remove('is-animating'); }
      }
      expandRafId = requestAnimationFrame(step);
    }
    function toggleMapExpand(e) {
      if (!hasValidMapImage) return;
      if (isMapExpanded) { resetMapZoom(); return; }
      isMapExpanded = true;
      routeMapCard.classList.add('is-expanded');
      zoomBtnText.textContent = 'Уменьшить';
      modalScroll.scrollTo({ top: 0, behavior: 'smooth' });
      updateMapPan(e.clientX, e.clientY);
      trackContainerResizeDuringExpand(460);
    }
    routeMapCard.addEventListener('click', toggleMapExpand);
    routeMapCard.addEventListener('mousemove', (e) => {
      if (!isMapExpanded || !hasValidMapImage) return;
      routeMapCard.classList.add('is-panning');
      updateMapPan(e.clientX, e.clientY);
    });
    routeMapCard.addEventListener('mouseleave', () => {
      routeMapCard.classList.remove('is-panning');
      if (isMapExpanded) startAutoResetTimer();
    });
    routeMapCard.addEventListener('mouseenter', clearAutoResetTimer);
    routeMapCard.addEventListener('touchstart', (e) => {
      clearAutoResetTimer();
      if (isMapExpanded && hasValidMapImage && e.touches.length > 0) {
        routeMapCard.classList.add('is-panning');
        updateMapPan(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    routeMapCard.addEventListener('touchmove', (e) => {
      if (isMapExpanded && hasValidMapImage && e.touches.length > 0) {
        e.preventDefault();
        routeMapCard.classList.add('is-panning');
        updateMapPan(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });
    routeMapCard.addEventListener('touchend', () => {
      routeMapCard.classList.remove('is-panning');
      if (isMapExpanded) startAutoResetTimer();
    });

    applyEventToModal = function (ev) {
      activeEvent = ev;
      enginePanel.dataset.status = ev.status;
      routeMapImage.alt = `Карта маршрута ${ev.startCity} — ${ev.endCity}`;
      setRouteMap(ev.mapImage);
      enginePanel.querySelectorAll('[data-bind]').forEach(el => {
        const k = el.dataset.bind;
        if (ev[k] !== undefined) el.textContent = ev[k];
      });
      updateCountdown();
    };

    updateCountdown = function () {
      if (!activeEvent) return;
      timerEl.classList.remove(
        'countdown-pill__time--gathering',
        'countdown-pill__time--enroute',
        'countdown-pill__time--finished'
      );
      const now = new Date();
      const status = computeStatus(activeEvent, now);
      enginePanel.dataset.status = status;

      if (status === 'finished') {
        labelEl.textContent = 'Статус:';
        timerEl.textContent = 'Конвой завершён';
        timerEl.classList.add('countdown-pill__time--finished');
        return;
      }
      if (status === 'enroute') {
        labelEl.textContent = 'Статус:';
        timerEl.textContent = 'Колонна в пути';
        timerEl.classList.add('countdown-pill__time--enroute');
        return;
      }
      if (status === 'gathering') {
        const diff = new Date(activeEvent.departureIso) - now;
        labelEl.textContent = 'До выезда осталось:';
        timerEl.classList.add('countdown-pill__time--gathering');
        timerEl.textContent = diff > 0 ? formatRemainingText(diff) : 'менее 1 минуты';
        return;
      }
      const diff = new Date(activeEvent.gatherIso) - now;
      labelEl.textContent = 'До сбора осталось:';
      timerEl.textContent = formatRemainingText(diff);
    };

    let isClosing = false;
    openModal = function () {
      isClosing = false;
      modal.classList.remove('is-closing');
      modalScroll.scrollTop = 0;
      modal.showModal();
    };
    function closeWithBlur() {
      if (isClosing) return;
      isClosing = true;
      modal.classList.add('is-closing');
      setTimeout(() => {
        modal.close();
        modal.classList.remove('is-closing');
        resetMapZoom();
        isClosing = false;
      }, 440);
    }
    closeBtn.addEventListener('click', closeWithBlur);
    cancelBtn.addEventListener('click', closeWithBlur);
    modal.addEventListener('cancel', (e) => { e.preventDefault(); closeWithBlur(); });

    let downOnBackdrop = false;
    modal.addEventListener('mousedown', (e) => { downOnBackdrop = (e.target === modal); });
    modal.addEventListener('mouseup', (e) => {
      if (downOnBackdrop && e.target === modal) closeWithBlur();
      downOnBackdrop = false;
    });

    setInterval(updateCountdown, 1000);
  }

  // ---- Загрузка и рендер карточек ----
  async function loadAndRender() {
    let events = [];
    try {
      const res = await fetch(EVENTS_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      events = Array.isArray(data.events) ? data.events : [];
    } catch (err) {
      console.warn('[convoy] Не удалось загрузить события:', err);
      container.innerHTML = '<div class="convoys-empty">Не удалось загрузить ближайшие события. Попробуйте обновить страницу.</div>';
      return;
    }

    if (!events.length) {
      container.innerHTML = '<div class="convoys-empty">Пока нет запланированных событий.</div>';
      return;
    }

    const now = new Date();
    const normalized = events.map(normalizeEvent).map(ev => {
      ev.status = computeStatus(ev, now);
      eventsById.set(ev.id, ev);
      return ev;
    });

    normalized.sort((a, b) => new Date(a.gatherIso) - new Date(b.gatherIso));

    container.innerHTML = '';
    const frag = document.createDocumentFragment();
    normalized.forEach(ev => {
      const card = buildCard(ev);
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', (e.clientX - r.left).toFixed(1) + 'px');
        card.style.setProperty('--mouse-y', (e.clientY - r.top).toFixed(1) + 'px');
      });
      const open = () => {
        if (!modalReady) return;
        const data = eventsById.get(card.dataset.convoyId);
        if (!data) return;
        applyEventToModal(data);
        openModal();
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
      frag.appendChild(card);
    });
    container.appendChild(frag);
  }

  loadAndRender();
}