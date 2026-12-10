/* ==========================================================================
   SITE 1101 — BOTS, 23.EXE BUTTERFLIES & END-GAME FLEEING BUG
   - Tiny butterflies fluttering around 23.exe in the Explorer
   - 3 cursor-following guide bots during normal browsing that try to lead
     the cursor toward 23.exe
   - End-game fleeing bug ("don't touch me") + crying cute bug modal
   ========================================================================== */

(function (global) {
  'use strict';

  var SiteApp = global.SiteApp || (global.SiteApp = {});

  var GUIDE_FIRST_DELAY = [350, 600];
  var GUIDE_NEXT_DELAY = [22000, 38000];
  var GUIDE_STAY_MS = [20000, 28000];

  var FIRST_DELAY = [35000, 70000];
  var NEXT_DELAY = [80000, 150000];
  var VISIT_CHANCE = 0.7;
  var STAY_MS = [20000, 28000];
  var FLEE_DIST = 150;

  var HELLO = ['hi there! :3', 'I come in peace!', 'I am just a tiny bot!', 'can we be friends?', 'I only wanted to say hi!'];
  var SCARED = ['please don\'t hurt me!', 'eep! please no!', 'I am harmless!', 'pls be gentle...', 'don\'t squish me, I\'m cute!'];
  var BYE = ['bye bye! see you!', 'thanks for not hurting me!', 'that was fun! bye!'];
  var FACES = ['(^_^)', '(^o^)', '(o_o)', '(^.^)'];
  var SCARED_FACES = ['(>_<)', '(T_T)', '(O_O)'];

  var GUIDE_FACES = ['(o_o)', '(^o^)', '(>_o)'];
  var GUIDE_LINES = ['click 23.exe!', 'come to 23.exe!', 'psst... 23.exe!', '23.exe awaits...', 'this way -> 23.exe!'];

  var ENDBUG_MSGS = [
    'don\'t touch me',
    'don\'t touch me!',
    'stay back!',
    'pls no...',
    'leave me alone ;_;',
    'eep! too close!'
  ];
  var ENDBUG_SPRITES = ['(;_;)', '(T_T)', '(>_<)', '(o_o;)'];

  var bot = null;
  var guidePack = null;
  var endBug = null;
  var modalBackdrop = null;
  var catModalBackdrop = null;
  var balqabaq = null;
  var mouse = { x: null, y: null };

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function isGameRunning() { return !!(SiteApp.intro && SiteApp.intro.isRunning()); }

  document.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });

  function getExeTarget() {
    var btn = document.getElementById('explorer-game-btn');
    if (btn) {
      var r = btn.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.right > 0 && r.left < global.innerWidth) {
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, rect: r, isExe: true };
      }
    }
    var filesBtn = document.getElementById('mobile-nav-toggle');
    if (filesBtn) {
      var fr = filesBtn.getBoundingClientRect();
      if (fr.width > 0 && fr.height > 0) {
        return { x: fr.left + fr.width / 2, y: fr.top + fr.height / 2, rect: fr, isExe: false };
      }
    }
    return { x: 95, y: 210, rect: null, isExe: false };
  }

  /* ---------------- tiny butterflies flying around 23.exe ---------------- */
  function initExeButterflies() {
    var btn = document.getElementById('explorer-game-btn');
    if (!btn) return;

    var colors = ['#ef4444', '#f87171', '#dc2626', '#fb7185'];
    var flies = [];
    for (var i = 0; i < 4; i++) {
      var el = document.createElement('div');
      el.className = 'exe-butterfly';
      el.setAttribute('aria-hidden', 'true');
      el.style.color = colors[i % colors.length];
      el.innerHTML =
        '<svg viewBox="0 0 14 10" width="13" height="10" aria-hidden="true">' +
          '<path class="bf-wing bf-wing--l" d="M6 5 C3 1, 0 2, 1 5 C0 8, 3 9, 6 6 Z" fill="currentColor"/>' +
          '<path class="bf-wing bf-wing--r" d="M8 5 C11 1, 14 2, 13 5 C14 8, 11 9, 8 6 Z" fill="currentColor"/>' +
          '<rect x="6" y="2" width="2" height="6" fill="#e0e4ea"/>' +
        '</svg>';
      document.body.appendChild(el);
      flies.push({
        el: el,
        phase: i * 1.57,
        speed: 0.045 + i * 0.008,
        rx: 76 + (i % 2) * 14,
        ry: 16 + (i % 2) * 5,
        bob: 0.09 + i * 0.02
      });
    }

    setInterval(function () {
      var r = btn.getBoundingClientRect();
      var visible = !document.hidden && !isGameRunning() && r.width > 0 && r.height > 0 && r.right > 4 && r.top >= 0 && r.bottom <= global.innerHeight;
      for (var i = 0; i < flies.length; i++) {
        var f = flies[i];
        if (!visible) {
          f.el.style.opacity = '0';
          continue;
        }
        f.phase += f.speed;
        var cx = r.left + r.width / 2;
        var cy = r.top + r.height / 2;
        var ox = Math.cos(f.phase) * f.rx + Math.sin(f.phase * 2.1) * 8;
        var oy = Math.sin(f.phase * 1.3) * f.ry + Math.cos(f.phase * 3.1) * 4;
        var tilt = Math.cos(f.phase) * 12;
        f.el.style.opacity = '0.92';
        f.el.style.left = Math.round(cx + ox) + 'px';
        f.el.style.top = Math.round(cy + oy) + 'px';
        f.el.style.transform = 'translate(-50%, -50%) rotate(' + tilt.toFixed(1) + 'deg)';
      }
    }, 50);
  }

  /* ---------------- 1 cursor-guiding butterfly -> 23.exe ---------------- */
  function despawnGuidePack() {
    if (!guidePack) return;
    clearInterval(guidePack.timer);
    guidePack.items.forEach(function (g) {
      clearTimeout(g.hideT);
      if (g.el.parentNode) g.el.parentNode.removeChild(g.el);
      if (g.bubble.parentNode) g.bubble.parentNode.removeChild(g.bubble);
    });
    guidePack = null;
    if (SiteApp.shell && SiteApp.shell.restoreAllGlitched) {
      SiteApp.shell.restoreAllGlitched();
    }
  }

  function buildGuideButterflySvg() {
    return (
      '<svg class="guide-bf-svg" viewBox="0 0 28 20" width="26" height="19" aria-hidden="true">' +
        '<path class="bf-wing bf-wing--l" d="M13 10 C7 1, 0 3, 2 10 C0 16, 7 18, 13 12 Z" fill="currentColor" opacity="0.92"/>' +
        '<path class="bf-wing bf-wing--l" d="M12 10 C8 5, 3 6, 4 10 C3 13, 8 14, 12 11 Z" fill="#fca5a5" opacity="0.55"/>' +
        '<path class="bf-wing bf-wing--r" d="M15 10 C21 1, 28 3, 26 10 C28 16, 21 18, 15 12 Z" fill="currentColor" opacity="0.92"/>' +
        '<path class="bf-wing bf-wing--r" d="M16 10 C20 5, 25 6, 24 10 C25 13, 20 14, 16 11 Z" fill="#fca5a5" opacity="0.55"/>' +
        '<line x1="13" y1="5" x2="10" y2="1" stroke="#f5d0fe" stroke-width="1.1" stroke-linecap="round"/>' +
        '<line x1="15" y1="5" x2="18" y2="1" stroke="#f5d0fe" stroke-width="1.1" stroke-linecap="round"/>' +
        '<rect x="13" y="5" width="2" height="10" rx="1" fill="#f8fafc"/>' +
      '</svg>'
    );
  }

  function spawnGuidePack() {
    if (guidePack || isGameRunning() || endBug) return;

    var W = global.innerWidth, H = global.innerHeight;
    var exeInit = getExeTarget();
    var pack = {
      born: Date.now(),
      leaveAt: Date.now() + rnd(GUIDE_STAY_MS[0], GUIDE_STAY_MS[1]),
      leaving: false,
      items: [],
      timer: null
    };

    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'guide-butterfly';
    el.setAttribute('aria-label', 'Butterfly guiding to 23.exe');
    el.innerHTML = buildGuideButterflySvg();

    var bubble = document.createElement('div');
    bubble.className = 'guide-bubble';

    document.body.appendChild(el);
    document.body.appendChild(bubble);

    // Spawn near 23.exe / center-left so it visibly flies out to call you on page load
    var startX = Math.max(24, Math.min(W - 60, exeInit.x + 26));
    var startY = Math.max(64, Math.min(H - 80, exeInit.y - 10));
    var g = {
      idx: 0,
      el: el,
      bubble: bubble,
      x: startX,
      y: startY,
      vx: 2.2,
      vy: -0.8,
      phase: 0.4,
      nextTalk: Date.now() + 300,
      hideT: null
    };

    function say(text, ms) {
      bubble.textContent = text;
      bubble.classList.add('is-on');
      clearTimeout(g.hideT);
      g.hideT = setTimeout(function () { bubble.classList.remove('is-on'); }, ms || 2400);
    }
    g.say = say;

    el.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      var target = getExeTarget();
      var dx = target.x - g.x, dy = target.y - g.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      g.vx = dx / d * 8.5;
      g.vy = dy / d * 8.5;
      say(target.isExe ? '<- click 23.exe!' : 'open [FILES] -> 23.exe!', 2400);
    });

    pack.items.push(g);
    guidePack = pack;
    say(exeInit.isExe ? '<- come to 23.exe!' : 'open [FILES] -> 23.exe!', 2600);

    var tickCount = 0;
    pack.timer = setInterval(function () {
      if (isGameRunning() || endBug) { despawnGuidePack(); return; }
      tickCount++;
      var now = Date.now(), Wn = global.innerWidth, Hn = global.innerHeight;
      var exe = getExeTarget();
      var mx = mouse.x === null ? Wn * 0.45 : mouse.x;
      var my = mouse.y === null ? Hn * 0.42 : mouse.y;

      if (!pack.leaving && now > pack.leaveAt) {
        pack.leaving = true;
        g.say('23.exe is waiting~', 1800);
      }

      var allOff = true;
      var w = g.el.offsetWidth || 28, h = g.el.offsetHeight || 20;
      var cx = g.x + w / 2, cy = g.y + h / 2;

      if (pack.leaving) {
        var ldx = exe.x - cx, ldy = exe.y - cy, ld = Math.sqrt(ldx * ldx + ldy * ldy) || 1;
        g.vx += ldx / ld * 0.6;
        g.vy += ldy / ld * 0.6;
        var lsp = Math.sqrt(g.vx * g.vx + g.vy * g.vy) || 1;
        if (lsp > 5) { g.vx = g.vx / lsp * 5; g.vy = g.vy / lsp * 5; }
        g.x += g.vx; g.y += g.vy;
        if (ld > 28 && now - pack.leaveAt < 3800) allOff = false;
      } else {
        allOff = false;
        g.phase += 0.065;
        var pullT = (Math.sin(g.phase) + 1) * 0.5;
        var flutterX = Math.cos(g.phase * 1.7) * 38;
        var flutterY = Math.sin(g.phase * 2.3) * 24;
        var dirX = exe.x - mx, dirY = exe.y - my, dirD = Math.sqrt(dirX * dirX + dirY * dirY) || 1;
        var leadDist = Math.min(dirD, 165) * (0.2 + pullT * 0.68);
        var destX = mx + flutterX + (dirX / dirD) * leadDist;
        var destY = my + flutterY + (dirY / dirD) * leadDist;

        var dx = destX - cx, dy = destY - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
        g.vx += (dx / d) * 0.85;
        g.vy += (dy / d) * 0.85;
        g.vx *= 0.88;
        g.vy *= 0.88;

        var sp = Math.sqrt(g.vx * g.vx + g.vy * g.vy) || 1;
        if (sp > 6.0) { g.vx = g.vx / sp * 6.0; g.vy = g.vy / sp * 6.0; }
        g.x = Math.max(10, Math.min(Wn - w - 10, g.x + g.vx));
        g.y = Math.max(52, Math.min(Hn - h - 38, g.y + g.vy));

        if (now > g.nextTalk) {
          g.nextTalk = now + rnd(2600, 4200);
          var arrow = exe.x < cx ? '<- ' : '-> ';
          var msg = exe.isExe ? (arrow + pick(GUIDE_LINES)) : 'open [FILES] -> 23.exe!';
          g.say(msg, 2300);
        }
      }

      var tilt = Math.max(-22, Math.min(22, g.vx * 3.5));
      g.el.style.left = Math.round(g.x) + 'px';
      g.el.style.top = Math.round(g.y) + 'px';
      g.el.style.transform = 'rotate(' + tilt.toFixed(1) + 'deg)';
      g.bubble.style.left = Math.round(g.x + w / 2) + 'px';
      g.bubble.style.top = Math.round(g.y - 8) + 'px';

      if (tickCount % 3 === 0 && SiteApp.shell && SiteApp.shell.applySpatialCorruption) {
        SiteApp.shell.applySpatialCorruption([{ x: cx, y: cy, r: 46 }], 0.14);
      }

      if (pack.leaving && allOff) despawnGuidePack();
    }, 50);
  }

  function scheduleGuidePack(range) {
    setTimeout(function () {
      var busy = guidePack || endBug || document.hidden || isGameRunning();
      if (!busy) {
        spawnGuidePack();
        scheduleGuidePack(GUIDE_NEXT_DELAY);
      } else {
        // If intro was running right on open, check again soon so the butterfly still greets the user
        scheduleGuidePack([1400, 2000]);
      }
    }, rnd(range[0], range[1]));
  }

  /* ---------------- end-game crying cute bug modal ---------------- */
  function ensureModal() {
    if (modalBackdrop) return modalBackdrop;

    modalBackdrop = document.createElement('div');
    modalBackdrop.className = 'endbug-modal-backdrop';
    modalBackdrop.id = 'endbug-modal-backdrop';
    modalBackdrop.setAttribute('role', 'dialog');
    modalBackdrop.setAttribute('aria-modal', 'true');
    modalBackdrop.setAttribute('aria-labelledby', 'endbug-modal-title');
    modalBackdrop.hidden = true;

    modalBackdrop.innerHTML =
      '<div class="endbug-modal">' +
        '<button type="button" id="endbug-close-btn" class="px-btn px-btn--sm px-btn--danger endbug-modal-close" aria-label="Close">X</button>' +
        '<div class="endbug-modal-header">' +
          '<h2 id="endbug-modal-title" class="endbug-modal-title">// tiny_bug.log</h2>' +
        '</div>' +
        '<div class="endbug-cry-box">' +
          '<svg class="endbug-cry-svg" viewBox="0 0 120 96" width="120" height="96" shape-rendering="crispEdges" aria-hidden="true">' +
            '<line x1="42" y1="22" x2="30" y2="8" stroke="#e5c07b" stroke-width="3" stroke-linecap="round"/>' +
            '<line x1="78" y1="22" x2="90" y2="8" stroke="#e5c07b" stroke-width="3" stroke-linecap="round"/>' +
            '<circle cx="29" cy="7" r="4" fill="#e5c07b"/>' +
            '<circle cx="91" cy="7" r="4" fill="#e5c07b"/>' +
            '<rect x="26" y="22" width="68" height="52" fill="#2a313b" stroke="#e5c07b" stroke-width="3"/>' +
            '<rect x="16" y="38" width="10" height="4" fill="#e5c07b"/>' +
            '<rect x="16" y="52" width="10" height="4" fill="#e5c07b"/>' +
            '<rect x="94" y="38" width="10" height="4" fill="#e5c07b"/>' +
            '<rect x="94" y="52" width="10" height="4" fill="#e5c07b"/>' +
            '<rect x="38" y="36" width="12" height="10" fill="#e0e4ea"/>' +
            '<rect x="70" y="36" width="12" height="10" fill="#e0e4ea"/>' +
            '<rect x="42" y="39" width="6" height="6" fill="#181a1d"/>' +
            '<rect x="74" y="39" width="6" height="6" fill="#181a1d"/>' +
            '<rect x="34" y="48" width="8" height="4" fill="#f472b6" opacity="0.65"/>' +
            '<rect x="78" y="48" width="8" height="4" fill="#f472b6" opacity="0.65"/>' +
            '<path d="M50 58 Q60 51 70 58" fill="none" stroke="#e5c07b" stroke-width="3" stroke-linecap="round"/>' +
            '<rect class="endbug-tear" x="41" y="48" width="5" height="9" fill="#67e8f9"/>' +
            '<rect class="endbug-tear endbug-tear--delay" x="74" y="48" width="5" height="9" fill="#67e8f9"/>' +
          '</svg>' +
          '<div class="endbug-cry-face">( ; _ ; )</div>' +
          '<p class="endbug-cry-msg">"w-waaah... don\'t touch me! i\'m just a tiny harmless bug..."</p>' +
        '</div>' +
        '<p style="font-size:0.76rem; color:var(--text-muted); margin:0;">Press ESC or click X to let the little bug go.</p>' +
      '</div>';

    document.body.appendChild(modalBackdrop);

    var closeBtn = modalBackdrop.querySelector('#endbug-close-btn');
    function closeModal() {
      if (!modalBackdrop || modalBackdrop.hidden) return;
      modalBackdrop.hidden = true;
    }

    closeBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', function (e) {
      if (e.target === modalBackdrop) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modalBackdrop && !modalBackdrop.hidden) {
        closeModal();
      }
    });

    return modalBackdrop;
  }

  function openEndBugModal() {
    var bd = ensureModal();
    bd.hidden = false;
    var closeBtn = bd.querySelector('#endbug-close-btn');
    if (closeBtn) closeBtn.focus();
  }

  /* ---------------- end-game fleeing bug ---------------- */
  function despawnEndBug() {
    if (!endBug) return;
    clearInterval(endBug.timer);
    clearTimeout(endBug.hideT);
    if (endBug.el.parentNode) endBug.el.parentNode.removeChild(endBug.el);
    if (endBug.bubble.parentNode) endBug.bubble.parentNode.removeChild(endBug.bubble);
    endBug = null;
  }

  function spawnEndGameBug() {
    despawn();
    despawnGuidePack();
    if (endBug) despawnEndBug();

    var W = global.innerWidth, H = global.innerHeight;
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'endgame-bug';
    el.setAttribute('aria-label', 'Tiny fleeing bug');
    el.textContent = ENDBUG_SPRITES[0];

    var bubble = document.createElement('div');
    bubble.className = 'endgame-bubble';

    document.body.appendChild(el);
    document.body.appendChild(bubble);

    var startX = Math.max(40, Math.min(W - 120, W * 0.72));
    var startY = Math.max(80, Math.min(H - 100, H * 0.62));
    var b = {
      el: el,
      bubble: bubble,
      x: startX,
      y: startY,
      vx: -2.5,
      vy: -1.5,
      nextTalk: Date.now() + 1200,
      nearTalkAt: 0,
      hideT: null,
      timer: null
    };
    endBug = b;

    function say(text, ms) {
      bubble.textContent = text;
      bubble.classList.add('is-on');
      clearTimeout(b.hideT);
      b.hideT = setTimeout(function () { bubble.classList.remove('is-on'); }, ms || 2200);
    }

    say('don\'t touch me', 2400);

    el.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      say('waaah!! ;_;', 1800);
      openEndBugModal();
    });

    b.timer = setInterval(function () {
      var now = Date.now(), Wn = global.innerWidth, Hn = global.innerHeight;
      var w = el.offsetWidth || 54, h = el.offsetHeight || 24;
      var cx = b.x + w / 2, cy = b.y + h / 2;

      if (modalBackdrop && !modalBackdrop.hidden) return;

      var mx = mouse.x === null ? Wn / 2 : mouse.x;
      var my = mouse.y === null ? Hn / 2 : mouse.y;
      var dx = cx - mx, dy = cy - my;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;

      var push = d < 160 ? 2.6 : (d < 320 ? 1.1 : 0.45);
      var maxSp = d < 150 ? 7.4 : (d < 300 ? 4.8 : 2.8);
      b.vx += (dx / d) * push;
      b.vy += (dy / d) * push;

      if (b.x < 34 || b.x > Wn - w - 34) b.vy += (cy < Hn / 2 ? 1.1 : -1.1);
      if (b.y < 76 || b.y > Hn - h - 56) b.vx += (cx < Wn / 2 ? 1.1 : -1.1);

      var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy) || 1;
      if (sp > maxSp) { b.vx = b.vx / sp * maxSp; b.vy = b.vy / sp * maxSp; }
      b.x += b.vx; b.y += b.vy;

      if (b.x < 12) { b.x = 12; b.vx = Math.abs(b.vx); }
      if (b.x > Wn - w - 12) { b.x = Wn - w - 12; b.vx = -Math.abs(b.vx); }
      if (b.y < 56) { b.y = 56; b.vy = Math.abs(b.vy); }
      if (b.y > Hn - h - 40) { b.y = Hn - h - 40; b.vy = -Math.abs(b.vy); }

      if (d < 130 && now > b.nearTalkAt) {
        b.nearTalkAt = now + 2600;
        b.nextTalk = now + 3800;
        say('don\'t touch me', 1900);
      } else if (now > b.nextTalk) {
        b.nextTalk = now + rnd(3400, 5600);
        say(pick(ENDBUG_MSGS), 2200);
      }

      el.textContent = d < 150 ? ENDBUG_SPRITES[Math.floor(now / 220) % 3] : ENDBUG_SPRITES[3];
      el.style.left = Math.round(b.x) + 'px';
      el.style.top = Math.round(b.y) + 'px';
      bubble.style.left = Math.round(b.x + w / 2) + 'px';
      bubble.style.top = Math.round(b.y - 8) + 'px';
    }, 45);
  }

  /* ---------------- rare solo friendly bot ---------------- */
  function spawn() {
    var W = global.innerWidth, H = global.innerHeight;
    var el = document.createElement('div');
    el.className = 'friend-bot';
    el.setAttribute('aria-hidden', 'true');
    var bubble = document.createElement('div');
    bubble.className = 'friend-bubble';
    document.body.appendChild(el);
    document.body.appendChild(bubble);

    var fromLeft = Math.random() > 0.5;
    var b = {
      el: el, bubble: bubble, x: fromLeft ? -60 : W + 20, y: rnd(90, Math.max(100, H - 90)),
      vx: fromLeft ? 1.6 : -1.6, vy: rnd(-0.6, 0.6),
      born: Date.now(), leaveAt: Date.now() + rnd(STAY_MS[0], STAY_MS[1]), leaving: false,
      nextTalk: Date.now() + 900, scaredUntil: 0, timer: null
    };
    bot = b;

    function say(text, ms) {
      bubble.textContent = text;
      bubble.classList.add('is-on');
      clearTimeout(b.hideT);
      b.hideT = setTimeout(function () { bubble.classList.remove('is-on'); }, ms || 2600);
    }

    el.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      b.scaredUntil = Date.now() + 2500;
      b.vx = (Math.random() > 0.5 ? 1 : -1) * 9; b.vy = rnd(-6, 6);
      say(pick(SCARED), 2200);
    });

    b.timer = setInterval(function () {
      if (isGameRunning()) { despawn(); return; }
      var now = Date.now(), Wn = global.innerWidth, Hn = global.innerHeight;
      var w = el.offsetWidth || 50, h = el.offsetHeight || 22;
      var cx = b.x + w / 2, cy = b.y + h / 2;
      var scared = false, maxSp = 2;

      if (!b.leaving && now > b.leaveAt) {
        b.leaving = true;
        say(pick(BYE), 2400);
      }

      if (mouse.x !== null) {
        var dx = cx - mouse.x, dy = cy - mouse.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (d < FLEE_DIST) {
          scared = true;
          var push = (1 - d / FLEE_DIST) * 3.2 + 0.8;
          b.vx += dx / d * push; b.vy += dy / d * push;
          maxSp = 8;
          if (now > b.scaredUntil) { b.scaredUntil = now + 1400; say(pick(SCARED), 1800); b.nextTalk = now + 3000; }
        }
      }

      if (b.leaving && !scared) {
        var dir = cx < Wn / 2 ? -1 : 1;
        b.vx += dir * 0.4;
        maxSp = 3.4;
      } else if (!scared) {
        b.vx += rnd(-0.25, 0.25); b.vy += rnd(-0.25, 0.25);
        if (now > b.nextTalk) { b.nextTalk = now + rnd(3500, 5500); say(pick(HELLO), 2600); }
      }

      var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy) || 1;
      if (sp > maxSp) { b.vx = b.vx / sp * maxSp; b.vy = b.vy / sp * maxSp; }
      b.x += b.vx; b.y += b.vy;

      if (!b.leaving) {
        if (b.x < 10) { b.x = 10; b.vx = Math.abs(b.vx); }
        if (b.x > Wn - w - 10) { b.x = Wn - w - 10; b.vx = -Math.abs(b.vx); }
      }
      if (b.y < 56) { b.y = 56; b.vy = Math.abs(b.vy); }
      if (b.y > Hn - h - 40) { b.y = Hn - h - 40; b.vy = -Math.abs(b.vy); }

      el.textContent = (scared || now < b.scaredUntil) ? pick(SCARED_FACES) : FACES[Math.floor(now / 700) % FACES.length];
      el.style.left = Math.round(b.x) + 'px';
      el.style.top = Math.round(b.y) + 'px';
      bubble.style.left = Math.round(b.x + w / 2) + 'px';
      bubble.style.top = Math.round(b.y - 8) + 'px';

      if (b.leaving && (b.x < -90 || b.x > Wn + 40)) despawn();
    }, 50);
  }

  function despawn() {
    if (!bot) return;
    clearInterval(bot.timer);
    clearTimeout(bot.hideT);
    if (bot.el.parentNode) bot.el.parentNode.removeChild(bot.el);
    if (bot.bubble.parentNode) bot.bubble.parentNode.removeChild(bot.bubble);
    bot = null;
  }

  function schedule(range) {
    setTimeout(function () {
      var busy = bot || guidePack || endBug || document.hidden || isGameRunning();
      if (!busy && Math.random() < VISIT_CHANCE) spawn();
      schedule(NEXT_DELAY);
    }, rnd(range[0], range[1]));
  }

  /* ---------------- Balqabaq — mouse-following cute yellow cat ---------------- */
  var CAT_MEOWS = ['meow~', 'purr...', ':3', 'mrrp~', '*sits*'];

  function buildCatHeadSvg(offsetY) {
    var ty = offsetY ? ' transform="translate(0,' + offsetY + ')"' : '';
    return (
      '<g' + ty + '>' +
        /* Ears */
        '<rect x="9" y="1" width="1" height="1" fill="#eab308"/>' +
        '<rect x="9" y="2" width="2" height="2" fill="#facc15"/>' +
        '<rect x="11" y="3" width="1" height="1" fill="#facc15"/>' +
        '<rect x="10" y="3" width="1" height="1" fill="#f472b6"/>' +
        '<rect x="17" y="1" width="1" height="1" fill="#eab308"/>' +
        '<rect x="16" y="2" width="2" height="2" fill="#facc15"/>' +
        '<rect x="15" y="3" width="1" height="1" fill="#facc15"/>' +
        '<rect x="16" y="3" width="1" height="1" fill="#f472b6"/>' +
        /* Head */
        '<rect x="9" y="4" width="9" height="1" fill="#facc15"/>' +
        '<rect x="8" y="5" width="11" height="5" fill="#facc15"/>' +
        '<rect x="9" y="10" width="9" height="1" fill="#facc15"/>' +
        /* Tabby forehead stripes */
        '<rect x="12" y="4" width="1" height="2" fill="#eab308"/>' +
        '<rect x="14" y="4" width="1" height="2" fill="#eab308"/>' +
        /* Cream muzzle */
        '<rect x="11" y="9" width="5" height="2" fill="#fef9c3"/>' +
        /* Open eyes */
        '<g class="cat-eyes-open">' +
          '<rect x="10" y="7" width="2" height="2" fill="#1c1917"/>' +
          '<rect x="15" y="7" width="2" height="2" fill="#1c1917"/>' +
          '<rect x="10" y="7" width="1" height="1" fill="#ffffff"/>' +
          '<rect x="15" y="7" width="1" height="1" fill="#ffffff"/>' +
        '</g>' +
        /* Blinking eyes */
        '<g class="cat-eyes-closed">' +
          '<rect x="10" y="8" width="2" height="1" fill="#854d0e"/>' +
          '<rect x="15" y="8" width="2" height="1" fill="#854d0e"/>' +
        '</g>' +
        /* Blush & nose */
        '<rect x="9" y="9" width="1" height="1" fill="#fda4af"/>' +
        '<rect x="17" y="9" width="1" height="1" fill="#fda4af"/>' +
        '<rect x="13" y="9" width="1" height="1" fill="#f472b6"/>' +
        /* Whiskers */
        '<rect x="6" y="8" width="2" height="1" fill="#854d0e" opacity="0.65"/>' +
        '<rect x="6" y="10" width="2" height="1" fill="#854d0e" opacity="0.65"/>' +
        '<rect x="19" y="8" width="2" height="1" fill="#854d0e" opacity="0.65"/>' +
        '<rect x="19" y="10" width="2" height="1" fill="#854d0e" opacity="0.65"/>' +
      '</g>'
    );
  }

  function buildBalqabaqSvg(includeHalo) {
    var walkPose = includeHalo ? '' : (
      '<g class="cat-pose-walk">' +
        '<g class="cat-tail">' +
          '<rect x="4" y="12" width="1" height="2" fill="#facc15"/>' +
          '<rect x="3" y="10" width="1" height="3" fill="#facc15"/>' +
          '<rect x="2" y="8" width="1" height="3" fill="#facc15"/>' +
          '<rect x="3" y="7" width="1" height="1" fill="#fef9c3"/>' +
        '</g>' +
        '<g class="cat-body-bob">' +
          '<rect x="5" y="11" width="11" height="5" fill="#facc15"/>' +
          '<rect x="6" y="15" width="9" height="1" fill="#fef9c3"/>' +
          '<rect x="14" y="12" width="2" height="3" fill="#fef9c3"/>' +
          '<rect x="7" y="11" width="1" height="2" fill="#eab308"/>' +
          '<rect x="9" y="11" width="1" height="2" fill="#eab308"/>' +
          buildCatHeadSvg(0) +
        '</g>' +
        '<g class="cat-leg-a">' +
          '<rect x="5" y="16" width="2" height="3" fill="#facc15"/>' +
          '<rect x="5" y="19" width="2" height="1" fill="#fef9c3"/>' +
          '<rect x="13" y="16" width="2" height="3" fill="#facc15"/>' +
          '<rect x="13" y="19" width="2" height="1" fill="#fef9c3"/>' +
        '</g>' +
        '<g class="cat-leg-b">' +
          '<rect x="8" y="16" width="2" height="3" fill="#eab308"/>' +
          '<rect x="8" y="19" width="2" height="1" fill="#fef9c3"/>' +
          '<rect x="11" y="16" width="2" height="3" fill="#eab308"/>' +
          '<rect x="11" y="19" width="2" height="1" fill="#fef9c3"/>' +
        '</g>' +
      '</g>'
    );

    var halo = includeHalo ? (
      '<g class="balqabaq-halo">' +
        '<rect x="10" y="0" width="7" height="1" fill="#fde047"/>' +
        '<rect x="9" y="1" width="1" height="1" fill="#fef08a"/>' +
        '<rect x="17" y="1" width="1" height="1" fill="#fef08a"/>' +
      '</g>'
    ) : '';

    var sitPose = (
      '<g class="cat-pose-sit">' +
        '<g class="cat-tail-sit">' +
          '<rect x="5" y="17" width="1" height="2" fill="#facc15"/>' +
          '<rect x="4" y="15" width="1" height="3" fill="#facc15"/>' +
          '<rect x="3" y="13" width="1" height="3" fill="#facc15"/>' +
          '<rect x="4" y="12" width="1" height="1" fill="#fef9c3"/>' +
        '</g>' +
        '<rect x="6" y="13" width="9" height="6" fill="#facc15"/>' +
        '<rect x="7" y="13" width="1" height="2" fill="#eab308"/>' +
        '<rect x="9" y="14" width="1" height="2" fill="#eab308"/>' +
        '<rect x="12" y="12" width="3" height="6" fill="#fef9c3"/>' +
        '<rect x="7" y="18" width="2" height="1" fill="#fef9c3"/>' +
        '<rect x="11" y="18" width="2" height="2" fill="#fef9c3"/>' +
        '<rect x="14" y="18" width="2" height="2" fill="#fef9c3"/>' +
        '<rect x="13" y="18" width="1" height="2" fill="#eab308"/>' +
        halo +
        buildCatHeadSvg(includeHalo ? 2 : 1.5) +
      '</g>'
    );

    var cls = includeHalo ? 'balqabaq-portrait-svg' : 'balqabaq-svg';
    var size = includeHalo ? 'width="108" height="99"' : 'width="48" height="44"';
    return '<svg class="' + cls + '" viewBox="0 0 24 22" ' + size + ' shape-rendering="crispEdges" aria-hidden="true">' + walkPose + sitPose + '</svg>';
  }

  function ensureBalqabaqModal() {
    if (catModalBackdrop) return catModalBackdrop;

    catModalBackdrop = document.createElement('div');
    catModalBackdrop.className = 'balqabaq-modal-backdrop';
    catModalBackdrop.id = 'balqabaq-modal-backdrop';
    catModalBackdrop.setAttribute('role', 'dialog');
    catModalBackdrop.setAttribute('aria-modal', 'true');
    catModalBackdrop.setAttribute('aria-labelledby', 'balqabaq-modal-title');
    catModalBackdrop.hidden = true;

    catModalBackdrop.innerHTML =
      '<div class="balqabaq-modal">' +
        '<button type="button" id="balqabaq-close-btn" class="px-btn px-btn--sm px-btn--danger balqabaq-modal-close" aria-label="Close">X</button>' +
        '<div class="balqabaq-modal-header">' +
          '<h2 id="balqabaq-modal-title" class="balqabaq-modal-title">// balqabaq.mem</h2>' +
        '</div>' +
        '<div class="balqabaq-story-box">' +
          buildBalqabaqSvg(true) +
          '<div class="balqabaq-story-name">Balqabaq</div>' +
          '<p class="balqabaq-story-lines">' +
            '<span>"I used to be Ali\'s cat.</span>' +
            '<span>Ali loves cats very much, but he loved me in a very special way.</span>' +
            '<span>But every happy story has an ending.</span>' +
            '<span class="balqabaq-story-end">I am dead now, and Ali is no longer alive either."</span>' +
          '</p>' +
        '</div>' +
        '<p style="font-size:0.76rem; color:var(--text-muted); margin:0;">Press ESC or click X to close.</p>' +
      '</div>';

    document.body.appendChild(catModalBackdrop);

    var closeBtn = catModalBackdrop.querySelector('#balqabaq-close-btn');
    function closeModal() {
      if (!catModalBackdrop || catModalBackdrop.hidden) return;
      catModalBackdrop.hidden = true;
    }

    closeBtn.addEventListener('click', closeModal);
    catModalBackdrop.addEventListener('click', function (e) {
      if (e.target === catModalBackdrop) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && catModalBackdrop && !catModalBackdrop.hidden) {
        closeModal();
      }
    });

    return catModalBackdrop;
  }

  function openBalqabaqModal() {
    var bd = ensureBalqabaqModal();
    bd.hidden = false;
    var closeBtn = bd.querySelector('#balqabaq-close-btn');
    if (closeBtn) closeBtn.focus();
  }

  function initBalqabaq() {
    if (balqabaq) return;

    var W = global.innerWidth, H = global.innerHeight;
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'balqabaq-cat is-sitting';
    el.setAttribute('aria-label', 'Balqabaq the yellow cat');
    el.innerHTML = buildBalqabaqSvg(false) + '<span class="balqabaq-name">balqabaq</span>';

    var bubble = document.createElement('div');
    bubble.className = 'balqabaq-bubble';

    document.body.appendChild(el);
    document.body.appendChild(bubble);

    var now0 = Date.now();
    var c = {
      el: el,
      bubble: bubble,
      x: Math.max(24, Math.min(W - 88, W * 0.72)),
      y: Math.max(64, Math.min(H - 110, H * 0.68)),
      facingLeft: true,
      sitting: true,
      walking: false,
      sitUntil: 0,
      nextAutoSit: now0 + rnd(5500, 9500),
      walkStartedAt: 0,
      arrivedAt: 0,
      nextBlink: now0 + rnd(2400, 4800),
      blinkUntil: 0,
      hideT: null,
      lastFrame: performance.now()
    };
    balqabaq = c;

    function say(text, ms) {
      bubble.textContent = text;
      bubble.classList.add('is-on');
      clearTimeout(c.hideT);
      c.hideT = setTimeout(function () { bubble.classList.remove('is-on'); }, ms || 2000);
    }

    el.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
    });

    el.addEventListener('click', function (e) {
      e.stopPropagation();
      c.sitting = true;
      c.walking = false;
      say('meow...', 2000);
      openBalqabaqModal();
    });

    function step(rafNow) {
      var dt = Math.min(3, Math.max(0.25, (rafNow - c.lastFrame) / 16.67));
      c.lastFrame = rafNow;

      var now = Date.now();
      var Wn = global.innerWidth, Hn = global.innerHeight;
      var w = el.offsetWidth || 54, h = el.offsetHeight || 58;
      var hidden = document.hidden || isGameRunning();

      if (hidden) {
        el.classList.remove('is-visible');
        el.style.pointerEvents = 'none';
        bubble.classList.remove('is-on');
        global.requestAnimationFrame(step);
        return;
      }

      el.classList.add('is-visible');
      el.style.pointerEvents = 'auto';

      var modalOpen = !!(catModalBackdrop && !catModalBackdrop.hidden);
      var cx = c.x + w / 2;
      var cy = c.y + h / 2;

      if (now > c.nextBlink) {
        c.blinkUntil = now + 160;
        c.nextBlink = now + rnd(2600, 5400);
      }
      el.classList.toggle('is-blinking', now < c.blinkUntil);

      if (modalOpen || mouse.x === null) {
        c.sitting = true;
        c.walking = false;
      } else {
        var mx = mouse.x, my = mouse.y;
        var cursorDx = mx - cx, cursorDy = my - cy;
        var dCursor = Math.sqrt(cursorDx * cursorDx + cursorDy * cursorDy);

        // Target sits politely beside the cursor so it follows without blocking clicks
        var sideOffset = cx < mx ? -34 : 34;
        var tx = Math.max(12, Math.min(Wn - w - 12, mx + sideOffset - w / 2));
        var ty = Math.max(54, Math.min(Hn - h - 42, my + 10 - h / 2));
        var dx = tx - c.x, dy = ty - c.y;
        var dist = Math.sqrt(dx * dx + dy * dy);

        if (dCursor < 30) {
          // Hovering directly over Balqabaq: hold still & sit so clicking is easy
          c.sitting = true;
          c.walking = false;
          c.arrivedAt = now;
        } else if (now < c.sitUntil) {
          // Spontaneous periodic sit break ("arada otursun")
          c.sitting = true;
          c.walking = false;
        } else if (c.sitting && dist < 50) {
          // Stay seated beside cursor until pointer moves meaningfully away
          c.walking = false;
        } else if (dist > 14) {
          if (!c.walking) {
            c.walkStartedAt = now;
            if (c.nextAutoSit < now + 3500) {
              c.nextAutoSit = now + rnd(5000, 9000);
            }
          }
          c.sitting = false;
          c.walking = true;
          c.arrivedAt = 0;

          var speed = Math.min(3.8, Math.max(1.3, dist * 0.055)) * dt;
          var vx = (dx / dist) * speed;
          var vy = (dy / dist) * speed;
          if (Math.abs(vx) > 0.15) c.facingLeft = vx < 0;

          c.x = Math.max(12, Math.min(Wn - w - 12, c.x + vx));
          c.y = Math.max(54, Math.min(Hn - h - 42, c.y + vy));

          if (now > c.nextAutoSit && now - c.walkStartedAt > 3500) {
            c.sitUntil = now + rnd(2200, 3400);
            c.nextAutoSit = c.sitUntil + rnd(6000, 11000);
            c.sitting = true;
            c.walking = false;
            if (Math.random() < 0.75) say(pick(CAT_MEOWS), 1700);
          }
        } else {
          c.walking = false;
          if (!c.arrivedAt) c.arrivedAt = now;
          if (now - c.arrivedAt > 280) {
            c.sitting = true;
            c.facingLeft = mx < cx;
          }
        }
      }

      el.classList.toggle('is-left', c.facingLeft);
      el.classList.toggle('is-sitting', c.sitting);
      el.classList.toggle('is-walking', c.walking);

      el.style.left = Math.round(c.x) + 'px';
      el.style.top = Math.round(c.y) + 'px';
      bubble.style.left = Math.round(c.x + w / 2) + 'px';
      bubble.style.top = Math.round(c.y - 6) + 'px';

      global.requestAnimationFrame(step);
    }

    global.requestAnimationFrame(step);
  }

  SiteApp.friends = {
    spawnNow: function () { if (!bot && !endBug) spawn(); },
    spawnGuidePack: spawnGuidePack,
    despawnGuidePack: despawnGuidePack,
    spawnEndGameBug: spawnEndGameBug,
    openEndBugModal: openEndBugModal,
    openBalqabaqModal: openBalqabaqModal
  };

  document.addEventListener('DOMContentLoaded', function () {
    initExeButterflies();
    initBalqabaq();
    scheduleGuidePack(GUIDE_FIRST_DELAY);
    schedule(FIRST_DELAY);
  });
})(window);
