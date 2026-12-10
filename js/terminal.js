/* ==========================================================================
   SITE 1101 — TERMINAL TAB (terminal.html)
   ========================================================================== */

(function (global) {
  'use strict';

  var SiteApp = global.SiteApp || (global.SiteApp = {});

  function initTerminal(data) {
    var output = document.getElementById('terminal-output');
    var form = document.getElementById('terminal-form');
    var input = document.getElementById('terminal-input');
    var chips = document.querySelectorAll('.term-chip[data-cmd]');
    if (!output || !form || !input) return;

    var history = [];
    var historyIdx = -1;

    function appendLine(text, cls) {
      var div = document.createElement('div');
      div.className = 'term-line ' + (cls || 'term-info');
      div.textContent = text;
      output.appendChild(div);
      output.scrollTop = output.scrollHeight;
    }

    function runCommand(rawCmd) {
      var cmd = (rawCmd || '').trim();
      if (!cmd) return;

      history.push(cmd);
      historyIdx = history.length;
      appendLine('$ ' + cmd, 'term-cmd');

      var p = data.profile || {};
      var lower = cmd.toLowerCase();

      if (lower === 'help') {
        appendLine('whoami | ls | ls skills/ | cat education.txt | ./projects --list | cat awards.txt | ls -a | clear', 'term-warn');
      } else if (lower === 'whoami') {
        appendLine((p.name || '[YOUR NAME]') + ' — ' + (p.role || 'Student') + ' @ ' + (p.university || '[YOUR UNIVERSITY]'));
      } else if (lower === 'ls') {
        appendLine('skills/  education.txt  awards.txt');
      } else if (lower === 'ls skills/' || lower === 'ls skills') {
        appendLine((data.skills || []).map(function (sk) { return sk.name + ' (' + sk.level + '%)'; }).join(' | '));
      } else if (lower === 'cat education.txt') {
        (data.education || []).forEach(function (ed) {
          appendLine('* ' + ed.institution + ' (' + ed.period + ') — ' + ed.program);
        });
      } else if (lower === './projects --list') {
        (data.projects || []).forEach(function (pr, idx) {
          appendLine('[' + (idx + 1) + '] ' + pr.title + ' (' + pr.year + ')');
        });
      } else if (lower === 'cat awards.txt') {
        (data.awards || []).forEach(function (aw) {
          appendLine('* ' + aw.title + ' [' + aw.year + '] — ' + aw.issuer);
        });
      } else if (lower === 'clear') {
        output.innerHTML = '';
        return;
      } else if (lower === 'ls -a' || lower === 'ls -la') {
        appendLine('.  ..  skills/  education.txt  awards.txt  .secret.dat', 'term-warn');
      } else if (lower === 'cat .secret.dat' || lower === 'xyzzy') {
        var secretMsg = (data.gamification && data.gamification.terminalSecretFile) || 'SECRET_LOG.DAT unlocked!';
        appendLine(secretMsg, 'term-warn');
        SiteApp.state.recordSecret('terminal-secret-' + lower, secretMsg);
      } else {
        appendLine('command not found: ' + cmd + ' (type "help")', 'term-err');
      }

      SiteApp.state.recordTerminalCommand(lower);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = input.value;
      input.value = '';
      runCommand(val);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' && history.length && historyIdx > 0) {
        e.preventDefault();
        historyIdx--;
        input.value = history[historyIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIdx < history.length - 1) {
          historyIdx++;
          input.value = history[historyIdx];
        } else {
          historyIdx = history.length;
          input.value = '';
        }
      }
    });

    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener('click', function () {
        runCommand(this.getAttribute('data-cmd'));
      });
    }

    appendLine('Retro shell ready. Type "help" or click a command.', 'term-warn');
    input.focus();
  }

  document.addEventListener('DOMContentLoaded', function () {
    SiteApp.data.load().then(initTerminal);
  });
})(window);
