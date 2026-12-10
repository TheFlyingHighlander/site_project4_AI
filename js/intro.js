/* ==========================================================================
   SITE 1101 — INTRO & 23.EXE BUG ARENA (2 LEVELS + DEBUGGER ISMAYIL RESCUE)
   Level 1: Fight 23 bugs (arrows, pack rush + sword, merges) -> Level 1 Boss
   Level 2: All-out swarm ambush tries to finish the cursor -> last-second
            rescue by Police Bot (Debugger) ISMAYIL -> Thank ISMAYIL -> exit
   ========================================================================== */

(function (global) {
  'use strict';

  var SiteApp = global.SiteApp || (global.SiteApp = {});
  var DONE_KEY = 'site1101_intro_done_v1';

  /* ---- tuning (all numbers in one place) ---- */
  var CFG = {
    BUG_COUNT: 23,
    BUG_HP: 3,
    BABY_HP: 1,
    XP_PER_BUG: 10, XP_PER_BABY: 5,
    CLICK_PAD: 12,
    BUG_RADIUS: 48, BABY_RADIUS: 30, BOSS_RADIUS: 78,
    LINK_DIST: 170,
    BABY_CHANCE: 0.10,
    BABY_COOLDOWN: 4200, BABY_MEET_DIST: 95, BABY_ORBIT: 46,
    BABY_MAX_ALIVE: 5, BABY_MAX_TOTAL: 8,
    MATE_PULL_DIST: 110, MATE_PULL: 0.5,
    PLAYER_HP: 100,
    PLAYER_IFRAME_MS: 380,
    ARROW_SPEED: 10.5,
    ARROW_DMG: 8,
    ARROW_CAP: 16,
    SWORD_DMG: 14,
    BITE_DMG: 6,
    MERGE_CHANCE: 0.35,
    MERGE_COOLDOWN: 2600,
    BOSS_HP: 30,
    BOSS_DIRECT_DMG: 3,
    BOSS_BARRIER_R: 170,
    BOSS_COMBO_FIRST_MS: 5000, BOSS_COMBO_GAP_MS: 9000, BOSS_COMBO_GAP_RAGE_MS: 6500, BOSS_COMBO_MS: 3500,
    MINION_EVERY_MS: 6000,
    MINION_BATCH: 2,
    MINION_CAP: 6,
    BIG_EVERY: 3,
    MEGA_EVERY: 5,
    ULT_EVERY: 9,
    MAX_STOCK: 3,
    BIG_CD_MS: 1200,
    MEGA_CD_MS: 2000,
    ULT_CD_MS: 3500,
    BIG_DAMAGE: 2,
    BIG_BOSS_DAMAGE: 4,
    BIG_RADIUS: 280,
    MEGA_DAMAGE: 4,
    MEGA_BOSS_DAMAGE: 7,
    MEGA_RADIUS: 480,
    ULT_DAMAGE: 10,
    ULT_BOSS_DAMAGE: 14,
    ULT_HEAL: 30,
    LVL2_DURATION_MS: 8000,
    LVL2_INITIAL_COUNT: 30,
    LVL2_SWARM_CAP: 40,
    LVL2_WAVE_BATCH: 6,
    LVL2_BOT_HP: 6,
    LVL2_ELITE_HP: 12,
    LVL2_ARROW_CAP: 48,
    LVL2_ARROW_DMG: 11,
    LVL2_BITE_DMG: 14,
    LVL2_ELITE_BITE_DMG: 18,
    LVL2_SWORD_DMG: 18
  };
  var COMBO_STEPS = [
    { at: 700 }, { at: 1350 }, { at: 2000 }, { at: 2700, finisher: true }
  ];
  var TICK = 50;

  var SPRITES = [['{\\o/}', '{~_~}'], ['<@_@>', '/|x|\\'], ['[o_O]', '[x_x]'], ['*(#_#)', '~(^_^)']];
  var MINI = ['.o.', '.-.'];
  var CRY = ['T_T', ';_;'];
  var CLASH = ['*ZAP!*', 'ERR!', '!=', 'POW!'];
  var HELLO = ['hi', 'hello', 'hey!', 'ping', 'sup?', 'ack', '0x48 0x49'];
  var CRY_WORDS = ['WAAAH!', 'mama?', 'waaah...', ';_;', 'MAMAAA!'];
  var MAP_LABELS = ['SEC 01:A7', '/dev/bug0', 'NODE 0x2F', 'MEM 4096K', 'GRID 12,07', 'ROOT//NEST', 'PID 1101', 'NULL PTR', 'SEC 09:C3', 'SYS.LOG', 'COORD 41.7,49.8', 'HEAP 0xBEEF'];
  var RAGE = ['(>_<)', '(#>_<#)'];
  var BOSS = ['/{(O_O)}\\', '-{(O_O)}-', '\\{(o_o)}/', '-{(O_O)}-'];
  var BOSS_RAGE = ['/{(>_<)}\\', '-{(#_#)}-', '\\{(>_<)}/', '-{(#_#)}-'];
  var BOSS_WIND = ['[{(>O<)}]', '[{(#O#)}]'];
  var BOSS_FIRE = ['\\{(>_<)}/', '/{(>_<)}\\'];
  var BOSS_DIZZY = ['<{(@_@)}>', '<{(x_@)}>', '<{(@_x)}>'];

  var running = false;

  function isDone() {
    try { if (global.localStorage.getItem(DONE_KEY) === '1') return true; } catch (e) {}
    try { if (global.sessionStorage.getItem(DONE_KEY) === '1') return true; } catch (e) {}
    return String(global.name || '').indexOf(DONE_KEY) !== -1;
  }
  function markDone() {
    try { global.localStorage.setItem(DONE_KEY, '1'); } catch (e) {}
    try { global.sessionStorage.setItem(DONE_KEY, '1'); } catch (e) {}
    if (String(global.name || '').indexOf(DONE_KEY) === -1) global.name = (global.name || '') + ' ' + DONE_KEY;
  }
  function clearDone() {
    try { global.localStorage.removeItem(DONE_KEY); } catch (e) {}
    try { global.sessionStorage.removeItem(DONE_KEY); } catch (e) {}
    global.name = String(global.name || '').replace(DONE_KEY, '').trim();
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function rep(ch, n) { return new Array(Math.max(0, n) + 1).join(ch); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function mk(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  /* ---------------- page text corruption (phase 1 and return) ---------------- */
  function corruptPage(prob) {
    var sh = SiteApp.shell;
    if (!sh) return;
    sh.getGlitchTargets().forEach(function (el) {
      if (Math.random() > prob) return;
      if (!el.classList.contains('bug-corrupted')) {
        el.dataset.origText = el.textContent;
        el.classList.add('bug-corrupted');
      }
      el.textContent = sh.glitchSnippet(el.dataset.origText);
    });
  }
  function healPage(prob) {
    var sh = SiteApp.shell;
    if (!sh) return;
    document.querySelectorAll('.bug-corrupted').forEach(function (el) {
      if (Math.random() > prob) return;
      if (el.dataset.origText !== undefined) el.textContent = el.dataset.origText;
      el.classList.remove('bug-corrupted');
    });
  }

  /* ---------------- DOM scaffold ---------------- */
  var EYE_SVG =
    '<svg class="intro-eye" id="intro-eye" viewBox="0 0 600 340" aria-hidden="true">' +
    '<defs><pattern id="hex" width="14" height="12" patternUnits="userSpaceOnUse">' +
    '<circle cx="4" cy="4" r="3" fill="none" stroke="currentColor" stroke-width="0.8"/>' +
    '<circle cx="11" cy="10" r="3" fill="none" stroke="currentColor" stroke-width="0.8"/></pattern>' +
    '<clipPath id="eye-clip"><path d="M20 190 Q300 10 580 190 Q300 370 20 190Z"/></clipPath></defs>' +
    '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">' +
    '<path d="M250 40 Q220 -10 170 -20"/><path d="M350 40 Q380 -10 430 -20"/>' +
    '<circle cx="168" cy="-20" r="5"/><circle cx="432" cy="-20" r="5"/>' +
    '<path d="M20 190 Q300 10 580 190 Q300 370 20 190Z"/></g>' +
    '<g clip-path="url(#eye-clip)"><g id="eye-iris">' +
    '<circle cx="300" cy="190" r="125" fill="url(#hex)" stroke="currentColor" stroke-width="2" color="currentColor"/>' +
    '<circle cx="300" cy="190" r="70" fill="none" stroke="currentColor" stroke-width="2"/>' +
    '<ellipse cx="300" cy="190" rx="16" ry="82" fill="#000" stroke="currentColor" stroke-width="2"/>' +
    '<circle cx="268" cy="150" r="9" fill="currentColor"/></g></g></svg>';

  function buildRoot() {
    var root = mk('div', 'intro-root');
    root.id = 'intro-root';
    var labels = '';
    for (var i = 0; i < MAP_LABELS.length; i++) {
      labels += '<span class="map-label" style="left:' + Math.round(rnd(3, 90)) + '%;top:' + Math.round(rnd(12, 92)) + '%">' + MAP_LABELS[i] + '</span>';
    }
    root.innerHTML =
      '<div class="intro-map" id="intro-map">' + labels + '</div>' +
      EYE_SVG +
      '<div class="intro-swarm" id="intro-swarm"></div>' +
      '<div class="bug-arena-layer" id="battle-layer"></div>' +
      '<div class="intro-banner" id="intro-banner"></div>' +
      '<div class="intro-fact" id="intro-fact"></div>' +
      '<div class="intro-hud" id="intro-hud">' +
      '<span id="ih-bugs"></span>' +
      '<div class="ih-hp-wrap"><span>HP</span><div class="ih-hp-bar"><div class="ih-hp-fill" id="ih-hp-fill"></div></div><span id="ih-hp-text">100/100</span></div>' +
      '<button type="button" class="px-btn px-btn--sm" id="intro-skip">[SKIP]</button></div>';
    document.body.appendChild(root);
    return root;
  }

  function setBanner(root, text, cls) {
    var b = root.querySelector('#intro-banner');
    b.className = 'intro-banner' + (cls ? ' ' + cls : '');
    b.textContent = text || '';
  }

  /* ---------------- phase 1: first-visit breach animation ---------------- */
  function infest(root, count) {
    var W = global.innerWidth, H = global.innerHeight;
    var swarm = root.querySelector('#intro-swarm');
    var shell = document.querySelector('.os-shell');
    var cell = Math.max(58, Math.sqrt(W * H / 260));
    var frag = document.createDocumentFragment();
    for (var y = -4; y < H; y += cell * 0.5) {
      for (var x = -10; x < W; x += cell) {
        var px = x + rnd(0, 14), py = y + rnd(0, 8);
        var s = mk('span', 'swarm-bug s' + Math.floor(Math.random() * 4), SPRITES[Math.floor(Math.random() * 4)][0]);
        s.style.left = px + 'px';
        s.style.top = py + 'px';
        s.style.setProperty('--fx', ((px - W / 2) * 1.1) + 'px');
        s.style.setProperty('--fy', ((py - H / 2) * 1.1) + 'px');
        s.style.setProperty('--d', Math.round(rnd(0, 2300)) + 'ms');
        frag.appendChild(s);
      }
    }
    swarm.appendChild(frag);
    if (shell) shell.classList.add('is-infested');

    var t0 = Date.now(), counter = 0;
    var iv = setInterval(function () {
      var p = Math.min(1, (Date.now() - t0) / 2800);
      corruptPage(0.1 + p * 0.85);
      counter = Math.min(count, Math.round(p * count));
      setBanner(root, '!! SYSTEM BREACH !!  ' + counter + ' BUGS DETECTED', 'is-danger');
    }, 120);

    return wait(3100).then(function () {
      root.classList.add('is-dark');
      root.querySelector('#intro-eye').classList.add('is-on');
      return wait(700);
    }).then(function () {
      clearInterval(iv);
      if (SiteApp.shell) SiteApp.shell.restoreAllGlitched();
      if (shell) shell.classList.remove('is-infested');
      swarm.classList.add('is-out');
    });
  }

  /* ---------------- phase 2 + 3: 2-level charcoal arena & ISMAYIL rescue ---------------- */
  function runBattle(root, cfg, giveXp, facts, quickOpen) {
    return new Promise(function (resolve) {
      var layer = root.querySelector('#battle-layer');
      var bugsEl = root.querySelector('#ih-bugs');
      var hudEl = root.querySelector('#intro-hud');
      var hpFillEl = root.querySelector('#ih-hp-fill');
      var hpTextEl = root.querySelector('#ih-hp-text');
      var factEl = root.querySelector('#intro-fact');
      var eyeIris = root.querySelector('#eye-iris');
      var mapLabels = root.querySelectorAll('.map-label');

      var bugs = [], arrows = [], timers = [], linked = {};
      var uid = 0, tick = 0, lastClash = 0, lastBaby = 0, lastHi = 0, lastMerge = 0, babiesBorn = 0;
      var mouse = { x: global.innerWidth / 2, y: global.innerHeight / 2 };
      var killed, spawned, bossStarted, boss, finished;
      var level = 1, level2EndAt = 0, level2NextWave = 0, bugsFrozen = false, rescueTriggered = false;
      var hits, bigProg, megaProg, ultProg, bigStock, megaStock, ultStock, bigCd, megaCd, ultCd;
      var playerHp = cfg.PLAYER_HP, playerMaxHp = cfg.PLAYER_HP, invulnUntil = 0;
      var nextPackRush = 0;
      var policeCardEl = null, policeBotEl = null;

      var svgNS = 'http://www.w3.org/2000/svg';
      var linkLayer = document.createElementNS(svgNS, 'svg');
      linkLayer.setAttribute('class', 'bug-links');
      layer.appendChild(linkLayer);

      var ring = mk('div', 'cursor-ring');
      ring.style.display = 'block';
      ring.style.left = mouse.x + 'px';
      ring.style.top = mouse.y + 'px';
      layer.appendChild(ring);

      var cursorHp = mk('div', 'cursor-hp');
      cursorHp.style.display = 'block';
      cursorHp.style.left = mouse.x + 'px';
      cursorHp.style.top = mouse.y + 'px';
      cursorHp.innerHTML =
        '<div class="cursor-hp-track"><div class="cursor-hp-fill" id="cursor-hp-fill"></div></div>' +
        '<div class="cursor-hp-label" id="cursor-hp-label">100</div>';
      layer.appendChild(cursorHp);
      var cursorHpFill = cursorHp.querySelector('#cursor-hp-fill');
      var cursorHpLabel = cursorHp.querySelector('#cursor-hp-label');

      var skillbar = mk('div', 'bug-skillbar');
      skillbar.innerHTML =
        '<button type="button" class="bug-skill" id="skill-big"></button>' +
        '<button type="button" class="bug-skill bug-skill--mega" id="skill-mega"></button>' +
        '<button type="button" class="bug-skill bug-skill--ult" id="skill-ult"></button>';
      layer.appendChild(skillbar);
      var bigBtn = skillbar.querySelector('#skill-big');
      var megaBtn = skillbar.querySelector('#skill-mega');
      var ultBtn = skillbar.querySelector('#skill-ult');

      /* ---- helpers ---- */
      function center(b) { return { x: b.x + (b.el.offsetWidth || 44) / 2, y: b.y + (b.el.offsetHeight || 22) / 2 }; }
      function target() { return { x: mouse.x, y: mouse.y }; }
      function alive() { return bugs.filter(function (b) { return !b.dead; }); }
      function aliveNormal() { return bugs.filter(function (b) { return !b.dead && (b.kind === 'adult' || b.kind === 'baby'); }).length; }
      function drop(n) { if (n && n.parentNode) n.parentNode.removeChild(n); }

      function spark(x, y, text, cls) {
        var s = mk('div', 'bug-clash-spark' + (cls ? ' ' + cls : ''), text);
        s.style.left = Math.round(x) + 'px'; s.style.top = Math.round(y) + 'px';
        layer.appendChild(s);
        setTimeout(function () { drop(s); }, 520);
      }
      function floatText(x, y, text, isDanger) {
        var f = mk('div', 'bug-float', text);
        if (isDanger) f.style.color = 'var(--text-danger)';
        f.style.left = Math.round(x) + 'px'; f.style.top = Math.round(y) + 'px';
        layer.appendChild(f);
        setTimeout(function () { drop(f); }, 950);
      }
      function shake() {
        root.classList.remove('is-shaking'); void root.offsetWidth; root.classList.add('is-shaking');
        setTimeout(function () { root.classList.remove('is-shaking'); }, 450);
      }
      function shockwave(x, y, kind) {
        var cls = 'bug-shockwave';
        if (kind === 'mega') cls += ' bug-shockwave--mega';
        else if (kind === 'ult') cls += ' bug-shockwave--ult';
        var s = mk('div', cls);
        s.style.left = Math.round(x) + 'px'; s.style.top = Math.round(y) + 'px';
        layer.appendChild(s);
        setTimeout(function () { drop(s); }, 700);
      }
      function hpText(b) {
        if (b.kind === 'boss') {
          var on = Math.max(0, Math.round(20 * b.hp / b.maxHp));
          return 'BOSS ' + rep('#', on) + rep('-', 20 - on) + ' ' + b.hp + '/' + b.maxHp;
        }
        return 'HP ' + rep('#', b.hp) + rep('-', b.maxHp - b.hp);
      }
      function updatePlayerHpUi() {
        var pct = Math.max(0, Math.min(100, Math.round((playerHp / playerMaxHp) * 100)));
        if (hpFillEl) hpFillEl.style.width = pct + '%';
        if (hpTextEl) hpTextEl.textContent = playerHp + '/' + playerMaxHp;
        if (cursorHpFill) cursorHpFill.style.width = pct + '%';
        if (cursorHpLabel) cursorHpLabel.textContent = String(playerHp);
      }
      function setHud() {
        if (level === 2) {
          bugsEl.textContent = rescueTriggered
            ? 'LVL 2 | DEBUGGER ISMAYIL ON SCENE'
            : 'LVL 2 | FULL SWARM AMBUSH (' + alive().length + ' ATTACKING)';
          return;
        }
        var babies = bugs.filter(function (b) { return !b.dead && b.kind === 'baby'; }).length;
        var minis = bugs.filter(function (b) { return !b.dead && b.kind === 'minion'; }).length;
        bugsEl.textContent = bossStarted
          ? 'LVL 1 | BOSS PHASE' + (minis ? '  |  MINIONS ' + minis : '')
          : 'LVL 1 | BUGS ' + Math.max(0, cfg.BUG_COUNT - killed) + '/' + cfg.BUG_COUNT + (babies ? '  |  BABIES ' + babies : '');
      }
      function setSkillUi() {
        var now = Date.now();
        function lbl(key, name, prog, every, stock, cd) {
          var left = Math.max(0, cd - now);
          return '[' + key + '] ' + name + ' [' + rep('#', prog) + rep('-', every - prog) + ']' +
            (stock ? ' x' + stock + (left ? ' ' + (left / 1000).toFixed(1) + 's' : ' READY') : '');
        }
        bigBtn.textContent = lbl('Q', 'BIG', bigProg, cfg.BIG_EVERY, bigStock, bigCd);
        megaBtn.textContent = lbl('E', 'MEGA', megaProg, cfg.MEGA_EVERY, megaStock, megaCd);
        ultBtn.textContent = lbl('R', 'ULT', ultProg, cfg.ULT_EVERY, ultStock, ultCd);
        bigBtn.classList.toggle('is-ready', bigStock > 0 && now >= bigCd);
        megaBtn.classList.toggle('is-ready', megaStock > 0 && now >= megaCd);
        ultBtn.classList.toggle('is-ready', ultStock > 0 && now >= ultCd);
      }

      function hurtPlayer(dmg, label) {
        var now = Date.now();
        if (finished || rescueTriggered || dmg <= 0 || now < invulnUntil) return;
        invulnUntil = now + cfg.PLAYER_IFRAME_MS;

        // In Level 2, reaching critical HP triggers ISMAYIL's last-second rescue!
        if (level === 2 && playerHp - dmg <= 15) {
          playerHp = 6;
          updatePlayerHpUi();
          ring.classList.add('is-hit');
          floatText(mouse.x, mouse.y - 22, 'CRITICAL! 6 HP!', true);
          triggerIsmayilRescue();
          return;
        }

        playerHp = Math.max(0, playerHp - dmg);
        updatePlayerHpUi();
        ring.classList.add('is-hit');
        setTimeout(function () { ring.classList.remove('is-hit'); }, 180);
        floatText(mouse.x, mouse.y - 22, (label ? label + ' ' : '') + '-' + dmg + ' HP', true);
        if (playerHp <= 0) {
          finished = true;
          shake();
          setBanner(root, 'CURSOR OVERRUN — GAME OVER', 'is-danger');
          timers.push(setTimeout(function () { cleanup(); resolve('lose'); }, 1500));
        }
      }

      /* ---- map labels get corrupted inside a bug's circle ---- */
      function corruptMap(coords) {
        var sh = SiteApp.shell;
        for (var i = 0; i < mapLabels.length; i++) {
          var el = mapLabels[i], r = el.getBoundingClientRect(), near = false;
          for (var j = 0; j < coords.length; j++) {
            var nx = Math.max(r.left, Math.min(coords[j].x, r.right)), ny = Math.max(r.top, Math.min(coords[j].y, r.bottom));
            var dx = coords[j].x - nx, dy = coords[j].y - ny;
            if (dx * dx + dy * dy <= coords[j].r * coords[j].r) { near = true; break; }
          }
          if (el.dataset.orig === undefined) el.dataset.orig = el.textContent;
          if (near) { el.classList.add('bug-corrupted'); el.textContent = sh ? sh.glitchSnippet(el.dataset.orig) : el.dataset.orig; }
          else if (el.classList.contains('bug-corrupted')) { el.classList.remove('bug-corrupted'); el.textContent = el.dataset.orig; }
        }
      }

      /* ---- projectiles (-> arrows) ---- */
      function shootArrow(fromX, fromY, tx, ty, speedMul, angleOffset) {
        var cap = level === 2 ? cfg.LVL2_ARROW_CAP : cfg.ARROW_CAP;
        if (finished || rescueTriggered || arrows.length >= cap) return;
        var dx = tx - fromX, dy = ty - fromY;
        var baseAngle = Math.atan2(dy, dx) + (angleOffset || 0);
        var sp = cfg.ARROW_SPEED * (speedMul || 1);
        var vx = Math.cos(baseAngle) * sp, vy = Math.sin(baseAngle) * sp;
        var angle = baseAngle * 180 / Math.PI;
        var el = mk('div', 'bug-arrow', '->');
        el.style.left = Math.round(fromX) + 'px';
        el.style.top = Math.round(fromY) + 'px';
        el.style.transform = 'translate(-50%, -50%) rotate(' + angle.toFixed(1) + 'deg)';
        layer.appendChild(el);
        arrows.push({ x: fromX, y: fromY, vx: vx, vy: vy, angle: angle, el: el, born: Date.now() });
      }

      function clearArrows() {
        arrows.forEach(function (a) { drop(a.el); });
        arrows = [];
      }

      /* ---- bugs ---- */
      function makeBug(kind, x, y, idx, role, mother) {
        var isBoss = kind === 'boss', isMini = kind === 'minion', isBaby = kind === 'baby';
        var r = isBoss ? cfg.BOSS_RADIUS : (isBaby ? cfg.BABY_RADIUS : (isMini ? 0 : cfg.BUG_RADIUS));
        var el = mk('button', 'roaming-bug roaming-bug--' + (idx % 4) + ((isMini || isBaby) ? ' roaming-bug--baby' : '') + (isBoss ? ' roaming-bug--boss' : ''));
        el.type = 'button';
        el.tabIndex = -1;
        el.textContent = isBoss ? BOSS[0] : ((isMini || isBaby) ? MINI[0] : SPRITES[idx % 4][0]);
        layer.appendChild(el);
        var now = Date.now();
        var b = {
          id: ++uid, kind: kind, role: role || 'drifter', idx: idx, x: x, y: y, r: r, mother: mother || null,
          vx: rnd(-3, 3), vy: rnd(-3, 3),
          hp: isBoss ? cfg.BOSS_HP : ((isMini || isBaby) ? cfg.BABY_HP : cfg.BUG_HP), maxHp: 0,
          dead: false, lastBite: 0, lastSlash: 0, fling: 0, hurtUntil: 0,
          orbit: rnd(0, 6.28), orbitSpeed: (Math.random() > 0.5 ? 1 : -1) * rnd(0.1, 0.15), orphan: false, nextCry: 0,
          nextShot: now + rnd(1800, 4200),
          rushPhase: null, rushAt: 0, rushUntil: 0, rallyX: x, rallyY: y, swordEl: null,
          mergeTier: 1, weight: 1,
          combo: null, dizzy: 0, nextCombo: 0, nextMinion: 0, barrier: null,
          el: el, hpEl: null, ringEl: null, c: { x: x, y: y }
        };
        b.maxHp = b.hp;
        if (!isMini) { b.hpEl = mk('div', 'bug-hp', hpText(b)); layer.appendChild(b.hpEl); }
        if (r) {
          b.ringEl = mk('div', 'bug-radius');
          b.ringEl.style.width = b.ringEl.style.height = (r * 2) + 'px';
          layer.appendChild(b.ringEl);
        }
        bugs.push(b);
        return b;
      }

      function spawnAdult(i, forceHunter, isElite) {
        var W = global.innerWidth, H = global.innerHeight, side = i % 4, x, y;
        if (side === 0) { x = 10; y = rnd(60, H - 60); }
        else if (side === 1) { x = W - 90; y = rnd(60, H - 60); }
        else if (side === 2) { x = rnd(20, W - 100); y = 56; }
        else { x = rnd(20, W - 100); y = H - 50; }
        var role = forceHunter ? 'hunter' : (i % 3 === 0 ? 'dodger' : (i % 3 === 1 ? 'hunter' : 'drifter'));
        var b = makeBug('adult', x, y, i, role);
        b.vx = (W / 2 - x) / 90 + rnd(-1, 1);
        b.vy = (H / 2 - y) / 90 + rnd(-1, 1);
        if (role === 'hunter') b.ringEl.classList.add('is-rage');
        if (level === 2) {
          b.elite = !!isElite;
          b.hp = b.maxHp = isElite ? cfg.LVL2_ELITE_HP : cfg.LVL2_BOT_HP;
          b.el.classList.add('is-rage');
          if (isElite) {
            b.mergeTier = 3;
            b.r = Math.round(cfg.BUG_RADIUS * 1.45);
            b.el.classList.add('roaming-bug--merged-3');
            if (b.ringEl) b.ringEl.style.width = b.ringEl.style.height = (b.r * 2) + 'px';
          }
          if (b.hpEl) b.hpEl.textContent = hpText(b);
        }
        if (forceHunter) b.nextShot = Date.now() + rnd(550, 1500);
        spark(x + 20, y, isElite ? 'ELITE!' : (forceHunter ? 'AMBUSH!' : 'spawn'), forceHunter ? 'bug-clash-spark--bite' : 'bug-clash-spark--hi');
        return b;
      }

      function damage(b, n, label) {
        if (b.dead || rescueTriggered) return;
        b.hp = Math.max(0, b.hp - n);
        if (b.hpEl) b.hpEl.textContent = hpText(b);
        if (b.hp > 0) {
          var c = center(b);
          spark(c.x, c.y - 26, label || ('HIT -' + n));
          b.el.classList.add('is-hit');
          setTimeout(function () { b.el.classList.remove('is-hit'); }, 140);
          if (b.kind === 'adult') {
            b.vx = rnd(-1, 1) * 12; b.vy = rnd(-1, 1) * 12;
            b.hurtUntil = Date.now() + 4000;
            if (b.role === 'drifter') { b.role = 'hunter'; if (b.ringEl) b.ringEl.classList.add('is-rage'); }
          }
          return;
        }
        kill(b);
      }

      function orphanBabiesOf(mother) {
        bugs.forEach(function (k) {
          if (k.kind === 'baby' && !k.dead && k.mother === mother) {
            k.orphan = true; k.nextCry = Date.now(); k.el.classList.add('roaming-bug--cry');
          }
        });
      }

      function kill(b) {
        var c = center(b);
        b.dead = true;
        b.el.classList.add('is-dead');
        b.el.textContent = b.kind === 'boss' ? '[BOSS DOWN]' : '[DEAD]';
        [b.hpEl, b.ringEl, b.barrier, b.swordEl].forEach(drop);
        b.swordEl = null;
        setTimeout(function () {
          drop(b.el);
          var at = bugs.indexOf(b); if (at !== -1) bugs.splice(at, 1);
          setHud();
        }, 450);

        if (b.kind === 'adult' || b.kind === 'baby') {
          var xp = b.kind === 'baby' ? cfg.XP_PER_BABY : cfg.XP_PER_BUG;
          if (b.kind === 'adult') {
            killed += (b.weight || 1);
            orphanBabiesOf(b);
            if (facts.length) factEl.textContent = facts[Math.floor(Math.random() * facts.length)].fact;
          }
          floatText(c.x, c.y - 10, giveXp ? '+' + xp + ' XP' : 'BUG SQUASHED');
          if (giveXp && SiteApp.state) SiteApp.state.recordBugSquash(xp);
          shake();
          setHud();
          if (level === 1 && !bossStarted && spawned >= cfg.BUG_COUNT && aliveNormal() === 0) startBoss();
        } else if (b.kind === 'minion') {
          floatText(c.x, c.y - 10, 'squashed');
          setHud();
        } else {
          bossDown(c);
        }
      }

      /* ---- Level 1 boss -> Level 2 full ambush ---- */
      function startBoss() {
        bossStarted = true;
        setHud();
        setBanner(root, '!! ALL BUGS ELIMINATED... BOSS INCOMING !!', 'is-danger');
        timers.push(setTimeout(function () {
          if (finished) return;
          setBanner(root, '', '');
          boss = makeBug('boss', Math.max(60, global.innerWidth / 2 - 60), 70, 0, 'boss');
          boss.vx = -3; boss.vy = 1.5;
          boss.nextCombo = Date.now() + cfg.BOSS_COMBO_FIRST_MS;
          boss.nextMinion = Date.now() + 3500;
          boss.nextShot = Date.now() + 1800;
          boss.el.classList.add('is-rage');
          boss.ringEl.classList.add('is-rage');
          shake();
          floatText(global.innerWidth / 2, global.innerHeight / 2, 'BOSS!');
          factEl.textContent = 'Boss: direct hit -' + cfg.BOSS_DIRECT_DMG + ' HP. Q/E/R crush waves. E & R pierce the boss shield!';
          setHud();
        }, 2200));
      }

      function bossDown(c) {
        clearArrows();
        bugs.forEach(function (m) {
          if (!m.dead && m.kind === 'minion') { m.dead = true; [m.el, m.swordEl].forEach(drop); }
        });
        floatText(c.x, c.y - 30, 'LEVEL 1 BOSS DOWN!');
        shake();
        startLevel2();
      }

      /* ---- Level 2: all bots swarm & try to finish the player -> ISMAYIL saves us ---- */
      function startLevel2() {
        level = 2;
        setHud();
        setBanner(root, 'LEVEL 1 CLEAR! ... WARNING: LEVEL 2 OVERLOAD!', 'is-danger');
        factEl.textContent = 'All remaining bots are converging on your cursor! Survive!';

        // Give enough HP for a tense swarm ambush before ISMAYIL arrives
        playerHp = Math.max(playerHp, 80);
        updatePlayerHpUi();

        timers.push(setTimeout(function () {
          if (finished) return;
          setBanner(root, 'LEVEL 2: MEGA SWARM OVERLOAD!!', 'is-danger');
          shake();
          level2EndAt = Date.now() + cfg.LVL2_DURATION_MS;
          level2NextWave = Date.now() + 1100;

          for (var i = 0; i < cfg.LVL2_INITIAL_COUNT; i++) {
            (function (n) {
              timers.push(setTimeout(function () {
                if (finished || rescueTriggered) return;
                spawnAdult(n, true, n % 4 === 0);
                setHud();
              }, n * 35));
            })(i);
          }

          timers.push(setTimeout(function () {
            if (!finished && !rescueTriggered) setBanner(root, '', '');
          }, 2100));
          [1200, 2700, 4300, 6000].forEach(function (delay) {
            timers.push(setTimeout(function () {
              if (!finished && !rescueTriggered) triggerPackRush(Date.now());
            }, delay));
          });
        }, 1800));
      }

      function triggerIsmayilRescue() {
        if (rescueTriggered || finished) return;
        rescueTriggered = true;
        bugsFrozen = true;
        clearArrows();
        setHud();
        shake();
        setBanner(root, '!! CRITICAL HP !! INCOMING SIGNAL...', 'is-danger');
        factEl.textContent = 'Hold on! Debugger Unit ISMAYIL is breaching the swarm!';

        // Step 1: ISMAYIL Police Bot (Debugger) enters the arena
        timers.push(setTimeout(function () {
          if (finished) return;
          var W = global.innerWidth, H = global.innerHeight;
          var cx = W / 2, cy = Math.max(130, H * 0.32);

          policeBotEl = mk('div', 'ismayil-police-bot');
          policeBotEl.innerHTML =
            '<div class="ismayil-siren" aria-hidden="true">' +
              '<span class="siren-red">[*]</span> DEBUGGER PD <span class="siren-blue">[*]</span>' +
            '</div>' +
            '<div class="ismayil-sprite">&lt;(^_-)&gt;</div>' +
            '<div class="ismayil-name">ISMAYIL // DEBUGGER BOT</div>';
          policeBotEl.style.left = Math.round(cx) + 'px';
          policeBotEl.style.top = Math.round(cy) + 'px';
          layer.appendChild(policeBotEl);

          setBanner(root, 'FREEZE! DEBUGGER ISMAYIL HERE!', '');
          floatText(cx, cy - 48, 'BREAKPOINT SET!');
          shockwave(cx, cy, 'ult');
          setTimeout(function () { shockwave(cx, cy, 'mega'); }, 140);
          shake();

          // Debugger ISMAYIL cleans every attacking bot on screen!
          alive().forEach(function (b) {
            var bc = center(b);
            b.dead = true;
            b.el.classList.add('is-dead');
            b.el.textContent = '[PATCHED]';
            [b.hpEl, b.ringEl, b.barrier, b.swordEl].forEach(drop);
            b.swordEl = null;
            spark(bc.x, bc.y - 16, 'DEBUGGED!', 'bug-clash-spark--hi');
            setTimeout(function () { drop(b.el); }, 420);
          });
          bugs = [];
          linkLayer.innerHTML = '';

          // Heal player back to 100 HP
          playerHp = playerMaxHp;
          updatePlayerHpUi();
          ring.classList.remove('is-hit');
          floatText(mouse.x, mouse.y - 26, 'ISMAYIL HEALED +100 HP!');
          setHud();
        }, 950));

        // Step 2: Show Police Debugger ISMAYIL card with "Thank ISMAYIL" button to exit 23.exe
        timers.push(setTimeout(function () {
          if (finished) return;
          setBanner(root, '', '');
          showIsmayilThankCard();
        }, 2400));
      }

      function showIsmayilThankCard() {
        if (policeCardEl) return;
        policeCardEl = mk('div', 'ismayil-thank-card');
        policeCardEl.setAttribute('role', 'dialog');
        policeCardEl.setAttribute('aria-label', 'Debugger Bot ISMAYIL');
        policeCardEl.innerHTML =
          '<div class="ismayil-card-bar">' +
            '<span class="siren-red">●</span><span class="siren-blue">●</span> ' +
            '<span>POLICE DEBUGGER UNIT // ISMAYIL</span>' +
          '</div>' +
          '<p class="ismayil-card-msg" id="ismayil-card-msg">' +
            '"That was close! I quarantined every attacking bot and patched your cursor HP. Need a ride out of 23.exe?"' +
          '</p>' +
          '<div class="btn-row">' +
            '<button type="button" id="ismayil-thank-btn" class="px-btn px-btn--accent">[THANK ISMAYIL &amp; EXIT]</button>' +
          '</div>';
        layer.appendChild(policeCardEl);

        var thankBtn = policeCardEl.querySelector('#ismayil-thank-btn');
        var msgEl = policeCardEl.querySelector('#ismayil-card-msg');
        if (thankBtn) thankBtn.focus();

        function finishWithThanks() {
          if (finished) return;
          finished = true;
          if (thankBtn) thankBtn.disabled = true;
          if (msgEl) {
            msgEl.textContent = '"You\'re welcome, Developer! Stay bug-free! o7"';
          }
          if (policeBotEl) {
            var sp = policeBotEl.querySelector('.ismayil-sprite');
            if (sp) sp.textContent = '<(^o^)ゞ';
          }
          setBanner(root, 'SAVED BY DEBUGGER ISMAYIL!', '');
          timers.push(setTimeout(function () {
            cleanup();
            resolve('win');
          }, 1350));
        }

        if (thankBtn) thankBtn.addEventListener('click', finishWithThanks);
      }

      function inBarrier(b, x, y) {
        if (b.kind !== 'boss' || !b.combo || b.dead) return false;
        var c = center(b), dx = x - c.x, dy = y - c.y;
        return dx * dx + dy * dy <= cfg.BOSS_BARRIER_R * cfg.BOSS_BARRIER_R;
      }
      function spawnMinions(b, n) {
        var minis = bugs.filter(function (m) { return !m.dead && m.kind === 'minion'; }).length;
        var c = center(b);
        for (var k = 0; k < n && minis + k < cfg.MINION_CAP; k++) {
          makeBug('minion', c.x - 10 + rnd(-30, 30), c.y + rnd(10, 40), k + 1, 'hunter');
        }
        spark(c.x, c.y - 44, 'SPAWN!', 'bug-clash-spark--hi');
        setHud();
      }
      function startCombo(b, now) {
        var c = center(b);
        var bar = mk('div', 'bug-boss-barrier');
        bar.style.width = bar.style.height = (cfg.BOSS_BARRIER_R * 2) + 'px';
        layer.appendChild(bar);
        b.barrier = bar;
        b.combo = { start: now, step: 0, scale: b.hp <= b.maxHp / 2 ? 0.75 : 1 };
        b.el.classList.add('is-combo');
        floatText(c.x, c.y - 60, 'BOSS COMBO!');
      }
      function endCombo(b, now) {
        b.combo = null;
        b.el.classList.remove('is-combo');
        drop(b.barrier); b.barrier = null;
        b.dizzy = now + 1500;
        b.nextCombo = now + (b.hp <= b.maxHp / 2 ? cfg.BOSS_COMBO_GAP_RAGE_MS : cfg.BOSS_COMBO_GAP_MS) + rnd(0, 2000);
      }
      function comboStep(b, st, idx) {
        var c = center(b), t = target();
        spark(c.x, c.y - 34, 'HIT ' + (idx + 1) + '!', 'bug-clash-spark--bite');
        shockwave(c.x, c.y, st.finisher ? 'mega' : 'big');
        shootArrow(c.x, c.y, t.x, t.y, 1.15);
        if (st.finisher) { shake(); floatText(c.x, c.y - 50, 'FINISHER!'); spawnMinions(b, cfg.MINION_BATCH + 1); }
      }
      function bossTick(b, now) {
        var rage = b.hp <= b.maxHp / 2;
        b.el.classList.toggle('is-dizzy', !b.combo && b.dizzy > now);
        if (b.combo) {
          var cb = b.combo, t = now - cb.start;
          while (cb.step < COMBO_STEPS.length && t >= COMBO_STEPS[cb.step].at * cb.scale) { comboStep(b, COMBO_STEPS[cb.step], cb.step); cb.step++; }
          if (t >= cfg.BOSS_COMBO_MS * cb.scale) endCombo(b, now);
          return;
        }
        if (now >= b.nextCombo && b.fling <= now) { startCombo(b, now); return; }
        if (b.dizzy <= now && now >= b.nextShot) {
          b.nextShot = now + (rage ? 1500 : 2200);
          var c = center(b), pt = target();
          shootArrow(c.x, c.y, pt.x, pt.y, 1.1);
        }
        if (b.dizzy <= now && now >= b.nextMinion) {
          b.nextMinion = now + (rage ? cfg.MINION_EVERY_MS * 0.75 : cfg.MINION_EVERY_MS);
          spawnMinions(b, cfg.MINION_BATCH);
        }
      }
      function bossFrames(b, now) {
        if (b.combo) return (now - b.combo.start < COMBO_STEPS[0].at * b.combo.scale) ? BOSS_WIND : BOSS_FIRE;
        if (b.dizzy > now) return BOSS_DIZZY;
        return b.hp <= b.maxHp / 2 ? BOSS_RAGE : BOSS;
      }

      /* ---- pack rush + sword (.| and ./) ---- */
      function triggerPackRush(now) {
        if (rescueTriggered || finished) return;
        var candidates = alive().filter(function (b) {
          return b.kind === 'adult' && b.fling <= now && b.rushUntil <= now;
        });
        if (candidates.length < 2) return;
        var count = Math.min(candidates.length, level === 2 ? 12 : Math.floor(rnd(2, 5)));
        var pack = candidates.slice(0, count);
        var cx = 0, cy = 0;
        pack.forEach(function (b) { var c = center(b); cx += c.x; cy += c.y; });
        cx /= pack.length; cy /= pack.length;

        pack.forEach(function (b) {
          b.rushPhase = 'gather';
          b.rushAt = now + (level === 2 ? 550 : 850);
          b.rushUntil = now + 2450;
          b.rallyX = cx;
          b.rallyY = cy;
          b.el.classList.add('is-rushing');
          if (!b.swordEl) {
            b.swordEl = mk('div', 'bug-sword', '.|');
            layer.appendChild(b.swordEl);
          }
        });
        spark(cx, cy - 28, 'PACK RUSH!', 'bug-clash-spark--bite');
      }

      /* ---- clicking and buffed strikes (Q, E, R/Ult) ---- */
      function distToRect(r, x, y) {
        var dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom);
        return Math.sqrt(dx * dx + dy * dy);
      }
      function charge(amount) {
        var n = amount || 1;
        for (var i = 0; i < n; i++) {
          hits++;
          if (++bigProg >= cfg.BIG_EVERY) { bigProg = 0; if (bigStock < cfg.MAX_STOCK) bigStock++; }
          if (++megaProg >= cfg.MEGA_EVERY) { megaProg = 0; if (megaStock < cfg.MAX_STOCK) megaStock++; }
          if (++ultProg >= cfg.ULT_EVERY) { ultProg = 0; if (ultStock < cfg.MAX_STOCK) ultStock++; }
        }
        setSkillUi();
      }
      function registerClick(x, y) {
        if (finished || rescueTriggered) return;
        var best = null, bestD = 1e9, blocked = false;
        alive().forEach(function (b) {
          if (inBarrier(b, x, y)) { blocked = true; return; }
          var d = distToRect(b.el.getBoundingClientRect(), x, y);
          if (d <= cfg.CLICK_PAD && d < bestD) { best = b; bestD = d; }
        });
        if (best) {
          var c = center(best);
          spark(c.x, c.y - 40, 'DIRECT!', 'bug-clash-spark--hi');
          damage(best, best.kind === 'boss' ? cfg.BOSS_DIRECT_DMG : 1);
          charge(1);
        } else if (blocked) {
          spark(x, y - 16, 'BLOCKED!', 'bug-clash-spark--bite');
        }
      }
      function useBig() {
        var now = Date.now();
        if (finished || rescueTriggered || bigStock < 1 || now < bigCd) return;
        bigStock--; bigCd = now + cfg.BIG_CD_MS;
        var o = target(), hitCount = 0;
        shockwave(o.x, o.y, 'big'); shake();
        alive().forEach(function (b) {
          var c = center(b), dx = c.x - o.x, dy = c.y - o.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
          var p = b.kind === 'boss' ? 10 : 28;
          b.vx = dx / d * p; b.vy = dy / d * p; b.fling = now + 700;
          if (d <= cfg.BIG_RADIUS) {
            hitCount++;
            var dmg = b.kind === 'boss' ? cfg.BIG_BOSS_DAMAGE : cfg.BIG_DAMAGE;
            damage(b, dmg, 'BIG -' + dmg);
          }
        });
        floatText(o.x, o.y - 20, 'BIG STRIKE!' + (hitCount ? ' (' + hitCount + ' HIT)' : ''));
        setSkillUi();
      }
      function useMega() {
        var now = Date.now();
        if (finished || rescueTriggered || megaStock < 1 || now < megaCd) return;
        megaStock--; megaCd = now + cfg.MEGA_CD_MS;
        var o = target();
        shockwave(o.x, o.y, 'mega'); shake();
        alive().forEach(function (b) {
          var c = center(b), dx = c.x - o.x, dy = c.y - o.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d <= cfg.MEGA_RADIUS || b.kind === 'boss') {
            b.vx = dx / d * (b.kind === 'boss' ? 8 : 20);
            b.vy = dy / d * (b.kind === 'boss' ? 8 : 20);
            b.fling = now + 450;
            var dmg = b.kind === 'boss' ? cfg.MEGA_BOSS_DAMAGE : cfg.MEGA_DAMAGE;
            damage(b, dmg, 'MEGA -' + dmg);
          }
        });
        floatText(o.x, o.y - 20, 'MEGA STRIKE! -' + cfg.MEGA_DAMAGE + ' HP');
        setSkillUi();
      }
      function useUlt() {
        var now = Date.now();
        if (finished || rescueTriggered || ultStock < 1 || now < ultCd) return;
        ultStock--; ultCd = now + cfg.ULT_CD_MS;
        var o = target();
        shockwave(o.x, o.y, 'ult');
        setTimeout(function () { if (!finished) shockwave(o.x, o.y, 'mega'); }, 120);
        shake();
        clearArrows();
        playerHp = Math.min(playerMaxHp, playerHp + cfg.ULT_HEAL);
        updatePlayerHpUi();
        floatText(o.x, o.y - 24, 'ULTIMATE PURGE! +' + cfg.ULT_HEAL + ' HP');
        alive().forEach(function (b) {
          var dmg = b.kind === 'boss' ? cfg.ULT_BOSS_DAMAGE : cfg.ULT_DAMAGE;
          damage(b, dmg, 'ULT -' + dmg);
        });
        setSkillUi();
      }

      /* ---- main loop ---- */
      function loop() {
        if (finished || bugsFrozen) return;
        tick++;
        var now = Date.now(), W = global.innerWidth, H = global.innerHeight, t = target();

        // Level 2 escalation & guaranteed dramatic rescue
        if (level === 2 && !rescueTriggered && level2EndAt > 0) {
          if (now >= level2NextWave && alive().length < cfg.LVL2_SWARM_CAP) {
            level2NextWave = now + 900;
            for (var wv = 0; wv < cfg.LVL2_WAVE_BATCH; wv++) {
              spawnAdult(wv + tick, true, wv % 3 === 0);
            }
            setHud();
          }
          if (now >= level2EndAt) {
            playerHp = 6;
            updatePlayerHpUi();
            floatText(t.x, t.y - 22, 'NO ESCAPE! 6 HP!', true);
            triggerIsmayilRescue();
            return;
          }
        }

        if (level === 1 && !bossStarted && now >= nextPackRush) {
          nextPackRush = now + rnd(7000, 10000);
          triggerPackRush(now);
        }

        // update arrows (->)
        for (var ai = arrows.length - 1; ai >= 0; ai--) {
          var a = arrows[ai];
          a.x += a.vx; a.y += a.vy;
          var adx = a.x - t.x, ady = a.y - t.y;
          if (adx * adx + ady * ady <= 18 * 18) {
            drop(a.el);
            arrows.splice(ai, 1);
            hurtPlayer(level === 2 ? cfg.LVL2_ARROW_DMG : cfg.ARROW_DMG, 'ARROW!');
            continue;
          }
          if (a.x < -30 || a.x > W + 30 || a.y < -30 || a.y > H + 30 || now - a.born > 5000) {
            drop(a.el);
            arrows.splice(ai, 1);
            continue;
          }
          a.el.style.left = Math.round(a.x) + 'px';
          a.el.style.top = Math.round(a.y) + 'px';
        }

        var list = alive();
        var adults = list.filter(function (x) { return x.kind === 'adult'; });
        var coords = [];

        for (var i = 0; i < list.length; i++) {
          var b = list[i];
          var w = b.el.offsetWidth || 44, h = b.el.offsetHeight || 22;
          var bc = { x: b.x + w / 2, y: b.y + h / 2 };
          var dx = t.x - bc.x, dy = t.y - bc.y, dist = Math.sqrt(dx * dx + dy * dy) || 1;
          var maxSp = 3, flung = b.fling > now, rushing = b.rushUntil > now;
          var calm = b.kind === 'adult' && b.role !== 'hunter' && !rushing;

          if (b.kind === 'boss') {
            bossTick(b, now);
            maxSp = b.combo ? 0.8 : (b.dizzy > now ? 1.5 : 3);
            if (!b.combo) {
              var wantX = t.x - w / 2, wantY = Math.max(70, Math.min(H * 0.35, t.y - 220));
              b.vx += (wantX - b.x) * 0.002; b.vy += (wantY - b.y) * 0.004;
            }
          } else if (flung) {
            maxSp = 40; b.vx *= 0.93; b.vy *= 0.93;
          } else if (rushing) {
            if (now < b.rushAt) {
              var rdx = b.rallyX - bc.x, rdy = b.rallyY - bc.y, rd = Math.sqrt(rdx * rdx + rdy * rdy) || 1;
              b.vx += rdx / rd * 0.9 + rnd(-0.3, 0.3);
              b.vy += rdy / rd * 0.9 + rnd(-0.3, 0.3);
              maxSp = 4.8;
            } else {
              b.rushPhase = 'charge';
              b.vx += dx / dist * 1.45;
              b.vy += dy / dist * 1.45;
              maxSp = level === 2 ? 11.0 : 8.6;
              if (dist < 28 && now - b.lastSlash > 650) {
                b.lastSlash = now;
                hurtPlayer(level === 2 ? cfg.LVL2_SWORD_DMG : cfg.SWORD_DMG, 'SLASH!');
                b.vx = -dx / dist * 12; b.vy = -dy / dist * 12;
              }
            }
          } else if (b.kind === 'baby') {
            maxSp = 3;
            if (b.orphan) { b.vx += rnd(-1.4, 1.4); b.vy += rnd(-1.4, 1.4); maxSp = 4; }
          } else if (b.role === 'hunter' || b.kind === 'minion') {
            var chaseAccel = level === 2 ? (b.elite ? 1.65 : 1.4) : 0.7;
            b.vx += dx / dist * chaseAccel; b.vy += dy / dist * chaseAccel;
            maxSp = level === 2 ? (b.elite ? 8.2 : 7.4) : (b.kind === 'minion' ? 4.8 : 4.4);
            if (dist < (b.elite ? 32 : 26) && now - b.lastBite > 650) {
              b.lastBite = now;
              hurtPlayer(level === 2 ? (b.elite ? cfg.LVL2_ELITE_BITE_DMG : cfg.LVL2_BITE_DMG) : cfg.BITE_DMG, b.elite ? 'CRUSH!' : 'BITE!');
              b.vx = -dx / dist * 12; b.vy = -dy / dist * 12;
            }
          } else if (b.role === 'dodger' && dist < 140) {
            b.vx += -dx / dist * 1.3; b.vy += -dy / dist * 1.3;
            maxSp = 4.4;
          } else if (calm && adults.length > 1) {
            var mate = adults[(adults.indexOf(b) + 1) % adults.length];
            var mdx = mate.x - b.x, mdy = mate.y - b.y, md = Math.sqrt(mdx * mdx + mdy * mdy) || 1;
            if (md > cfg.MATE_PULL_DIST && mate.role !== 'hunter') { b.vx += mdx / md * cfg.MATE_PULL; b.vy += mdy / md * cfg.MATE_PULL; }
            else { b.vx += rnd(-0.5, 0.5); b.vy += rnd(-0.5, 0.5); }
          } else {
            b.vx += rnd(-0.6, 0.6); b.vy += rnd(-0.6, 0.6);
          }

          if (b.kind === 'adult' && !flung && now >= b.nextShot && dist > 75) {
            b.nextShot = now + (level === 2 ? rnd(850, 1750) : rnd(2400, 4600));
            if (level === 2 && b.elite) {
              shootArrow(bc.x, bc.y, t.x, t.y, 1.35, -0.22);
              shootArrow(bc.x, bc.y, t.x, t.y, 1.35, 0);
              shootArrow(bc.x, bc.y, t.x, t.y, 1.35, 0.22);
            } else {
              shootArrow(bc.x, bc.y, t.x, t.y, level === 2 ? 1.3 : 1);
            }
          }

          var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy) || 1;
          if (sp > maxSp) { b.vx = b.vx / sp * maxSp; b.vy = b.vy / sp * maxSp; }
          b.x += b.vx; b.y += b.vy;
          if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx); }
          if (b.x > W - w - 8) { b.x = W - w - 8; b.vx = -Math.abs(b.vx); }
          if (b.y < 50) { b.y = 50; b.vy = Math.abs(b.vy); }
          if (b.y > H - h - 8) { b.y = H - h - 8; b.vy = -Math.abs(b.vy); }

          if (b.kind === 'baby' && b.mother && !b.mother.dead && !flung) {
            var m = b.mother;
            b.orbit += b.orbitSpeed;
            var gx = m.x + (m.el.offsetWidth || 44) / 2 - w / 2 + Math.cos(b.orbit) * cfg.BABY_ORBIT;
            var gy = m.y + (m.el.offsetHeight || 22) / 2 - h / 2 + Math.sin(b.orbit) * cfg.BABY_ORBIT * 0.6;
            var fx = gx - b.x, fy = gy - b.y, fd = Math.sqrt(fx * fx + fy * fy) || 1;
            var fstep = Math.min(fd, Math.max(fd * 0.3, 1.5), 18);
            b.x = Math.max(8, Math.min(W - w - 8, b.x + fx / fd * fstep));
            b.y = Math.max(50, Math.min(H - h - 8, b.y + fy / fd * fstep));
          }

          if (tick % 3 === 0) {
            var frames = b.kind === 'boss' ? bossFrames(b, now)
              : b.orphan ? CRY
              : (b.kind === 'minion' || b.kind === 'baby') ? MINI
              : ((b.role === 'hunter' || rushing) ? RAGE : SPRITES[b.idx % 4]);
            b.el.textContent = frames[(tick / 3) % frames.length | 0];
          }
          b.el.style.left = Math.round(b.x) + 'px';
          b.el.style.top = Math.round(b.y) + 'px';
          if (b.hpEl) { b.hpEl.style.left = Math.round(b.x) + 'px'; b.hpEl.style.top = Math.round(b.y - 14) + 'px'; }
          var c2 = center(b);
          b.c = c2;
          if (b.barrier) { b.barrier.style.left = Math.round(c2.x) + 'px'; b.barrier.style.top = Math.round(c2.y) + 'px'; }
          if (b.ringEl) { b.ringEl.style.left = Math.round(c2.x - b.r) + 'px'; b.ringEl.style.top = Math.round(c2.y - b.r) + 'px'; coords.push({ x: c2.x, y: c2.y, r: b.r }); }

          if (rushing && b.swordEl) {
            b.swordEl.textContent = (tick % 4 < 2) ? '.|' : './';
            var sx = t.x >= c2.x ? (b.x + w + 4) : (b.x - 20);
            b.swordEl.style.left = Math.round(sx) + 'px';
            b.swordEl.style.top = Math.round(c2.y - 8) + 'px';
          } else if (!rushing && b.swordEl) {
            drop(b.swordEl);
            b.swordEl = null;
            b.rushPhase = null;
            b.el.classList.remove('is-rushing');
          }

          if (b.orphan && now >= b.nextCry) {
            b.nextCry = now + 1100 + Math.random() * 800;
            spark(b.x + 8, b.y - 24, CRY_WORDS[Math.floor(Math.random() * CRY_WORDS.length)], 'bug-clash-spark--cry');
          }
        }

        // edges, greetings, clashes, merges, babies
        var svg = '', nextLinked = {};
        for (var p = 0; p < list.length; p++) {
          var A = list[p];
          if (A.dead) continue;
          for (var q = p + 1; q < list.length; q++) {
            var B = list[q];
            if (B.dead) continue;
            var ddx = B.c.x - A.c.x, ddy = B.c.y - A.c.y, d = Math.sqrt(ddx * ddx + ddy * ddy);
            if (d >= cfg.LINK_DIST) continue;
            var key = A.id + '-' + B.id;
            nextLinked[key] = true;
            var op = (0.15 + (1 - d / cfg.LINK_DIST) * 0.75).toFixed(2);
            svg += '<line x1="' + A.c.x.toFixed(0) + '" y1="' + A.c.y.toFixed(0) + '" x2="' + B.c.x.toFixed(0) + '" y2="' + B.c.y.toFixed(0) + '" stroke-opacity="' + op + '"/>';
            var mx = (A.c.x + B.c.x) / 2, my = (A.c.y + B.c.y) / 2;
            if (!linked[key] && now - lastHi > 1500 && Math.random() < 0.4) {
              lastHi = now;
              spark(mx, my - 10, HELLO[Math.floor(Math.random() * HELLO.length)], 'bug-clash-spark--hi');
            }

            var bothAdult = A.kind === 'adult' && B.kind === 'adult';
            if (level === 1 && bothAdult && d < 34 && A.mergeTier < 3 && B.mergeTier < 3 &&
                now - lastMerge > cfg.MERGE_COOLDOWN && Math.random() < cfg.MERGE_CHANCE) {
              lastMerge = now;
              A.mergeTier = Math.min(3, A.mergeTier + B.mergeTier);
              A.weight += B.weight;
              A.hp = Math.min(12, A.hp + B.hp);
              A.maxHp = Math.min(12, A.maxHp + B.maxHp);
              A.r = Math.round(cfg.BUG_RADIUS * (1 + (A.mergeTier - 1) * 0.3));
              A.el.classList.remove('roaming-bug--merged-2', 'roaming-bug--merged-3');
              A.el.classList.add('roaming-bug--merged-' + A.mergeTier);
              if (A.ringEl) A.ringEl.style.width = A.ringEl.style.height = (A.r * 2) + 'px';
              if (A.hpEl) A.hpEl.textContent = hpText(A);

              B.dead = true;
              [B.el, B.hpEl, B.ringEl, B.barrier, B.swordEl].forEach(drop);
              B.swordEl = null;
              spark(mx, my - 18, 'MERGED x' + A.mergeTier + '!', 'bug-clash-spark--hi');
              continue;
            }

            var bothCalm = bothAdult && A.role !== 'hunter' && B.role !== 'hunter';
            if (bothCalm && d < 42 && now - lastClash > 950) {
              lastClash = now;
              A.vx = -A.vx + rnd(-2, 2); A.vy = -A.vy + rnd(-2, 2);
              B.vx = -B.vx + rnd(-2, 2); B.vy = -B.vy + rnd(-2, 2);
              spark(mx, my - 12, CLASH[Math.floor(Math.random() * CLASH.length)]);
            }
            var babiesAlive = list.filter(function (x) { return !x.dead && x.kind === 'baby'; }).length;
            if (level === 1 && bothCalm && !bossStarted && d < cfg.BABY_MEET_DIST && babiesAlive < cfg.BABY_MAX_ALIVE && babiesBorn < cfg.BABY_MAX_TOTAL &&
                now - lastBaby > cfg.BABY_COOLDOWN && Math.random() < cfg.BABY_CHANCE) {
              lastBaby = now; babiesBorn++;
              makeBug('baby', mx, my, A.idx + 1, 'baby', A);
              spark(mx, my - 28, 'BABY BUG! <3', 'bug-clash-spark--hi');
              setHud();
            }
          }
        }
        bugs = bugs.filter(function (b) { return !b.dead; });
        for (var n = 0; n < list.length; n++) {
          if (!list[n].dead) svg += '<circle cx="' + list[n].c.x.toFixed(0) + '" cy="' + list[n].c.y.toFixed(0) + '" r="2.5"/>';
        }
        linkLayer.innerHTML = svg;
        linked = nextLinked;

        if (tick % 3 === 0) { corruptMap(coords); setSkillUi(); }

        if (eyeIris) {
          var ex = (t.x / W - 0.5) * 2, ey = (t.y / H - 0.5) * 2;
          eyeIris.setAttribute('transform', 'translate(' + (ex * 120).toFixed(1) + ',' + (ey * 34).toFixed(1) + ')');
        }
      }

      function startRound() {
        level = 1; level2EndAt = 0; level2NextWave = 0; bugsFrozen = false; rescueTriggered = false;
        killed = 0; spawned = 0; bossStarted = false; finished = false; boss = null; babiesBorn = 0;
        hits = 0; bigProg = megaProg = ultProg = 0;
        bigStock = 1; megaStock = 0; ultStock = 0;
        bigCd = megaCd = ultCd = 0;
        playerHp = playerMaxHp; invulnUntil = 0;
        nextPackRush = Date.now() + 5500;
        updatePlayerHpUi();
        factEl.textContent = 'Level 1: Click bugs. Q = BIG blast, E = MEGA strike, R = ULT purge & heal.';
        setBanner(root, 'LEVEL 1: KILL ALL ' + cfg.BUG_COUNT + ' BUGS', 'is-small');
        timers.push(setTimeout(function () { setBanner(root, '', ''); }, 2200));
        for (var i = 0; i < cfg.BUG_COUNT; i++) {
          (function (n) {
            timers.push(setTimeout(function () {
              if (finished || level !== 1) return;
              spawnAdult(n, false); spawned++;
              setHud();
            }, 180 + n * 95));
          })(i);
        }
        setHud(); setSkillUi();
      }

      function onMove(e) {
        mouse.x = e.clientX; mouse.y = e.clientY;
        ring.style.display = 'block';
        ring.style.left = mouse.x + 'px'; ring.style.top = mouse.y + 'px';
        cursorHp.style.display = 'block';
        cursorHp.style.left = mouse.x + 'px'; cursorHp.style.top = mouse.y + 'px';
      }
      function onDown(e) {
        onMove(e);
        if (e.target.closest && e.target.closest('.bug-skillbar, .intro-hud, .ismayil-thank-card')) return;
        registerClick(e.clientX, e.clientY);
      }
      function onKey(e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var k = (e.key || '').toLowerCase();
        if (k === 'q') useBig();
        else if (k === 'e') useMega();
        else if (k === 'r') useUlt();
      }
      var iv = null;
      function cleanup() {
        clearInterval(iv);
        timers.forEach(clearTimeout); timers = [];
        document.removeEventListener('keydown', onKey);
        clearArrows();
        bugs.forEach(function (b) { [b.el, b.hpEl, b.ringEl, b.barrier, b.swordEl].forEach(drop); });
        bugs = [];
        drop(policeBotEl); policeBotEl = null;
        drop(policeCardEl); policeCardEl = null;
        linkLayer.innerHTML = '';
        if (SiteApp.shell) SiteApp.shell.restoreAllGlitched();
      }

      root.addEventListener('pointermove', onMove);
      root.addEventListener('pointerdown', onDown);
      document.addEventListener('keydown', onKey);
      bigBtn.addEventListener('click', useBig);
      megaBtn.addEventListener('click', useMega);
      ultBtn.addEventListener('click', useUlt);
      root.querySelector('#intro-skip').addEventListener('click', function () {
        finished = true; cleanup(); resolve('skip');
      });

      hudEl.classList.remove('is-on');
      if (quickOpen) {
        root.classList.add('is-dark');
        root.querySelector('#intro-eye').classList.add('is-on');
        setBanner(root, 'LOADING 23.EXE...', '');
        wait(650).then(function () {
          hudEl.classList.add('is-on');
          iv = setInterval(loop, TICK);
          startRound();
        });
      } else {
        setBanner(root, 'ENTERING BUG ARENA...', '');
        wait(1600).then(function () {
          hudEl.classList.add('is-on');
          iv = setInterval(loop, TICK);
          startRound();
        });
      }
    });
  }

  /* ---------------- phase 4: back to the site ---------------- */
  function restore(root) {
    var shell = document.querySelector('.os-shell');
    setBanner(root, 'SYSTEM RESTORED', '');
    root.querySelector('#intro-hud').classList.remove('is-on');
    root.querySelector('#intro-fact').textContent = '';
    root.querySelector('#battle-layer').style.opacity = '0';
    corruptPage(1);
    var t0 = Date.now();
    var iv = setInterval(function () {
      var p = Math.min(1, (Date.now() - t0) / 1600);
      corruptPage(Math.max(0, 0.7 - p));
      healPage(0.15 + p * 0.6);
    }, 110);
    return wait(750).then(function () {
      var scan = mk('div', 'intro-scan');
      root.appendChild(scan);
      root.classList.add('is-restoring');
      return wait(1400);
    }).then(function () {
      clearInterval(iv);
      if (SiteApp.shell) SiteApp.shell.restoreAllGlitched();
      if (shell) shell.classList.remove('is-infested');
    });
  }

  /* ---------------- orchestration ---------------- */
  function play(opts) {
    if (running) return;
    running = true;
    if (SiteApp.friends && SiteApp.friends.despawnGuidePack) SiteApp.friends.despawnGuidePack();
    var skipIntro = !!(opts && opts.skipIntro);
    var first = !isDone();
    document.body.classList.add('intro-active');
    var root = buildRoot();
    markDone();

    var battleResult = null;
    var dataPromise = SiteApp.data ? SiteApp.data.load() : Promise.resolve({});
    dataPromise.then(function (data) {
      var g = (data && data.gamification) || {};
      var cfg = {};
      for (var k in CFG) cfg[k] = CFG[k];
      if (typeof g.bugCount === 'number' && g.bugCount > 0) cfg.BUG_COUNT = Math.min(60, Math.floor(g.bugCount));
      var facts = Array.isArray(g.bugs) ? g.bugs : [];

      var prep = skipIntro ? Promise.resolve() : infest(root, cfg.BUG_COUNT);
      return prep
        .then(function () { return runBattle(root, cfg, first, facts, skipIntro); })
        .then(function (result) {
          battleResult = result;
          if (result === 'win' && first && SiteApp.state && SiteApp.state.awardActionXp('intro:boss', 200)) {
            setTimeout(function () { SiteApp.state.showToast('RESCUED BY ISMAYIL', 'Debugger ISMAYIL cleared Level 2!', 200); }, 2200);
          }
          return restore(root);
        });
    }).catch(function (err) {
      if (global.console) console.error('intro failed:', err);
    }).then(function () {
      markDone();
      if (root.parentNode) root.parentNode.removeChild(root);
      document.body.classList.remove('intro-active');
      if (SiteApp.shell) SiteApp.shell.restoreAllGlitched();
      var shell = document.querySelector('.os-shell');
      if (shell) shell.classList.remove('is-infested');
      running = false;
      if ((battleResult === 'win' || battleResult === 'lose') && SiteApp.friends && SiteApp.friends.spawnEndGameBug) {
        SiteApp.friends.spawnEndGameBug();
      }
    });
  }

  SiteApp.intro = {
    play: play,
    isDone: isDone,
    isRunning: function () { return running; },
    reset: clearDone
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (!isDone()) play();
  });
})(window);
