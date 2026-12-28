function renderAnalytics(el){
    const overall = getOverallAttendance();
    const totalAsg = state.assignments.length;
    const doneAsg = state.assignments.filter(a => a.completed).length;
    const asgRate = totalAsg > 0 ? (doneAsg / totalAsg) * 100 : 0;
    const weekDates = Array.from({ length: 7 }, (_, i) => getDayISOWithoffset(i));
    const weekMinutes = weekDates.map(d => state.studySessions.filter(s => s.date === d).reduce((a, b) => a + b.minutes, 0));
    const totalWeekMins = weekMinutes.reduce((a, b) => a + b, 0);
    el.innerHTML = `
    <div class="space-y-6 fade-in">
      <!-- KPI Strip -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div class="text-xs text-slate-500 dark:text-slate-400">Overall Attendance</div>
          <div class="text-2xl font-bold mt-1">${overall.pct.toFixed(1)}%</div>
          <div class="text-xs text-slate-400 mt-0.5">${overall.attended}/${overall.total} total classes</div>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div class="text-xs text-slate-500 dark:text-slate-400">Completion Rate</div>
          <div class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">${asgRate.toFixed(0)}%</div>
          <div class="text-xs text-slate-400 mt-0.5">${doneAsg} of ${totalAsg} assignments</div>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div class="text-xs text-slate-500 dark:text-slate-400">Weekly Study</div>
          <div class="text-2xl font-bold text-brand-600 dark:text-brand-400 mt-1">${(totalWeekMins / 60).toFixed(1)}h</div>
          <div class="text-xs text-slate-400 mt-0.5">${totalWeekMins} minutes this week</div>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div class="text-xs text-slate-500 dark:text-slate-400">Sessions Logged</div>
          <div class="text-2xl font-bold mt-1">${state.studySessions.length}</div>
          <div class="text-xs text-slate-400 mt-0.5">Avg ${state.studySessions.length ? Math.round(state.studySessions.reduce((a,b)=>a+b.minutes,0)/state.studySessions.length) : 0}m/session</div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h3 class="font-semibold text-base mb-1">Weekly Study Activity</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Minutes focused each day (Mon – Sun)</p>
          <div class="relative h-64">
            <canvas id="chart-study-weekly"></canvas>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h3 class="font-semibold text-base mb-1">Assignment Status</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Completed vs pending vs overdue tasks</p>
          <div class="relative h-64">
            <canvas id="chart-assignments-donut"></canvas>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-2">
          <h3 class="font-semibold text-base mb-1">Safe Bunks / Recovery Margin</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Positive bars = classes you can miss • Negative bars = classes you must attend</p>
          <div class="relative h-64">
            <canvas id="chart-bunk-margin"></canvas>
          </div>
        </div>
      </div>
    </div>
  `;

  if (!window.Chart) return;
  const isDark = state.theme === 'dark';
  const gridColor = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.06)';
  const textColor = isDark ? '#94a3b8' : '#64748b';

  // Study weekly chart
  const studyCanvas = document.getElementById('chart-study-weekly');
  if (studyCanvas) {
    chartInstances.studyWeekly = new Chart(studyCanvas, {
      type: 'bar',
      data: {
        labels: DAY_SHORT,
        datasets: [{
          label: 'Minutes Studied',
          data: weekMinutes,
          backgroundColor: '#6366f1',
          borderRadius: 8,
          maxBarThickness: 38,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: textColor } },
          x: { grid: { display: false }, ticks: { color: textColor } },
        },
        plugins: { legend: { display: false } },
      },
    });
  }

  // Assignments donut
  const today = getTodayISO();
  const doneCnt = state.assignments.filter(a => a.completed).length;
  const overdueCnt = state.assignments.filter(a => !a.completed && a.dueDate < today).length;
  const pendingCnt = state.assignments.filter(a => !a.completed && a.dueDate >= today).length;

  const asgCanvas = document.getElementById('chart-assignments-donut');
  if (asgCanvas) {
    chartInstances.asgDonut = new Chart(asgCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Completed', 'Pending', 'Overdue'],
        datasets: [{
          data: [doneCnt, pendingCnt, overdueCnt],
          backgroundColor: ['#10b981', '#6366f1', '#f43f5e'],
          borderWidth: 0,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: { position: 'bottom', labels: { color: textColor, padding: 16 } },
        },
      },
    });
  }

  // Bunk margin horizontal bar
  const marginCanvas = document.getElementById('chart-bunk-margin');
  if (marginCanvas && state.subjects.length > 0) {
    const margins = state.subjects.map(s => {
      const m = calcAttendance(s.attended, s.total, s.threshold).margin;
      return Number.isFinite(m) ? m : 0;
    });
    chartInstances.bunkMargin = new Chart(marginCanvas, {
      type: 'bar',
      data: {
        labels: state.subjects.map(s => `${s.code} (${s.threshold}%)`),
        datasets: [{
          label: 'Class Margin',
          data: margins,
          backgroundColor: margins.map(m => m > 0 ? '#10b981' : m === 0 ? '#f59e0b' : '#f43f5e'),
          borderRadius: 6,
        }],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { color: gridColor }, ticks: { color: textColor, stepSize: 1 } },
          y: { grid: { display: false }, ticks: { color: textColor } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => ctx.parsed.x >= 0 ? `Can miss ${ctx.parsed.x} classes` : `Attend next ${Math.abs(ctx.parsed.x)} classes`,
            },
          },
        },
      },
    });
  }
}
