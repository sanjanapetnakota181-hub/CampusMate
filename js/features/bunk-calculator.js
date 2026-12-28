
let calcState = {
    sourceId: 'custom',
    total: 30,
    attended: 24,
    threshold: 75,
    simAttend: 0,
    simMiss: 0
};

function renderCalculator(el) {
    const res = calcAttendance(calcState.attended, calcState.total, calcState.threshold);
    const col = getStatusColors(res.status);

    const simRes = calcAttendance(
        Number(calcState.attended) + Number(calcState.simAttend),
        Number(calcState.total) + Number(calcState.simAttend) + Number(calcState.simMiss),
        calcState.threshold
    );

    const simCol = getStatusColors(simRes.status);

    el.innerHTML = `
        <div class="space-y-6 fade-in">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div class="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                            <h2 class="text-lg font-bold">Smart Attendance Calculator</h2>
                            <p class="text-xs text-slate-500 dark:text-slate-400">Load any subject or enter custom class counts</p>
                        </div>

                        <select onchange="handleCalcSourceChange(this.value)"
                            class="px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-brand-500">
                            <option value="custom" ${calcState.sourceId === 'custom' ? 'selected' : ''}>Custom input</option>
                            ${state.subjects.map(s => `
                                <option value="${s.id}" ${calcState.sourceId === s.id ? 'selected' : ''}>
                                    ${escapeHtml(s.code)} — ${escapeHtml(s.name)}
                                </option>
                            `).join('')}
                        </select>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Total Classes</label>
                            <input id="calc-total" type="number" min="0"
                                value="${calcState.total}"
                                oninput="updateCalcInput('total', this.value)"
                                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-base outline-none focus:ring-2 focus:ring-brand-500">
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Attended Classes</label>
                            <input id="calc-attended" type="number" min="0"
                                value="${calcState.attended}"
                                oninput="updateCalcInput('attended', this.value)"
                                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-base outline-none focus:ring-2 focus:ring-brand-500">
                        </div>
                    </div>

                    <div>
                        <div class="flex items-center justify-between mb-2">
                            <label class="text-xs font-semibold text-slate-600 dark:text-slate-300">Required Attendance</label>
                            <span id="calc-target-label" class="text-xs font-bold text-brand-600 dark:text-brand-400">${calcState.threshold}%</span>
                        </div>

                        <div class="grid grid-cols-4 gap-2 mb-3">
                            ${[75, 80, 85, 90].map(pct => `
                                <button onclick="setCalcThreshold(${pct})"
                                    class="py-2 rounded-xl text-xs font-semibold border transition ${Number(calcState.threshold) === pct
                                        ? 'bg-brand-600 text-white border-brand-600'
                                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-brand-400'}">
                                    ${pct}%
                                </button>
                            `).join('')}
                        </div>

                        <input id="calc-threshold-range" type="range" min="50" max="95"
                            step="1" value="${calcState.threshold}"
                            oninput="setCalcThreshold(this.value)" class="w-full">
                    </div>

                    <div class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                        <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Future Attendance Simulator
                        </div>

                        <div>
                            <div class="flex justify-between text-xs mb-1">
                                <span>If I attend next</span>
                                <strong id="sim-attend-lbl">${calcState.simAttend} classes</strong>
                            </div>
                            <input type="range" min="0" max="20"
                                value="${calcState.simAttend}"
                                oninput="updateCalcSim('simAttend', this.value)" class="w-full">
                        </div>

                        <div>
                            <div class="flex justify-between text-xs mb-1">
                                <span>If I miss next</span>
                                <strong id="sim-miss-lbl">${calcState.simMiss} classes</strong>
                            </div>
                            <input type="range" min="0" max="15"
                                value="${calcState.simMiss}"
                                oninput="updateCalcSim('simMiss', this.value)" class="w-full">
                        </div>
                    </div>
                </div>

                <div class="lg:col-span-6 space-y-4">
                    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center text-center">
                        <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Current Attendance
                        </div>

                        <div id="calc-result-pct" class="text-5xl font-extrabold mt-2 tracking-tight ${col.text}">
                            ${res.pct.toFixed(1)}%
                        </div>

                        <span id="calc-result-badge" class="mt-3 px-3 py-1 rounded-full text-xs font-semibold border ${col.badge}">
                            ${res.status === 'danger' ? 'Below required attendance' : res.status === 'warning' ? 'Right near threshold' : 'Above required attendance'}
                        </span>

                        <div class="w-full mt-5">
                            <div class="relative h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div id="calc-result-bar" class="h-full rounded-full transition-all duration-300 ${col.bar}"
                                    style="width:${Math.min(100, res.pct)}%">
                                </div>
                                <div id="calc-target-line" class="absolute top-0 bottom-0 w-0.5 bg-slate-900 dark:bg-white"
                                    style="left:${calcState.threshold}%">
                                </div>
                            </div>

                            <div class="flex justify-between text-[11px] text-slate-400 mt-1">
                                <span>0%</span>
                                <span>Target ${calcState.threshold}%</span>
                                <span>100%</span>
                            </div>
                        </div>

                        <p id="calc-result-msg" class="mt-4 text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200">
                            ${res.message}
                        </p>
                    </div>

                    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                        <div class="flex items-center justify-between">
                            <div>
                                <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    Projected After Simulation
                                </div>
                                <div id="calc-sim-sub" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    ${Number(calcState.attended) + Number(calcState.simAttend)} / ${Number(calcState.total) + Number(calcState.simAttend) + Number(calcState.simMiss)} classes
                                </div>
                            </div>

                            <div class="text-right">
                                <div id="calc-sim-pct" class="text-2xl font-bold ${simCol.text}">
                                    ${simRes.pct.toFixed(1)}%
                                </div>
                                <div id="calc-sim-badge" class="text-[11px] font-semibold ${simCol.text}">
                                    ${simRes.shortLabel}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div class="p-5 border-b border-slate-200 dark:border-slate-800">
                    <h3 class="font-semibold text-base">Every Subject at a Glance</h3>
                    <p class="text-xs text-slate-500 dark:text-slate-400">
                        Live bunk and recovery calculations using each subject's custom threshold
                    </p>
                </div>

                <div class="overflow-x-auto">
                    <table class="w-full text-sm text-left">
                        <thead class="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400">
                            <tr>
                                <th class="px-5 py-3 font-semibold">Subject</th>
                                <th class="px-4 py-3 font-semibold text-center">Classes</th>
                                <th class="px-4 py-3 font-semibold text-center">Target</th>
                                <th class="px-4 py-3 font-semibold text-center">Current</th>
                                <th class="px-5 py-3 font-semibold">Recommendation</th>
                                <th class="px-4 py-3 font-semibold text-right">Action</th>
                            </tr>
                        </thead>

                        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                            ${state.subjects.map(sub => {
                                const r = calcAttendance(sub.attended, sub.total, sub.threshold);
                                const c = getStatusColors(r.status);

                                return `
                                    <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                        <td class="px-5 py-3.5 font-medium">
                                            <div class="flex items-center gap-2.5">
                                                <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${sub.color}"></span>
                                                <div>
                                                    <div class="font-semibold">${escapeHtml(sub.name)}</div>
                                                    <div class="text-xs text-slate-400">${escapeHtml(sub.code)}</div>
                                                </div>
                                            </div>
                                        </td>

                                        <td class="px-4 py-3.5 text-center font-medium">${sub.attended}/${sub.total}</td>
                                        <td class="px-4 py-3.5 text-center">${sub.threshold}%</td>
                                        <td class="px-4 py-3.5 text-center font-bold ${c.text}">${r.pct.toFixed(1)}%</td>

                                        <td class="px-5 py-3.5 text-xs font-medium">
                                            <span class="px-2.5 py-1 rounded-full border ${c.badge}">
                                                ${r.shortLabel}
                                            </span>
                                        </td>

                                        <td class="px-4 py-3.5 text-right">
                                            <button onclick="loadSubjectInCalculator('${sub.id}')"
                                                class="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
                                                Load
                                            </button>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

function handleCalcSourceChange(val) {
    calcState.sourceId = val;

    if (val !== 'custom') {
        const sub = getSubjectById(val);

        if (sub) {
            calcState.total = sub.total;
            calcState.attended = sub.attended;
            calcState.threshold = sub.threshold;
        }
    }

    calcState.simAttend = 0;
    calcState.simMiss = 0;
    renderCurrentView();
}

function updateCalcInput(field, val) {
    calcState.sourceId = 'custom';
    calcState[field] = Math.max(0, Number(val) || 0);

    if (field === 'total' && calcState.attended > calcState.total) {
        calcState.attended = calcState.total;

        const attEl = document.getElementById('calc-attended');
        if (attEl) attEl.value = calcState.attended;
    }

    updateCalculatorOutputsOnly();
}

function setCalcThreshold(val) {
    calcState.threshold = Math.min(99, Math.max(50, Number(val) || 75));
    renderCurrentView();
}

function updateCalcSim(field, val) {
    calcState[field] = Number(val) || 0;
    updateCalculatorOutputsOnly();
}

function updateCalculatorOutputsOnly() {
    const res = calcAttendance(calcState.attended, calcState.total, calcState.threshold);
    const col = getStatusColors(res.status);

    const pctEl = document.getElementById('calc-result-pct');

    if (pctEl) {
        pctEl.textContent = `${res.pct.toFixed(1)}%`;
        pctEl.className = `text-5xl font-extrabold mt-2 tracking-tight ${col.text}`;
    }

    const badgeEl = document.getElementById('calc-result-badge');

    if (badgeEl) {
        badgeEl.textContent = res.status === 'danger'
            ? 'Below required attendance'
            : res.status === 'warning'
                ? 'Right near threshold'
                : 'Above required attendance';

        badgeEl.className = `mt-3 px-3 py-1 rounded-full text-xs font-semibold border ${col.badge}`;
    }

    const barEl = document.getElementById('calc-result-bar');

    if (barEl) {
        barEl.style.width = `${Math.min(100, res.pct)}%`;
        barEl.className = `h-full rounded-full transition-all duration-300 ${col.bar}`;
    }

    const msgEl = document.getElementById('calc-result-msg');
    if (msgEl) msgEl.textContent = res.message;

    const simA = Number(calcState.attended) + Number(calcState.simAttend);
    const simT = Number(calcState.total) + Number(calcState.simAttend) + Number(calcState.simMiss);

    const simRes = calcAttendance(simA, simT, calcState.threshold);
    const simCol = getStatusColors(simRes.status);

    const saLbl = document.getElementById('sim-attend-lbl');
    const smLbl = document.getElementById('sim-miss-lbl');

    if (saLbl) saLbl.textContent = `${calcState.simAttend} classes`;
    if (smLbl) smLbl.textContent = `${calcState.simMiss} classes`;

    const simSub = document.getElementById('calc-sim-sub');
    const simPct = document.getElementById('calc-sim-pct');
    const simBadge = document.getElementById('calc-sim-badge');

    if (simSub) simSub.textContent = `${simA} / ${simT} classes`;

    if (simPct) {
        simPct.textContent = `${simRes.pct.toFixed(1)}%`;
        simPct.className = `text-2xl font-bold ${simCol.text}`;
    }

    if (simBadge) {
        simBadge.textContent = simRes.shortLabel;
        simBadge.className = `text-[11px] font-semibold ${simCol.text}`;
    }
}
