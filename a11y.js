/* =========================================================================
   Accessibility toolbar — shared by / , /dj/ and the statement page.
   Israeli Standard 5568 (WCAG 2.0 AA), per the Equal Rights for Persons with
   Disabilities (Service Accessibility Adjustments) Regulations, 5773-2013.

   Self-contained: no third party, no account, no key, no network call.
   Every setting is a class on <html>; the styles each one triggers live in
   a11y.css. Settings persist in localStorage.

   Loaded in <head> WITHOUT defer on purpose: the saved classes go on before
   first paint, so someone who chose high contrast never sees a flash of the
   normal page first.
   ========================================================================= */
(function () {
  'use strict';

  var KEY  = 'liav-a11y';
  var root = document.documentElement;

  /* Toggles, grouped the way the panel presents them. `cls` is the class put
     on <html>; `pair` names the toggle this one switches off, for the three
     mutually exclusive pairs. */
  var TOGGLES = {
    guide:      { cls: 'a11y-guide' },
    mask:       { cls: 'a11y-mask' },
    hideImages: { cls: 'a11y-hide-images' },
    motion:     { cls: 'a11y-no-motion' },
    cursorLight:{ cls: 'a11y-cursor-light', pair: 'cursorDark' },
    cursorDark: { cls: 'a11y-cursor-dark',  pair: 'cursorLight' },

    contrast:   { cls: 'a11y-contrast' },
    invert:     { cls: 'a11y-invert',    pair: 'grayscale' },
    grayscale:  { cls: 'a11y-grayscale', pair: 'invert' },
    underline:  { cls: 'a11y-underline' },

    textUp:     { cls: 'a11y-text-up',   pair: 'textDown' },
    textDown:   { cls: 'a11y-text-down', pair: 'textUp' },
    spacing:    { cls: 'a11y-spacing' },
    lineHeight: { cls: 'a11y-line-height' },
    readable:   { cls: 'a11y-readable' }
  };

  /* Anything that makes content taller has to unlock /dj/, which is a
     deliberate single screen with overflow:hidden. Clipped text is a worse
     failure than a scrollbar. */
  var REFLOW = ['textUp', 'spacing', 'lineHeight', 'readable', 'contrast'];

  var state = {};
  Object.keys(TOGGLES).forEach(function (k) { state[k] = false; });

  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    Object.keys(TOGGLES).forEach(function (k) { if (saved[k]) state[k] = true; });
  } catch (e) { /* private mode or storage off: defaults stand */ }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function applyClasses() {
    Object.keys(TOGGLES).forEach(function (k) {
      root.classList.toggle(TOGGLES[k].cls, !!state[k]);
    });
    root.classList.toggle('a11y-reflow', REFLOW.some(function (k) { return state[k]; }));
  }
  applyClasses();

  /* ---- text scaling ----------------------------------------------------
     Both pages set type in px, so changing the root font-size would move
     almost nothing. Each element's own size is read once and multiplied.
     Capped: scaling the portfolio's 144px display headline overflowed the
     panel with no way to scroll to it, and display type is already far past
     the size WCAG 1.4.4 is concerned with. */
  var BASE = 'a11yBase';
  var SCALE_CEILING = 24;

  function factor() { return state.textUp ? 1.18 : state.textDown ? 0.88 : 1; }

  function scalable(el) {
    if (el.closest && el.closest('.a11y-panel, .a11y-fab, .a11y-skip, .skip-link, .a11y-structure')) return false;
    var t = el.tagName;
    if (t === 'SCRIPT' || t === 'STYLE' || t === 'HEAD' || t === 'SVG' || t === 'PATH') return false;
    for (var i = 0; i < el.childNodes.length; i++) {
      if (el.childNodes[i].nodeType === 3 && el.childNodes[i].textContent.trim()) return true;
    }
    return false;
  }

  function applyText(el) {
    var k = factor();
    if (el.dataset[BASE] === undefined) {
      el.dataset[BASE] = parseFloat(getComputedStyle(el).fontSize) || 16;
    }
    var base = parseFloat(el.dataset[BASE]);
    if (k === 1 || base > SCALE_CEILING) { el.style.removeProperty('font-size'); return; }
    el.style.setProperty('font-size', (base * k).toFixed(2) + 'px', 'important');
  }

  function scaleAll(ctx) {
    var scope = ctx || document.body;
    if (!scope) return;
    var nodes = scope.querySelectorAll('*');
    for (var i = 0; i < nodes.length; i++) if (scalable(nodes[i])) applyText(nodes[i]);
    if (ctx && ctx !== document.body && ctx.nodeType === 1 && scalable(ctx)) applyText(ctx);
  }

  /* The portfolio builds its project detail panel after load, so new text has
     to be caught as it arrives or it stays at the base size. */
  var observer = null;
  function watch() {
    if (observer || !window.MutationObserver || !document.body) return;
    observer = new MutationObserver(function (muts) {
      if (factor() === 1) return;
      muts.forEach(function (m) {
        for (var j = 0; j < m.addedNodes.length; j++) {
          if (m.addedNodes[j].nodeType === 1) scaleAll(m.addedNodes[j]);
        }
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  /* ---- reading guide and reading mask ---------------------------------- */
  var guideEl = null, maskTop = null, maskBottom = null, pointerBound = false;
  var MASK_BAND = 110;

  function ensureChrome() {
    if (guideEl) return;
    guideEl = document.createElement('div');
    guideEl.className = 'a11y-guide-bar';
    guideEl.setAttribute('aria-hidden', 'true');
    maskTop = document.createElement('div');
    maskTop.className = 'a11y-mask-pane a11y-mask-top';
    maskTop.setAttribute('aria-hidden', 'true');
    maskBottom = document.createElement('div');
    maskBottom.className = 'a11y-mask-pane a11y-mask-bottom';
    maskBottom.setAttribute('aria-hidden', 'true');
    document.body.appendChild(guideEl);
    document.body.appendChild(maskTop);
    document.body.appendChild(maskBottom);
  }

  function onPointer(e) {
    var y = e.clientY;
    if (state.guide && guideEl) guideEl.style.top = y + 'px';
    if (state.mask && maskTop) {
      maskTop.style.height = Math.max(0, y - MASK_BAND / 2) + 'px';
      maskBottom.style.top = (y + MASK_BAND / 2) + 'px';
    }
  }

  function syncPointer() {
    var need = state.guide || state.mask;
    if (need) {
      ensureChrome();
      if (!pointerBound) {
        window.addEventListener('mousemove', onPointer, { passive: true });
        pointerBound = true;
      }
    } else if (pointerBound) {
      window.removeEventListener('mousemove', onPointer);
      pointerBound = false;
    }
  }

  /* ---- mute media ------------------------------------------------------ */
  function muteMedia() {
    [].forEach.call(document.querySelectorAll('video, audio'), function (m) {
      m.muted = true;
      try { m.pause(); } catch (e) {}
    });
  }

  /* ---- read aloud ------------------------------------------------------ */
  var speaking = false;
  function readableText() {
    var clone = document.body.cloneNode(true);
    [].forEach.call(clone.querySelectorAll('nav, footer, script, style, .a11y-panel, .a11y-fab, .a11y-skip, .skip-link, .a11y-structure, [aria-hidden="true"]'),
      function (el) { el.remove(); });
    return clone.textContent.replace(/\s+/g, ' ').trim();
  }
  function toggleSpeech(btn) {
    if (!('speechSynthesis' in window)) return false;
    if (speaking) { window.speechSynthesis.cancel(); speaking = false; return false; }
    var u = new SpeechSynthesisUtterance(readableText().slice(0, 30000));
    u.lang = document.documentElement.lang || 'en';
    u.onend = function () { speaking = false; if (btn) setState(btn, false); };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    speaking = true;
    return true;
  }

  /* ---- page structure -------------------------------------------------- */
  function buildStructure(panel) {
    var old = panel.querySelector('.a11y-structure');
    if (old) { old.remove(); return false; }
    var list = document.createElement('div');
    list.className = 'a11y-structure';
    var hs = [].filter.call(document.querySelectorAll('h1, h2, h3'), function (h) {
      return h.offsetParent !== null && h.textContent.trim() && !h.closest('.a11y-panel');
    });
    if (!hs.length) {
      list.innerHTML = '<p class="a11y-sub">No headings on this page.</p>';
    } else {
      hs.forEach(function (h) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'a11y-struct-item a11y-lvl-' + h.tagName.toLowerCase();
        b.textContent = h.textContent.trim().slice(0, 60);
        b.addEventListener('click', function () {
          if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
          h.scrollIntoView({ block: 'center' });
          h.focus();
        });
        list.appendChild(b);
      });
    }
    panel.appendChild(list);
    return true;
  }

  function setState(btn, on) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    var s = btn.querySelector('.a11y-state');
    if (s) s.textContent = on ? 'On' : 'Off';
  }

  /* ---- the UI ---------------------------------------------------------- */
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="3.6" r="2.1"/>' +
    '<path d="M21 7.2c0 .7-.6 1.3-1.3 1.3-1.9 0-3.6-.3-5.2-.7v2.6l3.2 10.1c.2.8-.2 1.5-.9 1.7-.8.2-1.5-.2-1.7-1L12.4 15h-.8l-2.7 6.2c-.3.8-1 1.2-1.7 1-.7-.2-1.1-.9-.9-1.7l3.2-10.1V7.8c-1.6.4-3.3.7-5.2.7C3.6 8.5 3 7.9 3 7.2s.6-1.3 1.3-1.3c3 0 5.3-.8 7.7-.8s4.7.8 7.7.8c.7 0 1.3.6 1.3 1.3z"/>' +
    '</svg>';

  var GROUPS = [
    ['Navigation', [
      ['guide',       'Reading guide'],
      ['mask',        'Reading mask'],
      ['hideImages',  'Hide images'],
      ['motion',      'Stop animations'],
      ['muteMedia',   'Mute media'],
      ['structure',   'Page structure'],
      ['speak',       'Read page aloud'],
      ['cursorLight', 'Big light cursor'],
      ['cursorDark',  'Big dark cursor']
    ]],
    ['Colours', [
      ['contrast',   'High contrast'],
      ['invert',     'Invert colours'],
      ['grayscale',  'Grayscale'],
      ['underline',  'Underline links']
    ]],
    ['Text', [
      ['textUp',     'Increase text size'],
      ['textDown',   'Decrease text size'],
      ['spacing',    'Letter spacing'],
      ['lineHeight', 'Line height'],
      ['readable',   'Readable font']
    ]]
  ];

  function build() {
    if (!document.body || document.querySelector('.a11y-fab')) return;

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

    var base = /\/dj\//.test(location.pathname) ? '../' : '';
    var html = '<h2>Accessibility</h2>' +
      '<p class="a11y-sub">Your choices are remembered on this device.</p>';
    GROUPS.forEach(function (g) {
      html += '<p class="a11y-group">' + g[0] + '</p>';
      g[1].forEach(function (t) {
        html += '<button type="button" class="a11y-opt" data-act="' + t[0] + '" aria-pressed="false">' +
                '<span>' + t[1] + '</span><span class="a11y-state">Off</span></button>';
      });
    });
    html += '<button type="button" class="a11y-reset" data-act="reset">Reset all</button>' +
            '<a class="a11y-statement-link" href="' + base + 'accessibility.html">Accessibility statement</a>';
    panel.innerHTML = html;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    function sync() {
      applyClasses();
      syncPointer();
      [].forEach.call(panel.querySelectorAll('.a11y-opt'), function (b) {
        var act = b.dataset.act;
        if (act in TOGGLES) setState(b, !!state[act]);
      });
      scaleAll(document.body);
      persist();
    }

    function open(yes) {
      panel.hidden = !yes;
      fab.setAttribute('aria-expanded', yes ? 'true' : 'false');
      if (yes) { var f = panel.querySelector('.a11y-opt'); if (f) f.focus(); }
    }

    fab.addEventListener('click', function () { open(panel.hidden); });

    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b || b.classList.contains('a11y-struct-item')) return;
      var act = b.dataset.act;

      if (act === 'reset') {
        Object.keys(TOGGLES).forEach(function (k) { state[k] = false; });
        if (speaking) { window.speechSynthesis.cancel(); speaking = false; }
        var s = panel.querySelector('.a11y-structure'); if (s) s.remove();
        [].forEach.call(panel.querySelectorAll('.a11y-opt'), function (x) { setState(x, false); });
        scaleAll(document.body);
        sync();
        return;
      }
      if (act === 'muteMedia')  { muteMedia(); setState(b, true); return; }
      if (act === 'speak')      { setState(b, toggleSpeech(b)); return; }
      if (act === 'structure')  { setState(b, buildStructure(panel)); return; }

      if (act in TOGGLES) {
        state[act] = !state[act];
        var pair = TOGGLES[act].pair;
        if (pair && state[act]) state[pair] = false;
        sync();
      }
    });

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
