/**
 * PERASSI LORENZO — Landing page
 * - Navbar mobile toggle
 * - Scroll reveal
 * - Calendario prenotazione (demo UI) + selezione slot
 * - Link Calendly dinamico (placeholder)
 *
 * NOTA: per rendere attiva la prenotazione reale sostituisci
 * CALENDLY_URL con il tuo link Calendly.
 */
(() => {
  'use strict';

  // =========================================================
  // CONFIG — SOSTITUISCI QUESTI VALORI
  // =========================================================
  const CALENDLY_URL = 'https://calendly.com/TUO_LINK'; // <-- metti qui il tuo link Calendly

  // Orari disponibili mostrati quando si seleziona un giorno (demo)
  const TIME_SLOTS = ['09:00', '10:30', '12:00', '14:30', '16:00', '17:30'];

  // =========================================================
  // NAVBAR MOBILE
  // =========================================================
  const burger = document.getElementById('nav-burger');
  const navLinks = document.getElementById('nav-links');

  function closeMenu() {
    if (!burger || !navLinks) return;
    burger.classList.remove('is-open');
    navLinks.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Apri menu');
  }

  function openMenu() {
    if (!burger || !navLinks) return;
    burger.classList.add('is-open');
    navLinks.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Chiudi menu');
  }

  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      const isOpen = burger.classList.contains('is-open');
      if (isOpen) closeMenu();
      else openMenu();
    });

    // Chiudi quando si clicca un link
    navLinks.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', () => closeMenu());
    });

    // Chiudi su Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });

    // Chiudi cliccando fuori
    document.addEventListener('click', (e) => {
      const shell = document.getElementById('nav-shell');
      if (!shell) return;
      if (!shell.contains(e.target) && burger.classList.contains('is-open')) {
        closeMenu();
      }
    });

    // Reset se si torna a desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 1120) closeMenu();
      }, 100);
    });
  }

  // =========================================================
  // REVEAL ON SCROLL
  // =========================================================
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach((el) => io.observe(el));
  } else {
    // Fallback: mostra tutto
    revealItems.forEach((el) => el.classList.add('is-in'));
  }

  // =========================================================
  // CALENDARIO PRENOTAZIONE (UI demo)
  // =========================================================
  const monthEl = document.getElementById('cal-month');
  const gridEl = document.getElementById('cal-grid');
  const prevBtn = document.getElementById('cal-prev');
  const nextBtn = document.getElementById('cal-next');
  const slotsDateEl = document.getElementById('slots-date');
  const slotsListEl = document.getElementById('slots-list');
  const slotsSummaryEl = document.getElementById('slots-summary');
  const slotsDayLabelEl = document.getElementById('slots-day-label');
  const confirmBtn = document.getElementById('booking-confirm');

  const MONTHS_IT = [
    'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
    'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
  ];
  const DAYS_IT = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth(); // 0-based
  let selectedDate = null; // Date
  let selectedTime = null; // string

  function pad2(n) { return String(n).padStart(2, '0'); }

  function isSameDay(a, b) {
    return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function isPast(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d < today;
  }

  function isWeekend(date) {
    const day = date.getDay();
    return day === 0 || day === 6;
  }

  // Disponibilità demo: lun-ven, non passati
  function isAvailable(date) {
    return !isPast(date) && !isWeekend(date);
  }

  function formatDateLong(date) {
    const dayName = DAYS_IT[date.getDay()];
    return dayName + ' ' + date.getDate() + ' ' + MONTHS_IT[date.getMonth()] + ' ' + date.getFullYear();
  }

  function formatDateShort(date) {
    return pad2(date.getDate()) + '/' + pad2(date.getMonth() + 1);
  }

  function buildCalendlyLink(date, time) {
    // Calendly accetta parametri date e month in molti casi; qui costruiamo un link sicuro.
    // Se il tuo evento Calendly supporta prefill diversi, adatta questa funzione.
    // Sostituzione placeholder: usa sempre CALENDLY_URL definito sopra.
    const base = CALENDLY_URL;
    if (!date) return base;
    const d = date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
    const sep = base.includes('?') ? '&' : '?';
    // Parametri utili per Calendly embed/links (month e date)
    let url = base + sep + 'month=' + d.slice(0, 7) + '&date=' + d;
    return url;
  }

  function renderCalendar() {
    if (!monthEl || !gridEl) return;

    monthEl.textContent = MONTHS_IT[viewMonth] + ' ' + viewYear;
    gridEl.innerHTML = '';

    const first = new Date(viewYear, viewMonth, 1);
    const last = new Date(viewYear, viewMonth + 1, 0);
    const daysInMonth = last.getDate();

    // Lun = 0, ... Dom = 6
    let startOffset = first.getDay() - 1;
    if (startOffset < 0) startOffset = 6;

    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    for (let i = 0; i < totalCells; i++) {
      const dayNum = i - startOffset + 1;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cal-cell';
      cell.setAttribute('role', 'gridcell');

      if (dayNum < 1 || dayNum > daysInMonth) {
        cell.classList.add('cal-cell--empty');
        cell.tabIndex = -1;
        cell.setAttribute('aria-hidden', 'true');
        cell.disabled = true;
        gridEl.appendChild(cell);
        continue;
      }

      const date = new Date(viewYear, viewMonth, dayNum);
      date.setHours(0, 0, 0, 0);

      cell.textContent = String(dayNum);
      cell.dataset.date = date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());

      const available = isAvailable(date);
      const todayMatch = isSameDay(date, today);
      const selectedMatch = isSameDay(date, selectedDate);

      if (todayMatch) cell.classList.add('cal-cell--today');

      if (available) {
        cell.classList.add('cal-cell--available');
        cell.setAttribute('aria-label', formatDateLong(date) + (todayMatch ? ' (oggi)' : '') + ', disponibile');
      } else {
        cell.classList.add('cal-cell--muted');
        cell.disabled = true;
        cell.tabIndex = -1;
        cell.setAttribute('aria-label', formatDateLong(date) + ', non disponibile');
      }

      if (selectedMatch) {
        cell.classList.add('cal-cell--selected');
        cell.setAttribute('aria-pressed', 'true');
      } else {
        cell.setAttribute('aria-pressed', 'false');
      }

      if (available) {
        cell.addEventListener('click', () => {
          selectedDate = date;
          selectedTime = null;
          renderCalendar();
          renderSlots();
        });
      }

      gridEl.appendChild(cell);
    }
  }

  function renderSlots() {
    if (!slotsDateEl || !slotsListEl || !slotsSummaryEl || !confirmBtn) return;

    if (!selectedDate) {
      slotsDateEl.textContent = 'Seleziona un giorno';
      if (slotsDayLabelEl) slotsDayLabelEl.textContent = '—';
      slotsListEl.innerHTML = '<p class="slots-empty">I fasci orari appariranno qui.</p>';
      slotsSummaryEl.textContent = 'Nessun orario selezionato.';
      confirmBtn.href = CALENDLY_URL;
      confirmBtn.setAttribute('aria-disabled', 'true');
      confirmBtn.tabIndex = -1;
      return;
    }

    const long = formatDateLong(selectedDate);
    slotsDateEl.textContent = long;
    if (slotsDayLabelEl) slotsDayLabelEl.textContent = formatDateShort(selectedDate);

    slotsListEl.innerHTML = '';
    TIME_SLOTS.forEach((time) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-btn' + (selectedTime === time ? ' is-selected' : '');
      btn.textContent = time;
      btn.setAttribute('aria-pressed', selectedTime === time ? 'true' : 'false');
      btn.setAttribute('aria-label', 'Seleziona ore ' + time);
      btn.addEventListener('click', () => {
        selectedTime = time;
        renderSlots();
      });
      slotsListEl.appendChild(btn);
    });

    if (selectedTime) {
      slotsSummaryEl.innerHTML = 'Selezionato: <strong>' + formatDateShort(selectedDate) + ' · ' + selectedTime + '</strong>';
      confirmBtn.href = buildCalendlyLink(selectedDate, selectedTime);
      confirmBtn.setAttribute('aria-disabled', 'false');
      confirmBtn.tabIndex = 0;
    } else {
      slotsSummaryEl.textContent = 'Scegli un orario per continuare.';
      confirmBtn.href = buildCalendlyLink(selectedDate, null);
      confirmBtn.setAttribute('aria-disabled', 'true');
      confirmBtn.tabIndex = -1;
    }
  }

  function goMonth(delta) {
    viewMonth += delta;
    if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
    if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
    renderCalendar();
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goMonth(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => goMonth(1));

  // Imposta link iniziale
  if (confirmBtn) {
    confirmBtn.href = CALENDLY_URL;
  }

  // Prima disponibilità utile preselezionata (comfort UX)
  function pickFirstAvailable() {
    // cerca dal giorno corrente in poi nel mese corrente/prossimo
    let cursor = new Date(today);
    for (let i = 0; i < 60; i++) {
      if (isAvailable(cursor)) {
        selectedDate = new Date(cursor);
        viewYear = selectedDate.getFullYear();
        viewMonth = selectedDate.getMonth();
        return;
      }
      cursor.setDate(cursor.getDate() + 1);
    }
  }

  if (gridEl) {
    pickFirstAvailable();
    renderCalendar();
    renderSlots();
  }

  // =========================================================
  // Piccolo effetto "glitch" casuale sul titolo hero (sottile)
  // =========================================================
  const accentLine = document.querySelector('.hero-title-line--accent');
  if (accentLine && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    function glitch() {
      accentLine.style.transform = 'translate(' + (Math.random() * 3 - 1.5).toFixed(1) + 'px,' + (Math.random() * 2 - 1).toFixed(1) + 'px)';
      accentLine.style.textShadow = (2 + Math.random() * 2).toFixed(1) + 'px 2px 0 rgba(231,69,4,0.35), ' + (-1 - Math.random() * 2).toFixed(1) + 'px 0 rgba(245,236,228,0.08)';
      setTimeout(() => {
        accentLine.style.transform = '';
        accentLine.style.textShadow = '';
      }, 90);
    }
    // glitch occasionale
    setInterval(() => {
      if (Math.random() > 0.55) glitch();
    }, 2600);
  }
})();
