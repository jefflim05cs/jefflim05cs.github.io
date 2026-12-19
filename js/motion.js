/* ==========================================================================
   motion.js: the site's motion layer. Loaded after main.js on every page.
   - Hex decode: headings scramble through hex characters, then resolve
   - Staggered reveals: siblings arrive one after another
   - Count-up numbers: <span class="count" data-to="700">700</span>
   - Card tilt, cursor glow and artwork parallax on project cards
   - Living sigil: the hero plate tilts toward the cursor and pulses on click
   Everything here is skipped when the visitor asks for reduced motion.
   Each part only runs if its elements are on the page.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var finePointer = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Run fn once the boot intro (home page only) has finished, so nothing animates behind it.
  function whenBooted(fn) {
    if (!root.classList.contains('booting')) return fn();
    var mo = new MutationObserver(function () {
      if (!root.classList.contains('booting')) { mo.disconnect(); setTimeout(fn, 250); }
    });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  }

  // Call fn(el) once, the first time el is well inside the viewport.
  function onView(els, fn, threshold) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        fn(en.target);
      });
    }, { threshold: threshold || 0.4 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Staggered reveals ----------
     Reveal items that share a parent arrive one after another (--i feeds the CSS delay). */
  var groups = new Map();
  $$('.reveal').forEach(function (el) {
    var p = el.parentNode;
    if (!groups.has(p)) groups.set(p, []);
    groups.get(p).push(el);
  });
  groups.forEach(function (items) {
    items.forEach(function (el, i) { el.style.setProperty('--i', Math.min(i, 5)); });
  });

  /* ---------- Hex decode ---------- */
  var GLYPHS = '0123456789ABCDEF#/<>';
  function decode(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var nodes = [], n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push({ node: n, text: n.nodeValue });
    if (!nodes.length) return;
    var total = nodes.reduce(function (a, o) { return a + o.text.length; }, 0);
    var duration = Math.min(1100, 380 + total * 32);
    // each character settles at its own moment, roughly left to right
    var offset = 0;
    nodes.forEach(function (o) {
      o.at = o.text.split('').map(function (_, i) {
        return Math.min(1, ((offset + i) / total) * 0.75 + Math.random() * 0.25);
      });
      offset += o.text.length;
    });
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    el.style.minHeight = el.offsetHeight + 'px';
    var start = performance.now();
    (function frame(now) {
      var t = Math.min(1, (now - start) / duration);
      nodes.forEach(function (o) {
        var out = '';
        for (var i = 0; i < o.text.length; i++) {
          var c = o.text[i];
          out += (t >= o.at[i] || c === ' ' || c === '.') ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        o.node.nodeValue = out;
      });
      if (t < 1) requestAnimationFrame(frame);
      else {
        nodes.forEach(function (o) { o.node.nodeValue = o.text; });
        el.removeAttribute('aria-label');
        el.style.minHeight = '';
      }
    })(start);
  }

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    var to = parseInt(el.getAttribute('data-to'), 10);
    if (!to) return;
    var start = performance.now(), duration = 1400;
    (function frame(now) {
      var t = Math.min(1, (now - start) / duration);
      el.textContent = Math.round(to * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(frame);
    })(start);
  }

  whenBooted(function () {
    onView($$('.hero h1, .page-head h1, .section-head h2, .prose h2, .project h3, .contact h2, .shot h3'), function (el) {
      setTimeout(function () { decode(el); }, 120);
    }, 0.6);
    onView($$('.count'), countUp, 0.8);
  });

  /* ---------- Project cards: tilt, cursor glow, artwork parallax ---------- */
  if (finePointer) {
    $$('.project').forEach(function (card) {
      var raf = 0, ev = null;
      function update() {
        raf = 0;
        var r = card.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - 0.5;   // -0.5 .. 0.5
        var y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ty', (x * 3).toFixed(2) + 'deg');
        card.style.setProperty('--tx', (-y * 2.5).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (ev.clientX - r.left).toFixed(0) + 'px');
        card.style.setProperty('--my', (ev.clientY - r.top).toFixed(0) + 'px');
        card.style.setProperty('--px', x.toFixed(3));
        card.style.setProperty('--py', y.toFixed(3));
      }
      card.addEventListener('pointermove', function (e) { ev = e; if (!raf) raf = requestAnimationFrame(update); });
      card.addEventListener('pointerleave', function () {
        ['--tx', '--ty', '--px', '--py'].forEach(function (p) { card.style.removeProperty(p); });
      });
    });
  }

  /* ---------- Living sigil ----------
     The hero plate (home) or project logo (project pages) leans toward the cursor,
     easing toward the target each frame. Clicking the hero sigil pulses it. */
  var tiltEl = document.querySelector('.plate-inner, .page-logo img, .page-sigil');
  if (tiltEl && finePointer) {
    var cur = { x: 0, y: 0 }, target = { x: 0, y: 0 }, running = false;
    window.addEventListener('pointermove', function (e) {
      var r = tiltEl.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      var dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      target.x = Math.max(-1, Math.min(1, dx * 2));
      target.y = Math.max(-1, Math.min(1, dy * 2));
      if (!running) { running = true; requestAnimationFrame(step); }
    });
    document.addEventListener('pointerleave', function () { target.x = 0; target.y = 0; });
    var step = function () {
      cur.x += (target.x - cur.x) * 0.08;
      cur.y += (target.y - cur.y) * 0.08;
      tiltEl.style.setProperty('--lean-y', (cur.x * 9).toFixed(2) + 'deg');
      tiltEl.style.setProperty('--lean-x', (-cur.y * 7).toFixed(2) + 'deg');
      if (Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > 0.002) requestAnimationFrame(step);
      else running = false;
    };
    tiltEl.classList.add('leaning');
  }

  var heroPlate = document.querySelector('.plate-inner');
  if (heroPlate) {
    heroPlate.addEventListener('click', function () {
      heroPlate.classList.remove('pulse');
      void heroPlate.offsetWidth; // restart the animation
      heroPlate.classList.add('pulse');
    });
    heroPlate.addEventListener('animationend', function (e) {
      if (e.animationName === 'plate-pulse') heroPlate.classList.remove('pulse');
    });
  }
})();
