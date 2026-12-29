/* =========================================================================
   Accessibility toolbar — shared by / and /dj/
   Israeli Standard 5568 (WCAG 2.0 AA). Self-contained: no third party, no
   account, no key, no network. Settings live in localStorage and are applied
   as classes on <html>; every rule they trigger is in a11y.css.

   Loaded in <head> WITHOUT defer on purpose: the saved classes go on before
   first paint, so someone who chose high contrast does not get a flash of the
   normal page first.
   ========================================================================= */
(function () {
  'use strict';

  var KEY = 'liav-a11y';
  var root = document.documentElement;

  /* Text is set in px on both pages, so changing the root font-size would
     move almost nothing. Each element's own size is read once, kept, and
     multiplied — which is why the steps are a number, not a class. */
  var STEPS = [1, 1.25, 1.5];
  var STEP_NAMES = ['Normal', 'Large', 'Largest'];

  var state = { text: 0, contrast: false, underline: false, motion: false };

  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (typeof saved.text === 'number' && saved.text >= 0 && saved.text < STEPS.length) state.text = saved.text;
    state.contrast  = !!saved.contrast;
    state.underline = !!saved.underline;
    state.motion    = !!saved.motion;
  } catch (e) { /* private mode, or storage disabled: fall back to defaults */ }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* Classes first, before anything is painted. */
  function applyClasses() {
    root.classList.toggle('a11y-text-lg',    state.text > 0);
    root.classList.toggle('a11y-contrast',   state.contrast);
    root.classList.toggle('a11y-underline',  state.underline);
    root.classList.toggle('a11y-no-motion',  state.motion);
  }
  applyClasses();

  /* ---- text scaling --------------------------------------------------- */
  /* The toolbar excludes itself, or its own labels would grow with the page
     and push the panel off screen. */
  var BASE = 'a11yBase';
  function scalable(el) {
    if (el.closest && el.closest('.a11y-panel, .a11y-fab, .a11y-skip, .skip-link')) return false;
    var t = el.tagName;
    if (t === 'SCRIPT' || t === 'STYLE' || t === 'SVG' || t === 'PATH' || t === 'HEAD') return false;
    for (var i = 0; i < el.childNodes.length; i++) {
      if (el.childNodes[i].nodeType === 3 && el.childNodes[i].textContent.trim()) return true;
    }
    return false;
  }

  /* Only text at or under this size is scaled. WCAG 1.4.4 is about reading
     small text; the portfolio's display headline is already 144px, and
     multiplying that by 1.5 produced 216px type that overflowed the panel
     with no way to scroll to it — a worse outcome than leaving it alone. */
  var SCALE_CEILING = 24;

  function applyText(el) {
    var k = STEPS[state.text];
    if (el.dataset[BASE] === undefined) {
      el.dataset[BASE] = parseFloat(getComputedStyle(el).fontSize) || 16;
    }
    var base = parseFloat(el.dataset[BASE]);
    if (k === 1 || base > SCALE_CEILING) { el.style.removeProperty('font-size'); return; }
    el.style.setProperty('font-size', (base * k).toFixed(2) + 'px', 'important');
  }

  function scaleAll(ctx) {
    var nodes = (ctx || document.body).querySelectorAll('*');
    for (var i = 0; i < nodes.length; i++) if (scalable(nodes[i])) applyText(nodes[i]);
    if (ctx && ctx !== document.body && scalable(ctx)) applyText(ctx);
  }

  /* The portfolio builds its project detail panel in JS after load, so new
     text has to be caught as it arrives or it would stay at the base size. */
  var observer = null;
  function watch() {
    if (observer || !window.MutationObserver) return;
    observer = new MutationObserver(function (muts) {
      if (state.text === 0) return;
      for (var i = 0; i < muts.length; i++) {
        for (var j = 0; j < muts[i].addedNodes.length; j++) {
          var n = muts[i].addedNodes[j];
          if (n.nodeType === 1) scaleAll(n);
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  /* ---- the UI ---------------------------------------------------------- */
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="3.6" r="2.1"/>' +
    '<path d="M21 7.2c0 .7-.6 1.3-1.3 1.3-1.9 0-3.6-.3-5.2-.7v2.6l3.2 10.1c.2.8-.2 1.5-.9 1.7-.8.2-1.5-.2-1.7-1L12.4 15h-.8l-2.7 6.2c-.3.8-1 1.2-1.7 1-.7-.2-1.1-.9-.9-1.7l3.2-10.1V7.8c-1.6.4-3.3.7-5.2.7C3.6 8.5 3 7.9 3 7.2s.6-1.3 1.3-1.3c3 0 5.3-.8 7.7-.8s4.7.8 7.7.8c.7 0 1.3.6 1.3 1.3z"/>' +
    '</svg>';

  function build() {
    if (document.querySelector('.a11y-fab')) return;

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'a11y-fab';
    fab.id = 'a11yFab';
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'a11yPanel');
    fab.setAttribute('aria-label', 'Accessibility options');
    fab.setAttribute('title', 'Accessibility options');
    fab.innerHTML = ICON;

    var panel = document.createElement('div');
    panel.className = 'a11y-panel';
    panel.id = 'a11yPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Accessibility options');
    panel.hidden = true;

    /* dj/ sits one level down, so the statement link has to climb. */
    var base = /\/dj\//.test(location.pathname) ? '../' : '';

    panel.innerHTML =
      '<h2>Accessibility</h2>' +
      '<p class="a11y-sub">Your choices are remembered on this device.</p>' +
      '<button type="button" class="a11y-opt" data-act="text" aria-pressed="false">' +
        '<span>Text size</span><span class="a11y-state" data-state="text">Normal</span></button>' +
      '<button type="button" class="a11y-opt" data-act="contrast" aria-pressed="false">' +
        '<span>High contrast</span><span class="a11y-state">Off</span></button>' +
      '<button type="button" class="a11y-opt" data-act="underline" aria-pressed="false">' +
        '<span>Underline links</span><span class="a11y-state">Off</span></button>' +
      '<button type="button" class="a11y-opt" data-act="motion" aria-pressed="false">' +
        '<span>Stop animations</span><span class="a11y-state">Off</span></button>' +
      '<button type="button" class="a11y-reset" data-act="reset">Reset all</button>' +
      '<a class="a11y-statement-link" href="' + base + 'accessibility.html">Accessibility statement</a>';

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    function sync() {
      applyClasses();
      panel.querySelectorAll('.a11y-opt').forEach(function (b) {
        var act = b.dataset.act;
        var on = act === 'text' ? state.text > 0 : state[act];
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        var s = b.querySelector('.a11y-state');
        if (s) s.textContent = act === 'text' ? STEP_NAMES[state.text] : (on ? 'On' : 'Off');
      });
      scaleAll(document.body);
      persist();
    }

    function open(yes) {
      panel.hidden = !yes;
      fab.setAttribute('aria-expanded', yes ? 'true' : 'false');
      if (yes) {
        var first = panel.querySelector('.a11y-opt');
        if (first) first.focus();
      }
    }

    fab.addEventListener('click', function () { open(panel.hidden); });

    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var act = b.dataset.act;
      if (act === 'reset') {
        state = { text: 0, contrast: false, underline: false, motion: false };
        scaleAll(document.body);           /* clears the inline sizes */
      } else if (act === 'text') {
        state.text = (state.text + 1) % STEPS.length;
      } else {
        state[act] = !state[act];
      }
      sync();
    });

    /* Escape closes it and hands focus back, so a keyboard user is never
       stranded inside the panel. */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { open(false); fab.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (panel.hidden) return;
      if (!panel.contains(e.target) && !fab.contains(e.target)) open(false);
    });

    sync();
    watch();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
