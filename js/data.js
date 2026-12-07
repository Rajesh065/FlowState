/**
 * FlowState — Data Layer
 * Focus sessions, tasks, habits, energy logs, insights
 */

const FlowData = (function () {
  'use strict';

  const INSIGHTS = [
    { title: 'Protect your first 90 minutes', body: 'Most knowledge workers do their highest-quality deep work in the first 90 minutes after starting. Guard that window from meetings and messages.' },
    { title: 'Single-tasking beats multitasking', body: 'Switching between tasks can cost up to 40% of productive time. Batch similar work and protect long unbroken blocks.' },
    { title: 'Energy, not just time', body: 'Track when you feel sharpest. Schedule creative and complex work for those windows instead of forcing it later in the day.' },
    { title: 'The 2-minute rule', body: 'If a task takes less than two minutes, do it immediately. It prevents small items from cluttering your mental space.' },
    { title: 'Shutdown ritual', body: 'End your workday with a short review: what moved forward, what is next, and then consciously close the loops so your mind can rest.' },
    { title: 'Movement resets focus', body: 'A 5–10 minute walk or stretch between deep sessions improves subsequent concentration more than scrolling.' },
    { title: 'Notifications are optional', body: 'Turn off non-essential notifications during focus blocks. You are not a fire department; most messages can wait 50 minutes.' },
    { title: 'Progress over perfection', body: 'Showing up consistently for shorter sessions beats occasional heroic all-nighters. Streaks compound.' }
  ];

  const DEFAULT_TASKS = [
    { id: 't1', title: 'Finish project proposal draft', priority: 'high', done: false, createdAt: Date.now() - 86400000 },
    { id: 't2', title: 'Review design feedback', priority: 'high', done: false, createdAt: Date.now() - 80000000 },
    { id: 't3', title: 'Reply to mentor email', priority: 'medium', done: true, createdAt: Date.now() - 70000000 },
    { id: 't4', title: 'Update portfolio case study', priority: 'medium', done: false, createdAt: Date.now() - 60000000 },
    { id: 't5', title: 'Read 20 pages of Atomic Habits', priority: 'low', done: false, createdAt: Date.now() - 50000000 },
    { id: 't6', title: 'Plan next week priorities', priority: 'medium', done: false, createdAt: Date.now() - 40000000 },
    { id: 't7', title: 'Stretch / mobility routine', priority: 'low', done: true, createdAt: Date.now() - 30000000 }
  ];

  const DEFAULT_HABITS = [
    { id: 'h1', name: 'Morning focus block (90 min)', streak: 12, doneToday: true },
    { id: 'h2', name: 'No phone first 60 min', streak: 8, doneToday: true },
    { id: 'h3', name: 'Write 3 wins / lessons', streak: 5, doneToday: false },
    { id: 'h4', name: '10 min meditation', streak: 15, doneToday: true },
    { id: 'h5', name: 'Evening shutdown ritual', streak: 6, doneToday: false },
    { id: 'h6', name: 'Move body (walk/gym)', streak: 9, doneToday: true }
  ];

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem('flowstate_' + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem('flowstate_' + key, JSON.stringify(value));
    } catch (e) {}
  }

  return {
    INSIGHTS,

    getTasks() { return load('tasks', DEFAULT_TASKS); },
    saveTasks(list) { save('tasks', list); },
    addTask(task) {
      const list = this.getTasks();
      const item = { ...task, id: 't' + Date.now(), createdAt: Date.now(), done: false };
      list.unshift(item);
      this.saveTasks(list);
      return item;
    },
    toggleTask(id) {
      const list = this.getTasks().map(t => t.id === id ? { ...t, done: !t.done } : t);
      this.saveTasks(list);
      return list;
    },
    deleteTask(id) {
      const list = this.getTasks().filter(t => t.id !== id);
      this.saveTasks(list);
      return list;
    },

    getHabits() { return load('habits', DEFAULT_HABITS); },
    saveHabits(list) { save('habits', list); },
    toggleHabit(id) {
      const list = this.getHabits().map(h => {
        if (h.id !== id) return h;
        const done = !h.doneToday;
        return { ...h, doneToday: done, streak: done ? h.streak + (h.doneToday ? 0 : 0) : Math.max(0, h.streak - 1) };
      });
      // Simple streak logic for demo
      this.saveHabits(list);
      return list;
    },

    getFocusSessions() {
      return load('focusSessions', [
        { date: daysAgo(0), minutes: 135 },
        { date: daysAgo(1), minutes: 100 },
        { date: daysAgo(2), minutes: 160 },
        { date: daysAgo(3), minutes: 90 },
        { date: daysAgo(4), minutes: 120 },
        { date: daysAgo(5), minutes: 75 },
        { date: daysAgo(6), minutes: 145 },
        { date: daysAgo(7), minutes: 110 },
        { date: daysAgo(8), minutes: 95 },
        { date: daysAgo(9), minutes: 130 },
        { date: daysAgo(10), minutes: 80 },
        { date: daysAgo(11), minutes: 150 },
        { date: daysAgo(12), minutes: 105 },
        { date: daysAgo(13), minutes: 140 }
      ]);
    },
    addFocusSession(minutes) {
      const sessions = this.getFocusSessions();
      const today = new Date().toISOString().slice(0, 10);
      const existing = sessions.find(s => s.date === today);
      if (existing) existing.minutes += minutes;
      else sessions.unshift({ date: today, minutes });
      save('focusSessions', sessions);
    },

    getEnergyLogs() { return load('energyLogs', []); },
    logEnergy(score, mood) {
      const logs = this.getEnergyLogs();
      logs.unshift({ score, mood, at: Date.now() });
      save('energyLogs', logs.slice(0, 50));
    },

    getJournal() { return load('journal', [
      { id: 'j1', date: daysAgo(0), text: 'Solid morning block. Proposal outline is clearer. Need to protect afternoon from meetings.' },
      { id: 'j2', date: daysAgo(1), text: 'Felt scattered after lunch. Next time schedule a short walk before deep work.' }
    ]); },
    addJournal(text) {
      const list = this.getJournal();
      list.unshift({ id: 'j' + Date.now(), date: new Date().toISOString().slice(0, 10), text });
      save('journal', list);
      return list;
    },

    getProfile() {
      const session = this.getSession();
      if (session) {
        return {
          name: session.name,
          title: session.role === 'admin' ? 'Administrator' : ('Focus Streak • ' + (load('profile', {}).streak || 12) + ' days'),
          streak: load('profile', { streak: 12 }).streak || 12,
          totalFocusHours: load('profile', { totalFocusHours: 47 }).totalFocusHours || 47,
          joinDate: session.joinDate || '2025-09-01',
          role: session.role,
          email: session.email
        };
      }
      return load('profile', {
        name: 'Sam Rivera',
        title: 'Focus Streak • 12 days',
        streak: 12,
        totalFocusHours: 47,
        joinDate: '2025-09-01',
        role: 'user'
      });
    },
    saveProfile(p) { save('profile', p); },

    getSettings() {
      return load('settings', {
        theme: 'system',
        focusDuration: 50,
        shortBreak: 10,
        longBreak: 20,
        notifications: true,
        sound: true
      });
    },
    saveSettings(s) { save('settings', s); },

    // ========== AUTH ==========
    getUsers() {
      return load('users', [
        { id: 'u1', email: 'user@flowstate.app', password: 'user123', name: 'Sam Rivera', role: 'user', joinDate: '2025-09-01', status: 'active' },
        { id: 'u2', email: 'admin@flowstate.app', password: 'admin123', name: 'Alex Chen', role: 'admin', joinDate: '2025-06-15', status: 'active' },
        { id: 'u3', email: 'jordan@example.com', password: 'pass123', name: 'Jordan Lee', role: 'user', joinDate: '2025-11-02', status: 'active' },
        { id: 'u4', email: 'taylor@example.com', password: 'pass123', name: 'Taylor Kim', role: 'user', joinDate: '2025-10-20', status: 'inactive' }
      ]);
    },
    saveUsers(list) { save('users', list); },

    getSession() {
      return load('session', null);
    },
    setSession(user) {
      save('session', {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        joinDate: user.joinDate
      });
    },
    clearSession() {
      try { localStorage.removeItem('flowstate_session'); } catch (e) {}
    },

    login(email, password) {
      const users = this.getUsers();
      const user = users.find(u => u.email === email && u.password === password);
      if (!user) return { ok: false, message: 'Invalid email or password' };
      if (user.status === 'inactive') return { ok: false, message: 'Account is deactivated. Contact admin.' };
      this.setSession(user);
      return { ok: true, user };
    },

    signup({ email, password, name, role }) {
      const users = this.getUsers();
      if (users.some(u => u.email === email)) {
        return { ok: false, message: 'Email already registered' };
      }
      const user = {
        id: 'u' + Date.now(),
        email,
        password,
        name,
        role: role === 'admin' ? 'admin' : 'user',
        joinDate: new Date().toISOString().slice(0, 10),
        status: 'active'
      };
      users.push(user);
      this.saveUsers(users);
      this.setSession(user);
      return { ok: true, user };
    },

    logout() {
      this.clearSession();
    },

    // Admin helpers
    getAllUsers() {
      return this.getUsers().map(({ password, ...rest }) => rest); // never expose passwords
    },
    updateUserStatus(id, status) {
      const users = this.getUsers();
      const idx = users.findIndex(u => u.id === id);
      if (idx === -1) return false;
      users[idx].status = status;
      this.saveUsers(users);
      return true;
    },
    getAdminStats() {
      const users = this.getUsers();
      const sessions = this.getFocusSessions();
      const totalMinutes = sessions.reduce((s, x) => s + (x.minutes || 0), 0);
      return {
        totalUsers: users.length,
        activeUsers: users.filter(u => u.status === 'active').length,
        admins: users.filter(u => u.role === 'admin').length,
        totalFocusHours: Math.round(totalMinutes / 60),
        tasks: this.getTasks().length,
        habits: this.getHabits().length
      };
    }
  };

  function daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  }
})();
