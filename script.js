/* ==========================================================================
   OPERATION 1660 — script.js
   Vanilla JavaScript. No dependencies. Works from file:// and GitHub Pages.
   ========================================================================== */

(function () {
  'use strict';

  window.__op1660 = true; // tells the head failsafe that this script loaded

  /* ---- Personalise here ------------------------------------------------
     authorName: shown as a sign-off at the end of "Why This Exists".
     Leave it empty and the sign-off stays hidden. */
  var CONFIG = {
    authorName: ''
  };

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function flash(el) {
    el.classList.remove('flash');
    void el.offsetWidth; // restart the CSS animation
    el.classList.add('flash');
  }

  /* ---------------------------------------------------------------------
     Intro
     --------------------------------------------------------------------- */
  function ready() { root.classList.add('is-ready'); }

  function runIntro() {
    var intro = $('#intro');
    if (!intro || !root.classList.contains('intro-on')) { ready(); return; }

    var bar = $('#intro-bar');
    var status = $('#intro-status');
    var count = $('#intro-count');
    var skip = $('#intro-skip');
    var DURATION = 2900;
    var start = null, done = false, raf = 0;

    var steps = [
      [0, 'Initialising'],
      [0.2, 'Consulting the i3-3220'],
      [0.5, 'Still consulting the i3-3220'],
      [0.8, 'Almost there. Probably.'],
      [1, 'Ready.']
    ];

    // Deliberate stall around 62–68% — the joke is that it hesitates.
    function curve(t) {
      if (t < 0.5) return (t / 0.5) * 0.62;
      if (t < 0.78) return 0.62 + ((t - 0.5) / 0.28) * 0.06;
      return 0.68 + ((t - 0.78) / 0.22) * 0.32;
    }

    function finish() {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      try { sessionStorage.setItem('op1660-intro', '1'); } catch (e) {}
      intro.classList.add('is-leaving');
      setTimeout(function () {
        root.classList.remove('intro-on');
        intro.classList.remove('is-leaving');
        ready();
        window.scrollTo(0, 0);
      }, 600);
    }

    function tick(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / DURATION, 1);
      var p = curve(t);
      bar.style.transform = 'scaleX(' + p + ')';
      count.textContent = Math.round(p * 100);
      var label = steps[0][1];
      for (var i = 0; i < steps.length; i++) { if (t >= steps[i][0]) label = steps[i][1]; }
      if (status.textContent !== label) status.textContent = label;
      if (t < 1) { raf = requestAnimationFrame(tick); } else { setTimeout(finish, 350); }
    }

    skip.addEventListener('click', finish);
    try { skip.focus({ preventScroll: true }); } catch (e) {}
    raf = requestAnimationFrame(tick);
  }

  /* ---------------------------------------------------------------------
     Header: scroll state, progress bar, "operation progress" meter,
     hero numerals parallax, active nav link
     --------------------------------------------------------------------- */
  var header = $('#site-header');
  var progressBar = $('#progress-bar');
  var meterVal = $('#meter-val');
  var meterLabel = $('#meter-label');
  var ghost = $('#hero-ghost');
  var ticking = false;

  // Scroll-driven lineup: --t (0 → 1) per element, staggered by data-start/end
  var lineups = $$('[data-lineup]').map(function (el) {
    return { el: el, slides: $$('[data-start]', el) };
  });
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function updateLineup() {
    if (!lineups.length || reduceMotion.matches) return;
    var headerH = header.offsetHeight;
    lineups.forEach(function (lu) {
      var r = lu.el.getBoundingClientRect();
      var span = r.height - (window.innerHeight - headerH);
      var p = span > 0 ? Math.min(1, Math.max(0, (headerH - r.top) / span)) : 1;
      lu.slides.forEach(function (el) {
        var s = parseFloat(el.getAttribute('data-start'));
        var e = parseFloat(el.getAttribute('data-end'));
        var t = easeOut(Math.min(1, Math.max(0, (p - s) / (e - s))));
        el.style.setProperty('--t', t.toFixed(4));
      });
    });
  }

  function update() {
    ticking = false;
    var y = window.pageYOffset || root.scrollTop || 0;
    var max = root.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

    progressBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    header.classList.toggle('is-scrolled', y > 8);

    if (p >= 0.985) {
      meterLabel.textContent = 'Status';
      meterVal.textContent = 'Awaiting reply';
    } else {
      meterLabel.textContent = 'Operation progress';
      meterVal.textContent = Math.round(p * 100) + '%';
    }

    if (ghost && !reduceMotion.matches) {
      ghost.style.transform = 'translate3d(0,' + (y * 0.14).toFixed(1) + 'px,0)';
    }
    updateLineup();
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  // Active link in the nav
  var navLinks = $$('#site-nav a');
  var sections = navLinks
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navObserver.observe(s); });

    // Clear the active state when back in the hero
    var hero = $('#hero');
    if (hero) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
      }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
    }
  }

  /* ---------------------------------------------------------------------
     Mobile navigation
     --------------------------------------------------------------------- */
  var navToggle = $('#nav-toggle');
  var nav = $('#site-nav');

  function setNav(open) {
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    root.classList.toggle('nav-open', open);
  }
  navToggle.addEventListener('click', function () {
    setNav(navToggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setNav(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('nav-open')) { setNav(false); navToggle.focus(); }
  });
  var desktopQuery = window.matchMedia('(min-width: 861px)');
  var onDesktop = function (e) { if (e.matches) setNav(false); };
  if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onDesktop);
  else if (desktopQuery.addListener) desktopQuery.addListener(onDesktop);

  /* ---------------------------------------------------------------------
     Scroll-triggered reveals
     --------------------------------------------------------------------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------------------------------------------------------------------
     Exhibit "case file" disclosures
     --------------------------------------------------------------------- */
  $$('[data-disclosure]').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    var label = $('.more-label', btn);
    if (!panel) return;
    panel.inert = true; // collapsed content leaves the tab order and a11y tree
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.classList.toggle('is-open', !open);
      panel.inert = open;
      label.textContent = open ? 'Read the case file' : 'Close the case file';
    });
  });

  /* ---------------------------------------------------------------------
     Product cards: "Compare with what I have"
     --------------------------------------------------------------------- */
  $$('[data-product]').forEach(function (card) {
    var btn = $('.toggle', card);
    var label = $('span', btn);
    var line = $('.compare-line', card);

    btn.addEventListener('click', function () {
      var showOld = card.getAttribute('data-view') !== 'old';
      card.setAttribute('data-view', showOld ? 'old' : 'new');
      btn.setAttribute('aria-pressed', String(showOld));
      label.textContent = showOld ? 'Back to the proposal' : 'Compare with what I have';
      line.textContent = line.getAttribute(showOld ? 'data-old' : 'data-new');
      flash(line);
    });
  });

  /* ---------------------------------------------------------------------
     Experience: Today / Proposed
     --------------------------------------------------------------------- */
  var stage = $('[data-stage]');
  if (stage) {
    var segButtons = $$('.seg-btn', stage);
    var rows = $$('[data-row]', stage);
    var copyBlock = $('.stage-copy', stage);
    var titleEl = $('#state-title');
    var copyEl = $('#state-copy');
    var labelEl = $('#state-label');

    var STATES = {
      today: {
        label: 'Today',
        title: 'Everything, eventually.',
        copy: 'Loading screens have become a form of meditation. The graphics menu is a place visited briefly, wincing, before choosing \u201CLow\u201D.'
      },
      proposed: {
        label: 'Proposed',
        title: 'Everything, promptly.',
        copy: 'The graphics menu becomes a conversation instead of a plea. No performance figure is being promised here \u2014 only the quiet confidence of a machine that isn\u2019t already out of breath.'
      }
    };

    var applyRows = function (state, animate) {
      rows.forEach(function (row) {
        var val = $('.row-val', row);
        val.textContent = row.getAttribute('data-' + state);
        var w = row.getAttribute('data-' + state + '-w');
        if (w !== null) row.style.setProperty('--w', w);
        if (animate) flash(val);
      });
    };

    var setState = function (state, animate) {
      stage.setAttribute('data-state', state);
      segButtons.forEach(function (b) {
        var on = b.getAttribute('data-state') === state;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      labelEl.textContent = STATES[state].label;
      titleEl.textContent = STATES[state].title;
      copyEl.textContent = STATES[state].copy;
      if (animate) {
        copyBlock.classList.remove('swap');
        void copyBlock.offsetWidth;
        copyBlock.classList.add('swap');
      }
      applyRows(state, animate);
    };

    segButtons.forEach(function (b) {
      b.addEventListener('click', function () { setState(b.getAttribute('data-state'), true); });
    });
    setState('today', false);
  }

  /* ---------------------------------------------------------------------
     Sign-off (only shown if CONFIG.authorName is filled in)
     --------------------------------------------------------------------- */
  if (CONFIG.authorName) {
    $('#signature-name').textContent = CONFIG.authorName;
    $('#signature').hidden = false;
  }

  /* ---------------------------------------------------------------------
     Easter egg: type 1660
     --------------------------------------------------------------------- */
  var toast = $('#toast');
  var toastTimer = 0;
  var buffer = '';

  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t && t.matches && t.matches('input, textarea, select, [contenteditable]')) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    buffer = (buffer + e.key).slice(-4);
    if (buffer === '1660') {
      buffer = '';
      toast.textContent = 'Correct. That is, in fact, the entire plan.';
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3200);
    }
  });

  /* ---------------------------------------------------------------------
     Go
     --------------------------------------------------------------------- */
  runIntro();
})();
