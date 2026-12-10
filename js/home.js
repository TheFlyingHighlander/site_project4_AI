/* ==========================================================================
   SITE 1101 — HOME PAGE CONTROLLER
   Populates profile & projects preview cleanly from data/data.json
   ========================================================================== */

(function (global) {
  'use strict';

  var SiteApp = global.SiteApp || (global.SiteApp = {});

  function configureSocialLink(el, url, label) {
    if (!el) return;
    if (SiteApp.data.isValidExternalUrl(url)) {
      el.href = url;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
      el.textContent = '[' + label + ']';
    } else {
      el.removeAttribute('href');
      el.setAttribute('aria-disabled', 'true');
      el.title = 'Set your ' + label + ' URL in data/data.json';
      el.textContent = '[' + label + ': data.json]';
      el.addEventListener('click', function (e) {
        e.preventDefault();
        if (SiteApp.state) {
          SiteApp.state.showToast('DATA.JSON', 'Set your ' + label + ' URL in data/data.json.', 0);
        }
      });
    }
  }

  function renderHome(data) {
    var profile = data.profile || {};
    var esc = SiteApp.data.escapeHtml;

    SiteApp.data.mountImageOrPlaceholder(
      document.getElementById('hero-avatar'),
      profile.profileImage,
      profile.name + ' profile',
      SiteApp.data.createPixelAvatarSvg()
    );

    var setText = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText('hero-name', profile.name || '[YOUR NAME]');
    setText('hero-role', profile.role || 'Student');
    setText('hero-university', profile.university || '[YOUR UNIVERSITY]');
    setText('hero-department', profile.department || '[YOUR DEPARTMENT]');
    setText('hero-bio', profile.bio || '[YOUR BIO]');
    setText('hero-slogan', '"' + (profile.slogan || '[YOUR PERSONAL SLOGAN]') + '"');

    var interestsEl = document.getElementById('hero-interests');
    if (interestsEl) {
      interestsEl.textContent = (Array.isArray(data.interests) ? data.interests : []).join(', ');
    }

    configureSocialLink(document.getElementById('link-github'), profile.github, 'GITHUB');
    configureSocialLink(document.getElementById('link-linkedin'), profile.linkedin, 'LINKEDIN');

    var questPreview = document.getElementById('home-quest-preview');
    if (questPreview && Array.isArray(data.projects)) {
      questPreview.innerHTML = data.projects
        .slice(0, 3)
        .map(function (proj) {
          return (
            '<div class="editor-list-item">' +
            '<div style="color:var(--text-yellow); font-weight:600;">' + esc(proj.title) + ' <span style="color:var(--text-muted); font-weight:400;">(' + esc(proj.year || '') + ')</span></div>' +
            '<p style="font-size:0.82rem; margin:0.25rem 0 0 0;">' + esc(proj.description) + '</p>' +
            '</div>'
          );
        })
        .join('');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    SiteApp.data.load().then(renderHome);
  });
})(window);
