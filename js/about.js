/* ==========================================================================
   SITE 1101 — ABOUT PAGE (cards rendered from data/data.json)
   ========================================================================== */

(function (global) {
  'use strict';

  var SiteApp = global.SiteApp || (global.SiteApp = {});

  function renderAboutContent(data) {
    var esc = SiteApp.data.escapeHtml;
    var p = data.profile || {};

    var bioEl = document.getElementById('about-bio');
    if (bioEl) bioEl.textContent = p.extendedBio || p.bio || '[YOUR BIO]';

    var intEl = document.getElementById('about-interests');
    if (intEl) intEl.textContent = 'interests: ' + (data.interests || []).join(', ');

    var eduEl = document.getElementById('about-education');
    if (eduEl) {
      eduEl.innerHTML = (data.education || [])
        .map(function (ed) {
          return (
            '<div class="editor-list-item" style="margin-bottom:0.45rem;">' +
            '<div style="color:var(--text-yellow);">' + esc(ed.institution) + ' (' + esc(ed.period) + ')</div>' +
            '<p style="font-size:0.82rem; margin:0.2rem 0 0 0;">' + esc(ed.program) + '</p>' +
            '<p style="font-size:0.8rem; color:var(--text-muted); margin:0.15rem 0 0 0;">' + esc(ed.details) + '</p>' +
            '</div>'
          );
        })
        .join('');
    }

    function fillList(id) {
      var el = document.getElementById(id);
      if (!el) return;
      var key = 'hobbies';
      el.innerHTML = (data[key] || [])
        .map(function (item) { return '<li>- ' + esc(item) + '</li>'; })
        .join('');
    }
    fillList('about-hobbies');

    var awardsEl = document.getElementById('about-awards');
    if (awardsEl) {
      awardsEl.innerHTML = (data.awards || [])
        .map(function (aw) {
          return (
            '<div class="editor-list-item" style="margin-bottom:0.45rem;">' +
            '<div style="color:var(--text-yellow);">' + esc(aw.title) + ' (' + esc(aw.year) + ')</div>' +
            '<p style="font-size:0.8rem; color:var(--text-muted); margin:0.15rem 0 0 0;">' + esc(aw.issuer) + ' — ' + esc(aw.description) + '</p>' +
            '</div>'
          );
        })
        .join('');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    SiteApp.data.load().then(renderAboutContent);
  });
})(window);
