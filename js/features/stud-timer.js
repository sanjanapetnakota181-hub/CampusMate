let timerRuntime = {
  mode: 'focus',
  running: false,
  secondsLeft: (state.timerConfig?.focus || 25) * 60,
  totalSeconds: (state.timerConfig?.focus || 25) * 60,
  subjectId: state.subjects[0]?.id || '',
  intervalId: null,
};

function playChime() {
  if (!state.timerConfig.sound) return;

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(0.001, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.6);
    });
  } catch (e) {}
}

function formatMMSS(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateHeaderTimerPill() {
  const pill = document.getElementById('header-timer-pill');
  const txt = document.getElementById('header-timer-text');

  if (!pill || !txt) return;

  if (timerRuntime.running) {
    pill.classList.remove('hidden');
    pill.classList.add('flex');
    txt.textContent = formatMMSS(timerRuntime.secondsLeft);
  } else {
    pill.classList.add('hidden');
    pill.classList.remove('flex');
  }
}

function renderTimer(el) {
  const radius = 110;
  const circumference = 2 * Math.PI * radius;
  const progress = timerRuntime.totalSeconds > 0
    ? timerRuntime.secondsLeft / timerRuntime.totalSeconds : 1;
  const dashOffset = circumference * (1 - progress);

  const modeColor = timerRuntime.mode === 'focus'
    ? '#6366f1'
    : timerRuntime.mode === 'short' ? '#10b981' : '#0ea5e9';

  const todaySessions = state.studySessions
    .filter(s => s.date === getTodayISO()).reverse();
  const todayMins = todaySessions.reduce((acc, s) => acc + s.minutes, 0);

  el.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 fade-in">
      <div class="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center">
        <div class="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 gap-1 mb-6">
          ${[
            { id: 'focus', label: 'Focus' },
            { id: 'short', label: 'Short Break' },
            { id: 'long', label: 'Long Break' },
          ].map(m => `
            <button onclick="setTimerMode('${m.id}')" class="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition ${timerRuntime.mode === m.id ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}">
              ${m.label}
            </button>
          `).join('')}
        </div>

        <div class="mb-6 flex items-center gap-2">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Studying:</span>
          <select onchange="timerRuntime.subjectId=this.value" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none">
            <option value="">General Study</option>
            ${state.subjects.map(s => `<option value="${s.id}" ${timerRuntime.subjectId === s.id ? 'selected' : ''}>${escapeHtml(s.code)} — ${escapeHtml(s.name)}</option>`).join('')}
          </select>
        </div>

        <div class="relative w-64 h-64 flex items-center justify-center">
          <svg class="w-full h-full" viewBox="0 0 260 260">
            <circle cx="130" cy="130" r="${radius}" fill="none" stroke="currentColor" stroke-width="12" class="text-slate-100 dark:text-slate-800" />
            <circle id="timer-ring-circle" class="timer-ring" cx="130" cy="130" r="${radius}" fill="none" stroke="${modeColor}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${circumference}" stroke-dashoffset="${dashOffset}" />
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center">
            <span id="timer-display" class="text-5xl font-extrabold tracking-tight tabular-nums">${formatMMSS(timerRuntime.secondsLeft)}</span>
            <span class="text-xs uppercase tracking-widest font-semibold text-slate-400 mt-1">${timerRuntime.mode === 'focus' ? 'Focus Time' : timerRuntime.mode === 'short' ? 'Short Break' : 'Long Break'}</span>
          </div>
        </div>

        <div class="flex items-center gap-3 mt-7">
          <button onclick="resetTimer()" class="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition" title="Reset timer">
            <i data-lucide="rotate-ccw" class="w-5 h-5"></i>
          </button>
          <button id="timer-toggle-btn" onclick="toggleTimer()" class="px-8 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm flex items-center gap-2 shadow-sm transition">
            <i data-lucide="${timerRuntime.running ? 'pause' : 'play'}" class="w-4 h-4"></i>
            <span>${timerRuntime.running ? 'Pause' : 'Start Focus'}</span>
          </button>
          <button onclick="completeTimerEarly()" class="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition" title="Finish & log now">
            <i data-lucide="check-circle" class="w-5 h-5"></i>
          </button>
        </div>

        <div class="w-full mt-8 pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-3 text-center">
          <div>
            <label class="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">Focus (min)</label>
            <input type="number" min="1" max="120" value="${state.timerConfig.focus}" onchange="updateTimerConfig('focus', this.value)" class="w-full text-center px-2 py-1.5 rounded-lg text-sm font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
          </div>
          <div>
            <label class="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">Short Break</label>
            <input type="number" min="1" max="30" value="${state.timerConfig.short}" onchange="updateTimerConfig('short', this.value)" class="w-full text-center px-2 py-1.5 rounded-lg text-sm font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
          </div>
          <div>
            <label class="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">Long Break</label>
            <input type="number" min="1" max="60" value="${state.timerConfig.long}" onchange="updateTimerConfig('long', this.value)" class="w-full text-center px-2 py-1.5 rounded-lg text-sm font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
          </div>
        </div>

        <label class="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">
          <input type="checkbox" ${state.timerConfig.sound ? 'checked' : ''} onchange="state.timerConfig.sound=this.checked; saveState();" class="rounded accent-brand-600" />
          <span>Play chime when session ends</span>
        </label>
      </div>

      <div class="lg:col-span-5 space-y-4">
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-xs font-medium text-slate-500 dark:text-slate-400">Today's Study Time</div>
              <div class="text-3xl font-bold mt-1 text-brand-600 dark:text-brand-400">${todayMins} min</div>
            </div>
            <div class="text-right">
              <div class="text-xs text-slate-500 dark:text-slate-400">Sessions</div>
              <div class="text-2xl font-bold mt-1">${todaySessions.length}</div>
            </div>
          </div>
          <button onclick="logManualStudy()" class="mt-4 w-full py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition">
            + Log 25m Offline Session
          </button>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h3 class="font-semibold text-sm mb-3">Recent Sessions</h3>
          ${state.studySessions.length === 0 ? `
            <p class="text-xs text-slate-400 py-6 text-center">Complete a focus session to see your log here.</p>
          ` : `
            <div class="space-y-2 max-h-80 overflow-y-auto pr-1">
              ${[...state.studySessions].reverse().slice(0, 12).map(s => {
                const sub = getSubjectById(s.subjectId);
                return `
                  <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs">
                    <div class="min-w-0">
                      <div class="font-semibold truncate">${escapeHtml(sub?.name || 'General Study')}</div>
                      <div class="text-slate-400">${formatDateNice(s.date)} • ${escapeHtml(s.label || 'Focus')}</div>
                    </div>
                    <span class="font-bold text-brand-600 dark:text-brand-400 shrink-0">${s.minutes}m</span>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

function setTimerMode(mode) {
  if (timerRuntime.intervalId) {
    clearInterval(timerRuntime.intervalId);
    timerRuntime.intervalId = null;
  }

  timerRuntime.running = false;
  timerRuntime.mode = mode;

  const mins = state.timerConfig[mode] || 25;
  timerRuntime.totalSeconds = mins * 60;
  timerRuntime.secondsLeft = mins * 60;

  updateHeaderTimerPill();
  renderCurrentView();
}

function toggleTimer() {
  if (timerRuntime.running) {
    clearInterval(timerRuntime.intervalId);
    timerRuntime.intervalId = null;
    timerRuntime.running = false;
  } else {
    if (timerRuntime.secondsLeft <= 0) {
      timerRuntime.secondsLeft = timerRuntime.totalSeconds;
    }

    timerRuntime.running = true;

    if (timerRuntime.intervalId) clearInterval(timerRuntime.intervalId);
    timerRuntime.intervalId = setInterval(tickTimer, 1000);
  }

  updateHeaderTimerPill();

  if (activeTab === 'timer') renderCurrentView();
}

function tickTimer() {
  timerRuntime.secondsLeft = Math.max(0, timerRuntime.secondsLeft - 1);
  updateHeaderTimerPill();

  const disp = document.getElementById('timer-display');
  const ring = document.getElementById('timer-ring-circle');

  if (disp) disp.textContent = formatMMSS(timerRuntime.secondsLeft);

  if (ring) {
    const c = 2 * Math.PI * 110;
    const p = timerRuntime.totalSeconds > 0
      ? timerRuntime.secondsLeft / timerRuntime.totalSeconds : 0;

    ring.setAttribute('stroke-dashoffset', c * (1 - p));
  }

  if (timerRuntime.secondsLeft <= 0) {
    finishTimerSession(false);
  }
}

function finishTimerSession(manualEarly) {
  if (timerRuntime.intervalId) {
    clearInterval(timerRuntime.intervalId);
    timerRuntime.intervalId = null;
  }

  timerRuntime.running = false;
  playChime();

  if (timerRuntime.mode === 'focus') {
    const elapsedSec = manualEarly
      ? timerRuntime.totalSeconds - timerRuntime.secondsLeft
      : timerRuntime.totalSeconds;

    const mins = Math.max(1, Math.round(elapsedSec / 60));

    state.studySessions.push({
      id: genId('ss'),
      date: getTodayISO(),
      minutes: mins,
      subjectId: timerRuntime.subjectId || '',
      label: 'Focus Session',
    });

    saveState();
    showToast(`Logged ${mins} min focus session!`, 'success');
  } else {
    showToast('Break finished! Ready for next focus session.', 'info');
  }

  timerRuntime.secondsLeft = timerRuntime.totalSeconds;
  updateHeaderTimerPill();

  if (activeTab === 'timer' || activeTab === 'dashboard' || activeTab === 'analytics') {
    renderCurrentView();
  }
}

function resetTimer() {
  if (timerRuntime.intervalId) {
    clearInterval(timerRuntime.intervalId);
    timerRuntime.intervalId = null;
  }

  timerRuntime.running = false;
  timerRuntime.secondsLeft = timerRuntime.totalSeconds;

  updateHeaderTimerPill();
  renderCurrentView();
}

function completeTimerEarly() {
  if (timerRuntime.mode === 'focus' && timerRuntime.secondsLeft === timerRuntime.totalSeconds) {
    logManualStudy();
    return;
  }

  finishTimerSession(true);
}

function logManualStudy() {
  const mins = Number(state.timerConfig.focus) || 25;

  state.studySessions.push({
    id: genId('ss'),
    date: getTodayISO(),
    minutes: mins,
    subjectId: timerRuntime.subjectId || '',
    label: 'Offline Log',
  });

  saveState();
  showToast(`Added ${mins} min to today's study log`, 'success');
  renderCurrentView();
}

function updateTimerConfig(key, val) {
  const n = Math.max(1, Math.min(120, Number(val) || 25));

  state.timerConfig[key] = n;
  saveState();

  if (!timerRuntime.running && timerRuntime.mode === key) {
    timerRuntime.totalSeconds = n * 60;
    timerRuntime.secondsLeft = n * 60;
  }

  renderCurrentView();
}