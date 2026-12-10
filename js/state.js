/* ==========================================================================
   SITE 1101 — LIGHTWEIGHT XP, LEVEL & THEME STATE (localStorage)
   ========================================================================== */

(function (global) {
  'use strict';

  var SiteApp = global.SiteApp || (global.SiteApp = {});
  var STORAGE_KEY = 'site1101_editor_state_v2';
  var THEME_KEY = 'site1101_theme_v1';

  function defaultState() {
    return {
      xp: 0,
      bugsCaught: 0,
      claimedActions: [],
      visitedPages: [],
      terminalCommandsUsed: []
    };
  }

  function loadState() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      return {
        xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
        bugsCaught: typeof parsed.bugsCaught === 'number' ? parsed.bugsCaught : 0,
        claimedActions: Array.isArray(parsed.claimedActions) ? parsed.claimedActions : [],
        visitedPages: Array.isArray(parsed.visitedPages) ? parsed.visitedPages : [],
        terminalCommandsUsed: Array.isArray(parsed.terminalCommandsUsed) ? parsed.terminalCommandsUsed : []
      };
    } catch (e) {
      return defaultState();
    }
  }

  var state = loadState();

  function saveState() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    global.dispatchEvent(new CustomEvent('site1101:statechange', { detail: getSnapshot() }));
  }

  function getSnapshot() {
    var xp = Math.max(0, state.xp || 0);
    var level = Math.floor(xp / 100) + 1;
    return {
      xp: xp,
      level: level,
      currentLevelXp: xp % 100,
      nextLevelXp: 100,
      bugsCaught: state.bugsCaught || 0,
      visitedPages: state.visitedPages.slice()
    };
  }

  function showToast(title, message, xpAwarded) {
    var stack = document.getElementById('toast-stack');
    if (!stack) return;

    var toast = document.createElement('div');
    toast.className = 'retro-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML =
      '<div class="retro-toast-title">' + SiteApp.data.escapeHtml(title) + '</div>' +
      '<div>' + SiteApp.data.escapeHtml(message) + '</div>' +
      (xpAwarded > 0 ? '<div class="retro-toast-xp">+' + xpAwarded + ' XP</div>' : '');

    stack.appendChild(toast);
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3200);
  }

  function awardActionXp(actionKey, amount) {
    if (state.claimedActions.indexOf(actionKey) !== -1) return false;
    state.claimedActions.push(actionKey);
    state.xp += amount;
    saveState();
    return true;
  }

  function recordPageVisit(pageId) {
    if (state.visitedPages.indexOf(pageId) === -1) {
      state.visitedPages.push(pageId);
      saveState();
    }
    awardActionXp('visit:' + pageId, 10);
  }

  function recordBugSquash(xpAmount) {
    var gain = typeof xpAmount === 'number' ? xpAmount : 50;
    state.bugsCaught = (state.bugsCaught || 0) + 1;
    state.xp += gain;
    saveState();
    return gain;
  }

  function recordTerminalCommand(cmd) {
    if (state.terminalCommandsUsed.indexOf(cmd) === -1) {
      state.terminalCommandsUsed.push(cmd);
      saveState();
    }
    awardActionXp('terminal:used', 10);
  }

  function recordSecret(secretId, message) {
    if (awardActionXp('secret:' + secretId, 50)) {
      showToast('SECRET FOUND', message || 'Hidden command discovered!', 50);
    } else {
      showToast('SECRET', message || 'Already discovered.', 0);
    }
  }

  function resetProgress() {
    state = defaultState();
    saveState();
    showToast('RESET', 'Progress reset to Level 1 (0 XP).', 0);
  }

  var THEMES = ['dark', 'light', 'crimson', 'cyber', 'amber', 'matrix', 'nord'];

  function getTheme() {
    try {
      var saved = global.localStorage.getItem(THEME_KEY);
      return THEMES.indexOf(saved) !== -1 ? saved : 'dark';
    } catch (e) {
      return 'dark';
    }
  }

  function applyTheme(theme) {
    var clean = THEMES.indexOf(theme) !== -1 ? theme : 'dark';
    document.documentElement.setAttribute('data-theme', clean);
    try {
      global.localStorage.setItem(THEME_KEY, clean);
    } catch (e) {}
    global.dispatchEvent(new CustomEvent('site1101:themechange', { detail: { theme: clean } }));
  }

  function toggleTheme() {
    var idx = THEMES.indexOf(getTheme());
    var next = THEMES[(idx + 1) % THEMES.length];
    applyTheme(next);
    return next;
  }

  applyTheme(getTheme());

  SiteApp.state = {
    getSnapshot: getSnapshot,
    recordPageVisit: recordPageVisit,
    recordBugSquash: recordBugSquash,
    recordTerminalCommand: recordTerminalCommand,
    recordSecret: recordSecret,
    awardActionXp: awardActionXp,
    showToast: showToast,
    resetProgress: resetProgress,
    getThemes: function () { return THEMES.slice(); },
    getTheme: getTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme
  };
})(window);
