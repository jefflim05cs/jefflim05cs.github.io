/* ==========================================================================
   main.js (v2): boot, sigils, honeycomb, theme, reveals, project bar, screenshot carousel and viewer.
   Animation flourishes (decode, tilt, count-up) live in motion.js.
   Shared by every page (index.html, works.html, work/*.html). Each part runs only
   if its elements are on the page, so a page includes just the parts it needs.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var owner = document.body.getAttribute('data-owner') || 'HEX';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  if ($('#seedLabel')) $('#seedLabel').textContent = owner;
  if ($('#year')) $('#year').textContent = new Date().getFullYear();

  /* ---------- Bar heights ----------
     The project bar (.subnav, project pages) sticks just under the header, whose height
     changes when the nav wraps on small screens. Both heights go into CSS variables. */
  var mast = $('.masthead'), subnav = $('.subnav');
  function syncBars() {
    if (mast) root.style.setProperty('--mast-h', mast.offsetHeight + 'px');
    if (subnav) root.style.setProperty('--subnav-h', subnav.offsetHeight + 'px');
  }
  if (subnav) {
    syncBars();
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(syncBars); ro.observe(mast); ro.observe(subnav); }
    else window.addEventListener('resize', syncBars);
  }

  /* ---------- Sigils ---------- */
  // Hero sigil: the owner's sigil on the home page, or a project's sigil on a
  // project page (<div id="heroSigil" data-seed="...">). Inked when the page opens.
  var heroSlot = $('#heroSigil');
  var heroSigil = null;
  if (heroSlot) {
    heroSigil = HexSigil.create({ seed: heroSlot.getAttribute('data-seed') || owner, className: reduce ? '' : 'pending' });
    heroSlot.appendChild(heroSigil);
  }

  var lazySigils = [];
  $$('.project').forEach(function (card) {
    var slot = $('.project-sigil', card);
    if (!slot) return; // cards with their own artwork (e.g. icon sets) skip the sigil
    var seed = card.getAttribute('data-seed');
    var s = HexSigil.create({ seed: seed, className: reduce ? '' : 'pending' });
    // Work-in-progress projects get an unfinished sigil: each line stops partway
    // (same seed -> same pattern). A few lines stay complete so the structure still reads.
    if (card.getAttribute('data-status') === 'wip') {
      var R = HexSigil.rng(HexSigil.hash(seed + ' // WIP'));
      s.classList.add('unfinished');
      $$('.ln', s).forEach(function (line) {
        line.style.setProperty('--frac', R() < 0.25 ? '1' : (0.25 + R() * 0.55).toFixed(2));
      });
    }
    slot.appendChild(s);
    lazySigils.push(s);
  });
  if ($('#contactSigil')) {
    var contactSigil = HexSigil.create({ seed: owner + ' // CONTACT', detail: 'mini', className: reduce ? '' : 'pending' });
    $('#contactSigil').appendChild(contactSigil);
    lazySigils.push(contactSigil);
  }

  function ink(svg) {
    if (!svg || !svg.classList.contains('pending')) return;
    svg.classList.remove('pending');
    svg.classList.add('draw-in');
  }

  /* ---------- Ticker: duplicate for a seamless loop ---------- */
  var track = $('#tickerTrack');
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- Honeycomb ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var skills = $$('#skillList li').map(function (li) {
    return { name: li.textContent.trim(), level: parseInt(li.getAttribute('data-level'), 10) || 2 };
  }).sort(function (a, b) { return a.level - b.level; });
  var comb = $('#honeycomb');
  var lastW = 0;

  function buildComb() {
    if (!comb) return;
    var W = Math.round(comb.clientWidth);
    if (!W || Math.abs(W - lastW) < 8) return;
    lastW = W;
    var small = W < 560;
    var r = small ? 42 : 56;
    var hw = Math.sqrt(3) * r;
    var cols = Math.max(3, Math.floor((W - hw / 2) / hw));
    var rows = Math.ceil(skills.length / cols);
    var H = rows * r * 1.5 + r / 2 + 4;
    var ox = (W - (cols * hw + hw / 2)) / 2;

    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H.toFixed(1));
    svg.setAttribute('class', 'hc' + (small ? ' sm' : ''));

    for (var i = 0; i < rows * cols; i++) {
      var row = Math.floor(i / cols), col = i % cols;
      var x = ox + col * hw + (row % 2 ? hw : hw / 2);
      var y = row * r * 1.5 + r + 2;
      var s = skills[i];
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'cell ' + (s ? 'l' + s.level : 'empty'));
      g.style.setProperty('--i', i); // order for the pop-in animation (motion layer)
      var p = document.createElementNS(NS, 'polygon');
      p.setAttribute('points', HexSigil.polyPoints(6, r - 3, 0, x, y));
      g.appendChild(p);
      if (s) {
        var idx = document.createElementNS(NS, 'text');
        idx.setAttribute('x', x.toFixed(1));
        idx.setAttribute('y', (y - r * 0.38).toFixed(1));
        idx.setAttribute('class', 'glyph');
        idx.textContent = '0x' + (i + 1).toString(16).toUpperCase().padStart(2, '0');
        var t = document.createElementNS(NS, 'text');
        t.setAttribute('x', x.toFixed(1));
        t.setAttribute('y', (y + 4).toFixed(1));
        if (small) t.setAttribute('font-size', '10');
        // Long two-word labels (e.g. "Tailwind CSS") wrap onto two lines to fit the hexagon
        var words = s.name.split(' ');
        if (s.name.length > 10 && words.length > 1) {
          var lineH = small ? 11 : 14;
          var first = words.slice(0, -1).join(' '), last = words[words.length - 1];
          [first, last].forEach(function (line, k) {
            var span = document.createElementNS(NS, 'tspan');
            span.setAttribute('x', x.toFixed(1));
            span.setAttribute('y', (y + 4 + (k - 0.5) * lineH).toFixed(1));
            span.textContent = line;
            t.appendChild(span);
          });
        } else {
          t.textContent = s.name;
        }
        g.appendChild(idx);
        g.appendChild(t);
      }
      svg.appendChild(g);
    }
    comb.innerHTML = '';
    comb.appendChild(svg);
  }
  if (comb) {
    buildComb();
    if ('ResizeObserver' in window) new ResizeObserver(buildComb).observe(comb);
    else window.addEventListener('resize', buildComb);
  }

  /* ---------- Scroll reveals ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        var s = en.target.querySelector('.sigil.pending');
        if (s && s !== heroSigil) ink(s);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (n) { io.observe(n); });
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { ink(en.target); io2.unobserve(en.target); } });
    }, { threshold: 0.3 });
    lazySigils.forEach(function (s) { io2.observe(s); });
  } else {
    reveals.forEach(function (n) { n.classList.add('in'); });
    lazySigils.forEach(ink);
  }

  /* ---------- Boot ---------- */
  var boot = $('#boot');
  function enter() { ink(heroSigil); }

  if (boot && root.classList.contains('booting')) {
    $('#bootSigil').appendChild(HexSigil.create({ seed: owner, className: 'draw-in' }));
    var lines = ['OPENING RECORD…', 'VERIFYING SEED…', 'RECORD OPEN'];
    var li = 0;
    var lineTimer = setInterval(function () {
      li = Math.min(li + 1, lines.length - 1);
      $('#bootLine').textContent = lines[li];
    }, 800);
    var done = false;
    var finish = function () {
      if (done) return;
      done = true;
      clearInterval(lineTimer);
      boot.classList.add('done');
      root.classList.remove('booting');
      try { sessionStorage.setItem('hexfile-booted', '1'); } catch (e) {}
      setTimeout(enter, 250);
      setTimeout(function () { boot.remove(); }, 800);
    };
    var timer = setTimeout(finish, 2700);
    var skip = function () { clearTimeout(timer); finish(); };
    boot.addEventListener('click', skip);
    window.addEventListener('keydown', function onKey() { window.removeEventListener('keydown', onKey); skip(); });
  } else {
    root.classList.remove('booting');
    if (boot) boot.remove();
    enter();
  }

  /* ---------- Theme toggle ---------- */
  var label = $('#themeLabel');
  var meta = $('meta[name="theme-color"]');
  function syncTheme() {
    var dark = root.getAttribute('data-theme') === 'dark';
    label.textContent = dark ? 'LIGHT' : 'DARK';
    meta.setAttribute('content', dark ? '#2B2118' : '#F7F3E3');
  }
  syncTheme();
  $('#themeToggle').addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('hexfile-theme', next); } catch (e) {}
    syncTheme();
  });

  /* ---------- Screenshot carousel ----------
     <div class="carousel"> with <figure class="slide"> children (project pages). Shows one
     screenshot at a time: arrow buttons, the left/right keys (while focus is in the carousel)
     and a swipe or drag move between them, wrapping round at the ends. Slides before the
     current one get .is-before, slides after it .is-after (the CSS shuffles them aside).
     Without this script the slides stay a plain list. */
  $$('.carousel').forEach(function (car) {
    var slides = $$('.slide', car);
    var nav = $('.carousel-nav', car);
    var stage = $('.carousel-slides', car);
    if (slides.length < 2 || !nav || !stage) { slides.forEach(function (s) { s.classList.add('is-active'); }); return; }
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var current = 0;
    slides.forEach(function (s, i) {
      s.setAttribute('role', 'group');
      s.setAttribute('aria-roledescription', 'slide');
      s.setAttribute('aria-label', (i + 1) + ' of ' + slides.length);
      var cap = $('figcaption', s);
      if (cap) {
        var count = document.createElement('span');
        count.className = 'slide-count';
        count.setAttribute('aria-hidden', 'true');
        count.textContent = pad(i + 1) + ' — ' + pad(slides.length);
        cap.appendChild(count);
      }
    });
    function show(i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        var on = k === current;
        s.classList.toggle('is-active', on);
        s.classList.toggle('is-before', k < current);
        s.classList.toggle('is-after', k > current);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
        s.inert = !on; // hidden slides' links can't be tabbed to
      });
    }
    show(0);
    nav.hidden = false;
    $$('[data-step]', nav).forEach(function (b) {
      b.addEventListener('click', function () { show(current + parseInt(b.getAttribute('data-step'), 10)); });
    });
    car.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
    });
    // Swipe (touch) or drag (mouse). A real drag doesn't also open the full-size viewer.
    var startX = null, startY = 0, swiped = false;
    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      startX = e.clientX; startY = e.clientY; swiped = false;
    });
    stage.addEventListener('pointermove', function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(e.clientY - startY)) stage.classList.add('dragging');
    });
    function end(e) {
      if (startX === null) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      startX = null;
      stage.classList.remove('dragging');
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) { swiped = true; show(current + (dx < 0 ? 1 : -1)); }
    }
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', function () { startX = null; stage.classList.remove('dragging'); });
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); }); // no ghost image while dragging
    stage.addEventListener('click', function (e) {
      if (swiped) { e.preventDefault(); e.stopPropagation(); swiped = false; }
    });
  });

  /* ---------- Screenshot viewer ----------
     Links with class "zoom" (screenshots on project pages) open the image full size
     over the page instead of leaving it. Click anywhere or press Esc to close. */
  var lightbox = null;
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a.zoom');
    if (!link || !window.HTMLDialogElement) return;
    e.preventDefault();
    if (!lightbox) {
      lightbox = document.createElement('dialog');
      lightbox.className = 'lightbox';
      lightbox.innerHTML = '<img alt=""><p>Click anywhere or press Esc to close</p>';
      lightbox.addEventListener('click', function () { lightbox.close(); });
      document.body.appendChild(lightbox);
    }
    var thumb = link.querySelector('img');
    var big = lightbox.querySelector('img');
    big.src = link.getAttribute('href');
    big.alt = thumb ? thumb.alt : '';
    lightbox.showModal();
  });

  /* ---------- Placeholder links ---------- */
  var toast = $('#toast'), toastTimer;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-soon]');
    if (!a) return;
    e.preventDefault();
    toast.textContent = 'Placeholder link: set its href in index.html';
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  });
  window.__siteReady = true; // tells the safety net in index.html that everything ran
})();
