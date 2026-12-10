/* ==========================================================================
   SITE 1101 — PROJECTS CONTROLLER (CLEAN EDITOR + PROGRESSIVE DECRYPT)
   Project cards, tag filters and the inspect modal
   ========================================================================== */

(function (global) {
  'use strict';

  var SiteApp = global.SiteApp || (global.SiteApp = {});
  var allProjects = [];
  var activeFilter = null;

  function openQuestModal(proj) {
    var backdrop = document.getElementById('quest-modal-backdrop');
    var titleEl = document.getElementById('modal-quest-title');
    var bodyEl = document.getElementById('modal-quest-body');
    if (!backdrop || !titleEl || !bodyEl) return;

    var esc = SiteApp.data.escapeHtml;
    var h = function (txt) { return txt || ''; };
    var hashCls = '';

    titleEl.textContent = h(proj.title);

    var githubHtml = SiteApp.data.isValidExternalUrl(proj.github)
      ? '<a class="px-btn px-btn--accent" href="' + esc(proj.github) + '" target="_blank" rel="noopener noreferrer">[OPEN GITHUB]</a>'
      : '<span style="color:var(--text-muted); font-size:0.78rem;">github: not linked</span>';

    bodyEl.innerHTML =
      '<div id="modal-quest-media" class="quest-card-media" style="margin-bottom:0.8rem; border:1px solid var(--border-subtle);"></div>' +
      '<p style="font-size:0.84rem;">year: ' + esc(proj.year || 'N/A') + ' | status: ' + esc(proj.status || 'Completed') + '</p>' +
      '<p' + hashCls + ' style="font-size:0.86rem;">' + esc(h(proj.description)) + '</p>' +
      (Array.isArray(proj.highlights) && proj.highlights.length
        ? '<ul style="margin:0.5rem 0 0.8rem 1.1rem; padding:0; font-size:0.82rem;">' +
          proj.highlights.map(function (hl) { return '<li' + hashCls + '>' + esc(h(hl)) + '</li>'; }).join('') +
          '</ul>'
        : '') +
      '<div class="btn-row">' + githubHtml + '</div>';

    SiteApp.data.mountImageOrPlaceholder(
      document.getElementById('modal-quest-media'),
      proj.image,
      proj.title,
      SiteApp.data.createProjectCartridgeSvg(proj.title)
    );

    backdrop.hidden = false;

    if (SiteApp.state && SiteApp.state.awardActionXp('quest:inspect:' + proj.id, 10)) {
      SiteApp.state.showToast('PROJECT INSPECTED', 'Reviewed ' + proj.title + '.', 10);
    }
  }

  function renderFilterBar(projects) {
    var filterBar = document.getElementById('project-filters');
    if (!filterBar) return;

    var tags = [];
    projects.forEach(function (p) {
      (p.technologies || []).forEach(function (t) {
        if (tags.indexOf(t) === -1) tags.push(t);
      });
    });

    filterBar.innerHTML = '';
    tags.forEach(function (tag) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'px-btn px-btn--sm' + (activeFilter === tag ? ' px-btn--accent' : '');
      btn.textContent = '[' + tag.toLowerCase() + ']';
      btn.addEventListener('click', function () {
        activeFilter = activeFilter === tag ? null : tag;   // click again to clear
          renderProjectsGrid(allProjects);
      });
      filterBar.appendChild(btn);
    });
  }

  function renderProjectsGrid(projects) {
    var grid = document.getElementById('projects-grid');
    if (!grid) return;

    var esc = SiteApp.data.escapeHtml;
    var h = function (txt) { return txt || ''; };
    var hashCls = '';

    var filtered = projects.filter(function (p) {
      if (!activeFilter) return true;
      return Array.isArray(p.technologies) && p.technologies.indexOf(activeFilter) !== -1;
    });

    if (!filtered.length) {
      grid.innerHTML = '<div class="code-block">No projects match "' + esc(activeFilter) + '".</div>';
      return;
    }

    grid.innerHTML = '';
    filtered.forEach(function (proj) {
      var card = document.createElement('article');
      card.className = 'quest-card';

      var hasGithub = SiteApp.data.isValidExternalUrl(proj.github);
      card.innerHTML =
        '<div class="quest-card-media"></div>' +
        '<div class="quest-body">' +
        '<div style="display:flex; justify-content:space-between; font-size:0.74rem; color:var(--text-muted);">' +
        '<span>' + esc(proj.questRank || 'PROJECT') + '</span>' +
        '<span>' + esc(proj.year || '2025') + '</span>' +
        '</div>' +
        '<h2 style="margin:0; font-size:0.96rem;">' + esc(h(proj.title)) + '</h2>' +
        '<p' + hashCls + ' style="font-size:0.83rem; margin:0; flex:1;">' + esc(h(proj.description)) + '</p>' +
        '<div class="btn-row" style="margin-top:0.35rem;">' +
        '<button type="button" class="px-btn px-btn--sm" data-inspect="' + esc(proj.id) + '">[inspect]</button>' +
        (hasGithub
          ? '<a class="px-btn px-btn--sm px-btn--accent" href="' + esc(proj.github) + '" target="_blank" rel="noopener noreferrer">[github]</a>'
          : '<span style="font-size:0.72rem; color:var(--text-muted);">no repo</span>') +
        '</div>' +
        '</div>';

      SiteApp.data.mountImageOrPlaceholder(
        card.querySelector('.quest-card-media'),
        proj.image,
        proj.title,
        SiteApp.data.createProjectCartridgeSvg(proj.title)
      );

      card.querySelector('[data-inspect]').addEventListener('click', function () {
        openQuestModal(proj);
      });

      grid.appendChild(card);
    });
  }

  function initModal() {
    var backdrop = document.getElementById('quest-modal-backdrop');
    var closeBtn = document.getElementById('modal-close-btn');
    if (!backdrop || !closeBtn) return;

    closeBtn.addEventListener('click', function () { backdrop.hidden = true; });
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) backdrop.hidden = true; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !backdrop.hidden) backdrop.hidden = true; });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initModal();
    SiteApp.data.load().then(function (data) {
      allProjects = Array.isArray(data.projects) ? data.projects : [];
      renderProjectsGrid(allProjects);

      global.addEventListener('site1101:statechange', function () {
        renderProjectsGrid(allProjects);
      });
    });
  });
})(window);
