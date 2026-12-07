/**
 * FlowState — Utilities
 */

const FlowUtils = (function () {
  'use strict';

  function $(sel, ctx = document) { return ctx.querySelector(sel); }
  function $$(sel, ctx = document) { return Array.from(ctx.querySelectorAll(sel)); }

  function createEl(tag, props = {}, children = []) {
    const el = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => {
      if (k === 'className') el.className = v;
      else if (k === 'textContent') el.textContent = v;
      else if (k === 'innerHTML') el.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v);
    });
    children.forEach(c => {
      if (typeof c === 'string') el.appendChild(document.createTextNode(c));
      else if (c) el.appendChild(c);
    });
    return el;
  }

  function showToast(message, type = 'info', duration = 3200) {
    const container = $('#toastContainer');
    if (!container) return;
    const toast = createEl('div', { className: `toast ${type}`, textContent: message });
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  function getPreferredTheme() {
    const stored = FlowData.getSettings().theme;
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    const resolved = theme === 'system' ? getPreferredTheme() : theme;
    document.documentElement.setAttribute('data-theme', resolved);
    const sun = $('.sun-icon');
    const moon = $('.moon-icon');
    if (sun && moon) {
      sun.style.display = resolved === 'dark' ? 'none' : 'block';
      moon.style.display = resolved === 'dark' ? 'block' : 'none';
    }
  }

  function initTheme() {
    applyTheme(FlowData.getSettings().theme || 'system');
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (FlowData.getSettings().theme === 'system') applyTheme('system');
    });
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    const s = FlowData.getSettings();
    s.theme = next;
    FlowData.saveSettings(s);
    applyTheme(next);
    showToast(`Switched to ${next} mode`, 'info');
  }

  function setActiveNav() {
    const path = window.location.pathname;
    const page = path.includes('/pages/') ? path.split('/pages/')[1].replace('.html', '') : 'dashboard';
    $$('.nav-item').forEach(item => {
      item.classList.remove('active');
      const p = item.getAttribute('data-page');
      if ((page === 'dashboard' && p === 'dashboard') || (page !== 'dashboard' && p === page)) {
        item.classList.add('active');
      }
    });
  }

  function initSidebar() {
    const sidebar = $('#sidebar');
    const btn = $('#mobileMenuBtn');
    if (btn && sidebar) {
      btn.addEventListener('click', () => sidebar.classList.toggle('open'));
      document.addEventListener('click', (e) => {
        if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !btn.contains(e.target)) {
          sidebar.classList.remove('open');
        }
      });
    }
  }

  function initNotifications() {
    const btn = $('#notifBtn');
    const panel = $('#notifPanel');
    const mark = $('#markAllRead');
    const badge = $('#notifBadge');
    if (btn && panel) {
      btn.addEventListener('click', (e) => { e.stopPropagation(); panel.hidden = !panel.hidden; });
      document.addEventListener('click', (e) => {
        if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) panel.hidden = true;
      });
    }
    if (mark) {
      mark.addEventListener('click', () => {
        $$('.notif-item').forEach(i => i.classList.remove('unread'));
        if (badge) badge.style.display = 'none';
        showToast('All notifications marked as read', 'info');
      });
    }
  }

  function initGlobalSearch() {
    const input = $('#globalSearch');
    if (!input) return;
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = input.value.trim();
        if (q) showToast(`Searching “${q}”… (demo)`, 'info');
      }
    });
  }

  function formatMinutes(m) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    if (h === 0) return `${min}m`;
    return `${h}h ${min}m`;
  }

  function greeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }

  function requireAuth(options) {
    if (typeof FlowAuth !== 'undefined') {
      return FlowAuth.requireLogin(options && options.adminOnly);
    }
    return null;
  }

  function initSignOut() {
    var nodes = document.querySelectorAll('[data-action="signout"]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].onclick = function (e) {
        if (e) e.preventDefault();
        if (window.flowSignOut) window.flowSignOut(e);
        return false;
      };
    }
  }

  function updateUserUI(session) {
    if (!session) return;
    const nameEl = $('#userName');
    const avatarEl = $('#userAvatar');
    const levelEl = document.querySelector('.user-level');
    if (nameEl) nameEl.textContent = session.name;
    if (avatarEl) avatarEl.textContent = session.name.charAt(0).toUpperCase();
    if (levelEl) levelEl.textContent = session.role === 'admin' ? 'Administrator' : 'Member';
  }

  return {
    $, $$, createEl, showToast, getPreferredTheme, applyTheme, initTheme, toggleTheme,
    setActiveNav, initSidebar, initNotifications, initGlobalSearch, formatMinutes, greeting,
    requireAuth, initSignOut, updateUserUI
  };
})();
