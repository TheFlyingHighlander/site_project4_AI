/* ==========================================================================
   SITE 1101 — EDITOR SHELL + BUG GAME
   - Explorer drawer, line-number gutter, status bar, binary clock, theme
   - Roaming ASCII bugs with a visible corruption radius
   - Kill a bug: screen shakes, the survivors go berserk and chase your cursor
   ========================================================================== */

(function (global) {
  'use strict';

  var SiteApp = global.SiteApp || (global.SiteApp = {});
  var BUGS_ENABLED_KEY = 'site1101_bugs_enabled_v1';

  var BUG_RADIUS = 48;          // px — text inside this circle gets corrupted (the ring shows it)
  var ROUND_RESET_MS = 12000;   // after the boss dies, a fresh round of bugs starts after this long
  var NEAR_R = 44;              // px - cursor "graze" radius: a bug box inside it loses 1 HP
  var NEAR_R_MEGA = 100;        // graze radius while MEGA is active
  var KILL_PAD_MEGA = 22;       // px - while MEGA is active, a click this close to a bug box counts as a direct hit
  var MEGA_MS = 5000;           // how long the enlarged cursor radius lasts
  var BIG_EVERY = 3;            // landed hits needed to earn one BIG strike (scatter)
  var MEGA_EVERY = 5;           // landed hits needed to earn one MEGA strike
  var MAX_STOCK = 3;            // how many earned strikes you can store
  var MEGA_DAMAGE = 2;          // HP every bug loses from a MEGA strike
  var BOSS_HP = 15;
  var BOSS_DIRECT_DMG = 3;      // a direct hit cannot one-shot the boss
  var BOSS_RADIUS = 78;         // corruption radius of the boss
  var BOSS_SHOT_MS = 1700;      // boss fires a spear fan this often
  var BABY_ORBIT = 46;          // px - how close babies hover around their mother
  var FLING_MS = 900;           // how long bugs fly after a BIG strike
  var RAGE_MS = 6000;           // how long survivors chase the cursor after a kill
  var COMBO_WINDOW_MS = 3500;   // kill again within this time for a combo bonus
  var TICK_MS = 60;
  var BUG_HP = 3;               // clicks needed to kill an adult bug
  var BABY_RADIUS = 30;         // corruption radius of baby bugs
  var MAX_BUGS = 8;             // alive bugs cap (adults + babies)
  var BABY_CHANCE = 0.35;       // chance PER TICK (60 ms) that two calm adults who are close make a baby
  var BABY_COOLDOWN = 3500;     // min ms between babies
  var BABY_MEET_DIST = 95;      // px - two calm adults closer than this (center to center) can make a baby
  var MATE_PULL_DIST = 110;     // px - calm adults farther apart than this drift toward each other
  var MATE_PULL = 1.6;          // how strongly they drift together
  var BOSS_BARRIER_R = 180;     // px - during a combo no click inside this circle can touch the boss
  var BOSS_COMBO_FIRST_MS = 5000;     // first combo comes this long after the boss spawns
  var BOSS_COMBO_GAP_MS = 9000;       // pause between combos (+0-2 s random)
  var BOSS_COMBO_GAP_RAGE_MS = 6000;  // same, once the boss is under 50% HP
  var BOSS_COMBO_MS = 3500;           // total length of a combo (x0.75 when under 50% HP)
  var BOSS_COMBO_STEPS = [            // ms after the combo starts -> what the boss fires
    { at: 700,  kind: 'ring', n: 12, rot: 0 },
    { at: 1350, kind: 'fan',  n: 5 },
    { at: 2000, kind: 'ring', n: 12, rot: 0.26 },
    { at: 2700, kind: 'ring', n: 20, rot: 0, finisher: true }
  ];
  var SPEAR_MS = 1300;          // enraged bugs throw a spear this often
  var SPEAR_SPEED = 40;         // spear speed (same units as bug speed)
  var LINK_DIST = 170;          // bugs closer than this get a neural link
  var AIM_ASSIST_DIST = 90;     // cursor closer than this slows a bug down
  var AIM_SLOW = 0.35;          // speed multiplier while the cursor is near
  var LINE_HEIGHT = 24;

  function toPaddedBinary(num, bits) {
    var bin = num.toString(2);
    while (bin.length < bits) bin = '0' + bin;
    return bin;
  }

  function renderBitGroup(container, binaryString) {
    if (!container) return;
    var html = '';
    for (var i = 0; i < binaryString.length; i++) {
      html += '<span class="bit-led' + (binaryString.charAt(i) === '1' ? ' is-on' : '') + '"></span>';
    }
    container.innerHTML = html;
  }

  function updateBinaryClock() {
    if (!document.getElementById('binary-clock')) return;
    var now = new Date();
    var hours = now.getHours();
    var mins = now.getMinutes();
    renderBitGroup(document.getElementById('clock-hours-bits'), toPaddedBinary(hours, 6));
    renderBitGroup(document.getElementById('clock-mins-bits'), toPaddedBinary(mins, 6));
    var digital = document.getElementById('clock-digital');
    if (digital) {
      digital.textContent = (hours < 10 ? '0' + hours : hours) + ':' + (mins < 10 ? '0' + mins : mins);
    }
  }

  function updateHudDisplay() {
    if (!SiteApp.state) return;
    var snap = SiteApp.state.getSnapshot();
    var topHud = document.getElementById('topbar-hud');
    if (topHud) {
      topHud.textContent = 'LVL ' + (snap.level < 10 ? '0' + snap.level : snap.level) + ' | ' + snap.xp + ' XP';
    }
  }

  function syncThemeButton() {
    var btn = document.getElementById('theme-toggle-btn');
    if (!btn || !SiteApp.state) return;
    var current = SiteApp.state.getTheme();
    btn.textContent = '[THEME:' + current.toUpperCase() + ']';
    btn.setAttribute('aria-haspopup', 'true');
    var menu = document.getElementById('theme-picker-menu');
    if (menu) {
      var items = menu.querySelectorAll('[data-theme-opt]');
      for (var i = 0; i < items.length; i++) {
        var opt = items[i].getAttribute('data-theme-opt');
        items[i].classList.toggle('is-active', opt === current);
      }
    }
  }

  function initKonamiListener() {
    var sequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    var index = 0;
    document.addEventListener('keydown', function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === sequence[index]) {
        index++;
        if (index === sequence.length) {
          index = 0;
          SiteApp.state.recordSecret('konami-code', 'Konami Code activated!');
        }
      } else {
        index = key === sequence[0] ? 1 : 0;
      }
    });
  }

  /* ------------------------------------------------------------------------
     STATUS BAR MESSAGE
     ------------------------------------------------------------------------ */
  var statusTimer = null;
  function setStatusMessage(text, ms) {
    var el = document.getElementById('status-msg');
    if (!el) return;
    el.textContent = text;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () {
      el.textContent = 'ready';
    }, ms || 5000);
  }

  /* ------------------------------------------------------------------------
     SPATIAL GLITCH: corrupt text inside a bug's radius, restore it afterwards
     ------------------------------------------------------------------------ */
  function glitchSnippet(orig, rate) {
    if (!orig || orig.length < 3) return orig;
    var chars = '#*!x?%';
    var arr = orig.split('');
    var r = typeof rate === 'number' ? rate : 0.28;
    var maxHits = typeof rate === 'number' ? 4 : 8;
    var hits = Math.max(1, Math.min(maxHits, Math.floor(arr.length * r)));
    for (var i = 0; i < hits; i++) {
      var idx = Math.floor(Math.random() * arr.length);
      if (arr[idx] !== ' ' && arr[idx] !== '\n') {
        arr[idx] = chars.charAt(Math.floor(Math.random() * chars.length));
      }
    }
    return arr.join('');
  }

  function getGlitchTargets() {
    var main = document.querySelector('main.os-main');
    if (!main) return [];
    var candidates = main.querySelectorAll('p, td, th, h2, h3, li, .block-comment, .slogan-box');
    var list = [];
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.closest('.terminal-box') || el.querySelector('a, button, input, div, span')) continue;
      if (!el.textContent || !el.textContent.trim()) continue;
      list.push(el);
    }
    return list;
  }

  function restoreAllGlitched() {
    var corrupted = document.querySelectorAll('.bug-corrupted');
    for (var i = 0; i < corrupted.length; i++) {
      var el = corrupted[i];
      if (el.dataset.origText !== undefined) el.textContent = el.dataset.origText;
      el.classList.remove('bug-corrupted');
    }
  }

  function isNearBug(rect, cx, cy, r) {
    var nx = Math.max(rect.left, Math.min(cx, rect.right));
    var ny = Math.max(rect.top, Math.min(cy, rect.bottom));
    var dx = cx - nx;
    var dy = cy - ny;
    return dx * dx + dy * dy <= r * r;
  }

  function applySpatialCorruption(coords, rate) {
    var targets = getGlitchTargets();
    for (var i = 0; i < targets.length; i++) {
      var el = targets[i];
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;

      var near = false;
      for (var j = 0; j < coords.length; j++) {
        if (isNearBug(rect, coords[j].x, coords[j].y, coords[j].r)) { near = true; break; }
      }

      if (near) {
        if (!el.classList.contains('bug-corrupted')) {
          el.dataset.origText = el.textContent;
          el.classList.add('bug-corrupted');
        }
        el.textContent = glitchSnippet(el.dataset.origText, rate);
      } else if (el.classList.contains('bug-corrupted')) {
        if (el.dataset.origText !== undefined) el.textContent = el.dataset.origText;
        el.classList.remove('bug-corrupted');
      }
    }
  }

  /* ------------------------------------------------------------------------
     LINE-NUMBER GUTTER + CURSOR POSITION
     ------------------------------------------------------------------------ */
  function initEditorChrome() {
    var gutter = document.getElementById('line-gutter');
    var body = document.querySelector('.editor-body');
    var main = document.querySelector('.os-main');
    var pos = document.getElementById('status-pos');
    if (!gutter || !body || !main) return;

    var lastCount = 0;
    function renderGutter() {
      var h = Math.max(body.clientHeight, main.offsetHeight);
      var count = Math.ceil(h / LINE_HEIGHT);
      if (count === lastCount) return;
      lastCount = count;
      var out = [];
      for (var i = 1; i <= count; i++) out.push(i);
      gutter.textContent = out.join('\n');
    }

    renderGutter();
    if (global.ResizeObserver) {
      var ro = new ResizeObserver(renderGutter);
      ro.observe(main);
      ro.observe(body);
    }
    global.addEventListener('resize', renderGutter);

    if (pos) {
      body.addEventListener('mousemove', function (e) {
        var rect = body.getBoundingClientRect();
        var y = e.clientY - rect.top + body.scrollTop;
        var gw = gutter.offsetWidth;
        var ln = Math.max(1, Math.floor(y / LINE_HEIGHT) + 1);
        var col = Math.max(1, Math.floor((e.clientX - rect.left - gw) / 9) + 1);
        pos.textContent = 'Ln ' + ln + ', Col ' + col;
      });
    }
  }

  /* ------------------------------------------------------------------------
     SHELL INIT (explorer drawer, theme, nav highlight)
     ------------------------------------------------------------------------ */
  function initShell() {
    var pageId = document.body.getAttribute('data-page') || 'home';

    var navEls = document.querySelectorAll('[data-nav]');
    for (var i = 0; i < navEls.length; i++) {
      var el = navEls[i];
      if (el.getAttribute('data-nav') === pageId) {
        el.classList.add('is-active');
        el.setAttribute('aria-current', 'page');
        var caret = el.querySelector('.nav-caret');
        if (caret) caret.textContent = '>';
      }
    }

    var navToggle = document.getElementById('mobile-nav-toggle');
    var sidebar = document.getElementById('explorer-sidebar');
    var backdrop = document.getElementById('sidebar-backdrop');

    function setSidebar(open) {
      if (!sidebar || !navToggle) return;
      sidebar.classList.toggle('is-open', open);
      if (backdrop) backdrop.hidden = !open;
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.textContent = open ? '[X]' : '[FILES]';
    }

    if (navToggle && sidebar) {
      navToggle.addEventListener('click', function () {
        setSidebar(!sidebar.classList.contains('is-open'));
      });
      if (backdrop) backdrop.addEventListener('click', function () { setSidebar(false); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setSidebar(false);
      });
      global.addEventListener('resize', function () {
        if (global.innerWidth > 860) setSidebar(false);
      });
    }

    var themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn && SiteApp.state) {
      var wrap = document.createElement('div');
      wrap.className = 'theme-picker-wrap';
      themeBtn.parentNode.insertBefore(wrap, themeBtn);
      wrap.appendChild(themeBtn);

      var menu = document.createElement('div');
      menu.id = 'theme-picker-menu';
      menu.className = 'theme-picker-menu';
      menu.hidden = true;
      var swatches = {
        dark: '#58C97E',
        light: '#946800',
        crimson: '#EF4444',
        cyber: '#22D3EE',
        amber: '#FFB000',
        matrix: '#00FF66',
        nord: '#88C0D0'
      };
      var themes = SiteApp.state.getThemes ? SiteApp.state.getThemes() : ['dark', 'light'];
      themes.forEach(function (t) {
        var item = document.createElement('button');
        item.type = 'button';
        item.className = 'theme-picker-item';
        item.setAttribute('data-theme-opt', t);
        item.innerHTML =
          '<span class="theme-swatch" style="background:' + (swatches[t] || '#58C97E') + '"></span>' +
          '<span>' + t.toUpperCase() + '</span>';
        item.addEventListener('click', function () {
          SiteApp.state.applyTheme(t);
          syncThemeButton();
          menu.hidden = true;
          themeBtn.setAttribute('aria-expanded', 'false');
        });
        menu.appendChild(item);
      });
      wrap.appendChild(menu);

      syncThemeButton();
      themeBtn.setAttribute('aria-expanded', 'false');
      themeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var nextOpen = menu.hidden;
        menu.hidden = !nextOpen;
        themeBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      });
      document.addEventListener('click', function (e) {
        if (!menu.hidden && !wrap.contains(e.target)) {
          menu.hidden = true;
          themeBtn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !menu.hidden) {
          menu.hidden = true;
          themeBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    var secretBtn = document.getElementById('explorer-secret-btn');
    if (secretBtn && SiteApp.state) {
      secretBtn.addEventListener('click', function () {
        SiteApp.state.recordSecret('hidden-floppy-disk', 'Found .secret.sys in Explorer!');
      });
    }

    if (SiteApp.state) {
      SiteApp.state.recordPageVisit(pageId);
      updateHudDisplay();
      global.addEventListener('site1101:statechange', updateHudDisplay);
      global.addEventListener('site1101:themechange', syncThemeButton);
    }

    updateBinaryClock();
    setInterval(updateBinaryClock, 1000);
    initKonamiListener();
    initEditorChrome();
    var replayBtn = document.getElementById('replay-btn');
    if (replayBtn) {
      replayBtn.addEventListener('click', function () {
        if (SiteApp.intro) SiteApp.intro.play({ replay: true, skipIntro: true });
      });
    }

    var gameBtn = document.getElementById('explorer-game-btn');
    if (gameBtn) {
      gameBtn.addEventListener('click', function () {
        setSidebar(false);
        if (SiteApp.intro) SiteApp.intro.play({ replay: true, skipIntro: true });
      });

      var labelWrap = gameBtn.querySelector('span');
      var origLabel = labelWrap ? labelWrap.innerHTML : '';
      var glitchSamples = ['2#.e*e', '23.x!e', '##.exe', '23.e%e'];
      var triggerGameGlitch = function () {
        if (document.hidden || (SiteApp.intro && SiteApp.intro.isRunning())) {
          setTimeout(triggerGameGlitch, 3500);
          return;
        }
        gameBtn.classList.add('is-glitching');
        if (labelWrap) {
          var sample = glitchSamples[Math.floor(Math.random() * glitchSamples.length)];
          labelWrap.innerHTML = '<span class="nav-caret">&gt;</span> ' + sample;
        }
        setTimeout(function () {
          gameBtn.classList.remove('is-glitching');
          if (labelWrap) labelWrap.innerHTML = origLabel;
          setTimeout(triggerGameGlitch, 2800 + Math.random() * 4200);
        }, 220 + Math.random() * 140);
      };
      setTimeout(triggerGameGlitch, 1600);
    }
  }

  SiteApp.shell = {
    restoreAllGlitched: restoreAllGlitched,
    glitchSnippet: glitchSnippet,
    getGlitchTargets: getGlitchTargets,
    applySpatialCorruption: applySpatialCorruption,
    setStatusMessage: setStatusMessage
  };

  document.addEventListener('DOMContentLoaded', initShell);
})(window);
