/* «Спелый Барбарис» — демо-сайт */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Где браузер умеет hidden="until-found", скрытое находит поиск по странице (Ctrl+F)
  var FOLD = 'onbeforematch' in HTMLElement.prototype ? 'until-found' : true;

  /* ---------- Открыто / закрыто (часы кафе: каждый день 8:30–20:00, по Москве) ---------- */
  var statusEl = document.querySelector('[data-status]');
  function updateStatus() {
    if (!statusEl) return;
    var parts = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var h = 0, m = 0;
    parts.forEach(function (p) { if (p.type === 'hour') h = +p.value % 24; if (p.type === 'minute') m = +p.value; });
    var now = h * 60 + m, open = 8 * 60 + 30, close = 20 * 60;
    var isOpen = now >= open && now < close;
    statusEl.classList.toggle('is-open', isOpen);
    statusEl.querySelector('.status__text').textContent = isOpen ? 'Открыто до 20:00' : 'Закрыто · откроемся в 8:30';
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* ---------- Шапка: тень при прокрутке, нижняя панель на телефоне ---------- */
  var header = document.querySelector('[data-header]');
  var bottombar = document.querySelector('[data-bottombar]');
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (bottombar) bottombar.classList.toggle('is-visible', y > 420);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Меню сайта на телефоне ---------- */
  var burger = document.querySelector('[data-burger]');
  var nav = document.querySelector('[data-nav]');
  function setNav(open) {
    burger.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }
  if (burger && nav) {
    burger.addEventListener('click', function () { setNav(burger.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setNav(false); burger.focus(); }
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', function (mq) { if (mq.matches) setNav(false); });
  }

  /* ---------- Вкладки (меню и начинки тортов) ---------- */
  document.querySelectorAll('[data-tabs]').forEach(function (root) {
    var tablist = root.querySelector('[role="tablist"]');
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return root.querySelector('[role="tabpanel"][aria-labelledby="' + t.id + '"]'); });
    var vertical = tablist.classList.contains('tablist--list');

    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var p = panels[j];
        if (on) {
          p.hidden = false;
          // фокус на панель — только если в ней нет своих кнопок и ссылок
          if (p.querySelector('a, button')) p.removeAttribute('tabindex'); else p.tabIndex = 0;
        } else {
          p.hidden = FOLD;
          p.removeAttribute('tabindex');
        }
      });
      if (focus) tabs[i].focus();
      if (tablist.scrollWidth > tablist.clientWidth + 1) {
        try { tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' }); }
        catch (e) { /* старые браузеры */ }
      }
    }

    panels.forEach(function (p, j) {
      if (p.hidden) p.hidden = FOLD;
      p.addEventListener('beforematch', function () { select(j, false); });
    });
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { select(i, false); }); });
    tablist.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      var next = null;
      if (e.key === 'ArrowRight' || (vertical && e.key === 'ArrowDown')) next = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft' || (vertical && e.key === 'ArrowUp')) next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      e.preventDefault();
      select(next, true);
    });
  });

  /* ---------- «Показать все завтраки» ---------- */
  document.querySelectorAll('[data-more]').forEach(function (btn) {
    var panel = btn.closest('[role="tabpanel"]');
    var extra = Array.prototype.slice.call(panel.querySelectorAll('.dish--more'));
    var label = btn.textContent;
    var open = false;
    function render() {
      extra.forEach(function (li) { li.hidden = open ? false : FOLD; });
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Свернуть завтраки' : label;
    }
    btn.addEventListener('click', function () {
      open = !open;
      render();
      if (!open) btn.scrollIntoView({ block: 'nearest' });
    });
    extra.forEach(function (li) { li.addEventListener('beforematch', function () { open = true; render(); }); });
    render();
  });

  /* ---------- Бегущая строка ---------- */
  var marquee = document.querySelector('[data-marquee]');
  if (marquee) {
    var track = marquee.querySelector('[data-marquee-track]');
    var toggle = marquee.querySelector('[data-marquee-toggle]');
    // копия пунктов для бесшовной прокрутки; читалкам экрана она не нужна
    Array.prototype.slice.call(track.children).forEach(function (li) {
      var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c);
    });
    function setSpeed() {
      var half = track.scrollWidth / 2;
      track.style.setProperty('--marquee-dur', Math.max(20, half / 30).toFixed(1) + 's'); // ~30 px в секунду
    }
    setSpeed();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setSpeed);
    window.addEventListener('resize', setSpeed);
    function setPaused(paused) {
      marquee.classList.toggle('is-paused', paused);
      toggle.setAttribute('aria-label', paused ? 'Запустить бегущую строку' : 'Остановить бегущую строку');
      toggle.querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause');
    }
    toggle.addEventListener('click', function () { setPaused(!marquee.classList.contains('is-paused')); });
    if (reduceMotion.matches) toggle.hidden = true;
    reduceMotion.addEventListener('change', function (mq) { toggle.hidden = mq.matches; });
  }

  /* ---------- Появление блоков (если браузер не умеет animation-timeline: view()) ---------- */
  var cssReveal = window.CSS && CSS.supports && CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  var reveals = document.querySelectorAll('.reveal');
  if (!cssReveal && 'IntersectionObserver' in window && !reduceMotion.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Карта Яндекса: грузим при подлёте или по кнопке ---------- */
  var map = document.querySelector('[data-map]');
  if (map) {
    var iframe = map.querySelector('iframe');
    var loadMap = function () {
      if (map.classList.contains('is-loaded')) return;
      iframe.src = iframe.getAttribute('data-src');
      map.classList.add('is-loaded');
    };
    map.querySelector('[data-map-load]').addEventListener('click', loadMap);
    if ('IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { loadMap(); mo.disconnect(); }
      }, { rootMargin: '300px 0px' });
      mo.observe(map);
    }
  }
})();
