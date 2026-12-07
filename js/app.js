/**
 * FlowState app bootstrap
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    if (typeof FlowAuth !== 'undefined' && FlowAuth.isLogin()) return;

    var adminOnly = typeof FlowAuth !== 'undefined' && FlowAuth.isAdmin();
    var session = FlowAuth.requireLogin(adminOnly);
    if (!session) return;

    if (typeof FlowUtils !== 'undefined') {
      FlowUtils.initTheme();
      var themeBtn = document.getElementById('themeToggle');
      if (themeBtn) {
        themeBtn.onclick = function () { FlowUtils.toggleTheme(); };
      }
      FlowUtils.setActiveNav();
      FlowUtils.initSidebar();
      FlowUtils.initNotifications();
      FlowUtils.initGlobalSearch();
      FlowUtils.updateUserUI(session);
    }

    addNavExtras(session);
    FlowAuth.stampLinks(session);
    bindSignOut();
  });

  function addNavExtras(session) {
    var nav = document.querySelector('.sidebar-nav');
    if (!nav) return;

    // Admin link
    if (session.role === 'admin' && !nav.querySelector('[data-page="admin"]')) {
      var a = document.createElement('a');
      a.href = FlowAuth.pathTo('admin.html');
      a.className = 'nav-item';
      a.setAttribute('data-page', 'admin');
      a.innerHTML = '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Admin Dashboard</span>';
      var first = nav.querySelector('.nav-item');
      if (first) nav.insertBefore(a, first);
      else nav.appendChild(a);
    }

    // Sign out — always present, uses global handler
    if (!nav.querySelector('[data-action="signout"]')) {
      var div = document.createElement('div');
      div.className = 'nav-divider';
      nav.appendChild(div);
      var out = document.createElement('a');
      out.href = '#';
      out.className = 'nav-item';
      out.setAttribute('data-action', 'signout');
      out.style.color = 'var(--color-danger)';
      out.innerHTML = '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg><span>Sign Out</span>';
      out.onclick = function (e) { return window.flowSignOut(e); };
      nav.appendChild(out);
    }
  }

  function bindSignOut() {
    var nodes = document.querySelectorAll('[data-action="signout"]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].onclick = function (e) { return window.flowSignOut(e); };
    }
  }
})();
