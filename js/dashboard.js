/**
 * FlowState — Dashboard
 */
(function () {
  'use strict';

  let focusChart = null;

  function renderPriorities() {
    const list = FlowUtils.$('#priorityTasks');
    if (!list) return;
    const tasks = FlowData.getTasks().filter(t => !t.done).slice(0, 5);
    list.innerHTML = '';
    if (!tasks.length) {
      list.innerHTML = '<li class="empty-state" style="padding:1rem;">All clear. Nice work.</li>';
      return;
    }
    tasks.forEach(t => {
      const li = document.createElement('li');
      li.className = 'task-item';
      li.innerHTML = `
        <button class="task-check" data-id="${t.id}" aria-label="Toggle"></button>
        <span class="task-title">${t.title}</span>
        <span class="task-priority priority-${t.priority}">${t.priority}</span>
      `;
      list.appendChild(li);
    });
    FlowUtils.$$('.task-check').forEach(btn => {
      btn.addEventListener('click', () => {
        FlowData.toggleTask(btn.dataset.id);
        renderPriorities();
        updateStats();
        FlowUtils.showToast('Task updated', 'success');
      });
    });
  }

  function renderHabits() {
    const box = FlowUtils.$('#habitsMini');
    if (!box) return;
    const habits = FlowData.getHabits();
    box.innerHTML = '';
    habits.forEach(h => {
      const row = document.createElement('div');
      row.className = 'habit-row';
      row.innerHTML = `
        <button class="habit-check ${h.doneToday ? 'done' : ''}" data-id="${h.id}">${h.doneToday ? '✓' : ''}</button>
        <span class="habit-name">${h.name}</span>
        <span class="habit-streak">${h.streak}d</span>
      `;
      box.appendChild(row);
    });
    FlowUtils.$$('.habit-check').forEach(btn => {
      btn.addEventListener('click', () => {
        FlowData.toggleHabit(btn.dataset.id);
        renderHabits();
        updateStats();
        FlowUtils.showToast('Habit updated', 'info');
      });
    });
  }

  function updateStats() {
    const tasks = FlowData.getTasks();
    const done = tasks.filter(t => t.done).length;
    const total = tasks.length;
    const el = FlowUtils.$('#tasksDone');
    if (el) el.innerHTML = `${done} <small>/ ${total}</small>`;

    const habits = FlowData.getHabits();
    const hDone = habits.filter(h => h.doneToday).length;
    const hEl = FlowUtils.$('#habitsDone');
    if (hEl) hEl.innerHTML = `${hDone} <small>/ ${habits.length}</small>`;

    const sessions = FlowData.getFocusSessions();
    const today = new Date().toISOString().slice(0, 10);
    const todayMin = sessions.find(s => s.date === today)?.minutes || 0;
    const focusEl = FlowUtils.$('#focusToday');
    if (focusEl) focusEl.textContent = FlowUtils.formatMinutes(todayMin);

    const streakEl = FlowUtils.$('#streakCount');
    if (streakEl) streakEl.textContent = `${FlowData.getProfile().streak} day streak`;
  }

  function buildFocusChart() {
    const canvas = FlowUtils.$('#focusChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const sessions = FlowData.getFocusSessions().slice(0, 14).reverse();
    const labels = sessions.map(s => {
      const d = new Date(s.date);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    });
    const data = sessions.map(s => Math.round((s.minutes / 60) * 10) / 10);

    if (focusChart) focusChart.destroy();

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const gridColor = isDark ? 'rgba(148,163,184,0.15)' : 'rgba(148,163,184,0.25)';
    const textColor = isDark ? '#94a3b8' : '#64748b';

    focusChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Hours',
          data,
          backgroundColor: 'rgba(99, 102, 241, 0.7)',
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark ? '#1e293b' : '#fff',
            titleColor: isDark ? '#f1f5f9' : '#0f172a',
            bodyColor: isDark ? '#cbd5e1' : '#475569',
            borderColor: isDark ? '#334155' : '#e2e8f0',
            borderWidth: 1,
            displayColors: false
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor, maxRotation: 0 } },
          y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: textColor } }
        }
      }
    });
  }

  function setupEnergyMood() {
    FlowUtils.$$('.energy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        FlowUtils.$$('.energy-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const score = Number(btn.dataset.score);
        FlowUtils.$('#energyScore').textContent = score.toFixed(1);
        FlowData.logEnergy(score, null);
        FlowUtils.showToast(`Energy logged: ${score}`, 'info');
      });
    });
    FlowUtils.$$('.mood-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        FlowUtils.$$('.mood-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        FlowData.logEnergy(null, btn.dataset.mood);
        FlowUtils.showToast(`Mood: ${btn.dataset.mood}`, 'info');
      });
    });
  }

  function rotateInsight() {
    const el = FlowUtils.$('#dailyInsight');
    if (!el) return;
    const tip = FlowData.INSIGHTS[Math.floor(Math.random() * FlowData.INSIGHTS.length)];
    el.innerHTML = `
      <div class="tip-icon">✨</div>
      <div class="tip-content">
        <h3>${tip.title}</h3>
        <p>${tip.body}</p>
      </div>
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!FlowUtils.$('#focusChart')) return;

    const greet = FlowUtils.$('#greetingText');
    if (greet) greet.textContent = `${FlowUtils.greeting()}, ${FlowData.getProfile().name.split(' ')[0]}`;

    updateStats();
    renderPriorities();
    renderHabits();
    buildFocusChart();
    setupEnergyMood();

    const refreshBtn = FlowUtils.$('#refreshInsightBtn');
    if (refreshBtn) refreshBtn.addEventListener('click', () => {
      rotateInsight();
      FlowUtils.showToast('Insight refreshed', 'info');
    });

    // theme chart refresh (debounced, no lag)
    var chartTimer = null;
    new MutationObserver(function () {
      clearTimeout(chartTimer);
      chartTimer = setTimeout(function () {
        if (document.getElementById('focusChart')) buildFocusChart();
      }, 120);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  });
})();
