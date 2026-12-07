/**
 * FlowState Auth — simple & reliable (file:// + http)
 */
var FlowAuth = (function () {
  'use strict';

  var PREFIX = '#fs=';

  function fileName() {
    var p = (location.pathname || '').replace(/\\/g, '/');
    var parts = p.split('/').filter(Boolean);
    var f = parts.length ? parts[parts.length - 1] : '';
    if (!f || f.indexOf('.htm') === -1) {
      var m = (location.href || '').match(/([^\/?#]+\.html)/i);
      if (m) f = m[1];
    }
    return (f || 'index.html').toLowerCase();
  }

  function inPages() {
    return /\/pages\//.test(location.pathname || '') || /\/pages\//.test(location.href || '');
  }

  function pathTo(name) {
    if (name === 'admin.html') return inPages() ? 'admin.html' : 'pages/admin.html';
    if (name === 'index.html') return inPages() ? '../index.html' : 'index.html';
    if (name === 'login.html') return inPages() ? '../login.html' : 'login.html';
    return inPages() ? '../' + name : name;
  }

  function encode(obj) {
    try {
      return btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
    } catch (e) {
      try { return btoa(JSON.stringify(obj)); } catch (e2) { return ''; }
    }
  }

  function decode(str) {
    try {
      return JSON.parse(decodeURIComponent(escape(atob(str))));
    } catch (e) {
      try { return JSON.parse(atob(str)); } catch (e2) { return null; }
    }
  }

  function readHash() {
    var h = location.hash || '';
    if (h.indexOf(PREFIX) !== 0) return null;
    var s = decode(h.slice(PREFIX.length));
    if (s && s.email && s.role && s.name) {
      try { FlowData.setSession(s); } catch (e) {}
      try {
        history.replaceState(null, '', location.href.split('#')[0]);
      } catch (e) {
        location.hash = '';
      }
      return s;
    }
    return null;
  }

  function session() {
    var fromHash = readHash();
    if (fromHash) return fromHash;
    try {
      var s = FlowData.getSession();
      if (s && s.email && s.role && s.name) return s;
    } catch (e) {}
    return null;
  }

  function save(user) {
    var s = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      joinDate: user.joinDate || ''
    };
    try { FlowData.setSession(s); } catch (e) {}
    return s;
  }

  function go(name, sess) {
    if (fileName() === name.toLowerCase()) return;
    var url = pathTo(name);
    if (sess && sess.email) url += PREFIX + encode(sess);
    location.replace(url);
  }

  function requireLogin(adminOnly) {
    if (fileName() === 'login.html') {
      var s0 = session();
      if (s0) go(s0.role === 'admin' ? 'admin.html' : 'index.html', s0);
      return s0;
    }
    var s = session();
    if (!s) {
      go('login.html');
      return null;
    }
    if (adminOnly && s.role !== 'admin') {
      go('index.html', s);
      return null;
    }
    return s;
  }

  function loginOk(user) {
    var s = save(user);
    go(user.role === 'admin' ? 'admin.html' : 'index.html', s);
  }

  function logout() {
    try { FlowData.logout(); } catch (e) {}
    try { localStorage.removeItem('flowstate_session'); } catch (e) {}
    go('login.html');
  }

  function stampLinks(s) {
    if (!s || !s.email) return;
    var token = PREFIX + encode(s);
    var list = document.querySelectorAll('a[href]');
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      var href = a.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#') continue;
      if (/^(https?:|mailto:|javascript:)/i.test(href)) continue;
      if (href.indexOf('login.html') !== -1) continue;
      if (a.getAttribute('data-action') === 'signout') continue;
      if (a.classList && a.classList.contains('no-stamp')) continue;
      a.setAttribute('href', href.split('#')[0] + token);
    }
  }

  // Global for inline onclick
  window.flowSignOut = function (e) {
    if (e) e.preventDefault();
    logout();
    return false;
  };

  return {
    fileName: fileName,
    session: session,
    requireLogin: requireLogin,
    loginOk: loginOk,
    logout: logout,
    stampLinks: stampLinks,
    go: go,
    pathTo: pathTo,
    isLogin: function () { return fileName() === 'login.html'; },
    isAdmin: function () { return fileName() === 'admin.html'; }
  };
})();
