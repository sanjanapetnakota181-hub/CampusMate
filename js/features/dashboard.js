function renderDashboard(container) {
    const today = getTodayISO();
    const day = getTodayDayName();
    const overall = getOverallAttendance();
    const firstName = state.profile.name.trim().split(/\s+/)[0] || "Student";

    const subjects = state.subjects.map(subject => ({
        subject,
        attendance: calcAttendance(subject.attended, subject.total, subject.threshold)
    }));

    const atRisk = subjects.filter(row => row.attendance.status === "danger").length;

    const pending = state.assignments
        .filter(task => !task.completed)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    const overdue = pending.filter(task => task.dueDate < today).length;

    const classes = state.timetable
        .filter(slot => slot.day === day)
        .sort((a, b) => a.start.localeCompare(b.start));

    const minutes = state.studySessions
        .filter(session => session.date === today)
        .reduce((sum, session) => sum + session.minutes, 0);

    const panel = "rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900";
    const muted = "text-xs text-slate-500 dark:text-slate-400";
    const link = "text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400";
    const rowStyle = "flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60";

    function statCard(title, value, detail, icon, color = "") {
        return `
            <div class="${panel}">
                <div class="flex items-center justify-between ${muted}">
                    <span>${title}</span>
                    <i data-lucide="${icon}" class="h-4 w-4 ${color}"></i>
                </div>
                <p class="mt-2 text-2xl font-bold ${color}">${value}</p>
                <p class="mt-1 ${muted}">${detail}</p>
            </div>
        `;
    }

    const classRows = classes.map(slot => {
        const subject = getSubjectById(slot.subjectId);

        return `
            <div class="${rowStyle}">
                <div>
                    <p class="text-sm font-semibold">${escapeHtml(subject?.name || "Class")}</p>
                    <p class="${muted}">
                        ${escapeHtml(slot.start)} – ${escapeHtml(slot.end)} · ${escapeHtml(slot.room || "Room TBD")}
                    </p>
                </div>
                ${subject ? `
                    <div class="flex gap-1" data-subject="${escapeHtml(subject.id)}">
                        <button data-mark="present" title="Mark present"
                            class="rounded-lg bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">P</button>
                        <button data-mark="absent" title="Mark absent"
                            class="rounded-lg bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-700">A</button>
                    </div>
                ` : ""}
            </div>
        `;
    }).join("");

    const taskRows = pending.slice(0, 4).map(task => {
        const subject = getSubjectById(task.subjectId);
        const due = getDueBadge(task.dueDate, task.completed);

        return `
            <div class="${rowStyle}">
                <button data-task="${escapeHtml(task.id)}" aria-label="Mark complete"
                    title="Mark complete" class="h-5 w-5 shrink-0 rounded border-2 border-slate-400">
                </button>
                <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-medium">${escapeHtml(task.title)}</p>
                    <p class="${muted}">
                        ${escapeHtml(subject?.code || "General")} · Due ${formatDateNice(task.dueDate)}
                    </p>
                </div>
                <span class="rounded-full px-2 py-1 text-xs ${due.cls}">${due.text}</span>
            </div>
        `;
    }).join("");

    const recoveryRows = subjects.slice(0, 5).map(({ subject, attendance }) => {
        const colors = getStatusColors(attendance.status);

        return `
            <div class="${rowStyle}">
                <span class="min-w-0 flex-1 truncate text-sm">${escapeHtml(subject.name)}</span>
                <span class="text-xs font-semibold ${colors.text}">${attendance.pct.toFixed(1)}%</span>
                <span class="rounded-full border px-2 py-1 text-xs ${colors.badge}">
                    ${attendance.shortLabel}
                </span>
            </div>
        `;
    }).join("");

    const dateLabel = new Date().toLocaleDateString("en-IN", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });

    const attendanceNote = atRisk
        ? `${atRisk} ${atRisk === 1 ? "subject is" : "subjects are"} below target attendance.`
        : "All your subjects are at or above their target attendance.";

    container.innerHTML = `
        <div class="space-y-6 fade-in">
            <section class="rounded-2xl bg-gradient-to-r from-brand-600 to-violet-600 p-6 text-white">
                <p class="text-xs text-indigo-100">${dateLabel}</p>
                <h2 class="mt-1 text-2xl font-bold">Hey, ${escapeHtml(firstName)}!</h2>
                <p class="mt-1 text-sm">${attendanceNote}</p>
                <div class="mt-4 flex gap-2">
                    <button onclick="switchTab('calculator')"
                        class="rounded-xl bg-white/20 px-4 py-2 text-sm">Bunk Calc</button>
                    <button onclick="switchTab('timer')"
                        class="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-brand-700">Study Now</button>
                </div>
            </section>

            <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
                ${statCard("Overall Attendance", `${overall.pct.toFixed(1)}%`,
                    `${overall.attended}/${overall.total} classes attended`,
                    "check-circle-2", getStatusColors(overall.status).text)}
                ${statCard("Subjects on Target", `${subjects.length - atRisk}/${subjects.length}`,
                    `${atRisk} below target`, "alert-triangle")}
                ${statCard("Pending Tasks", pending.length,
                    overdue ? `${overdue} overdue` : "No overdue tasks", "clipboard-list")}
                ${statCard("Studied Today", `${minutes}m`,
                    `${(minutes / 60).toFixed(1)} hrs focused`, "flame")}
            </div>

            <div class="grid gap-6 lg:grid-cols-5">
                <section class="${panel} lg:col-span-3">
                    <div class="mb-4 flex items-center justify-between">
                        <h3 class="font-semibold">Subject Attendance vs Target</h3>
                        <button class="${link}" onclick="switchTab('attendance')">Manage all</button>
                    </div>
                    <div class="relative h-72">
                        <canvas id="dash-attendance-chart"></canvas>
                    </div>
                </section>

                <section class="${panel} lg:col-span-2">
                    <div class="flex items-center justify-between">
                        <h3 class="font-semibold">Today's Classes</h3>
                        <button class="${link}" onclick="switchTab('timetable')">Full timetable</button>
                    </div>
                    <p class="mb-4 ${muted}">${day}</p>
                    <div class="space-y-2">
                        ${classRows || `<p class="${muted}">No classes scheduled today.</p>`}
                    </div>
                </section>
            </div>

            <div class="grid gap-6 lg:grid-cols-2">
                <section class="${panel}">
                    <div class="mb-4 flex items-center justify-between">
                        <h3 class="font-semibold">Upcoming Assignments</h3>
                        <button class="${link}" onclick="switchTab('assignments')">View all</button>
                    </div>
                    <div class="space-y-2">
                        ${taskRows || `<p class="${muted}">All caught up! No pending assignments.</p>`}
                    </div>
                </section>

                <section class="${panel}">
                    <div class="mb-4 flex items-center justify-between">
                        <h3 class="font-semibold">Bunk &amp; Recovery Snapshot</h3>
                        <button class="${link}" onclick="switchTab('calculator')">Calculator</button>
                    </div>
                    <div class="space-y-2">${recoveryRows}</div>
                </section>
            </div>
        </div>
    `;

    for (const button of container.querySelectorAll("[data-mark]")) {
        button.onclick = () => {
            const subjectId = button.closest("[data-subject]").dataset.subject;
            markAttendance(subjectId, button.dataset.mark === "present");
        };
    }

    for (const button of container.querySelectorAll("[data-task]")) {
        button.onclick = () => toggleAssignment(button.dataset.task);
    }

    drawDashboardChart(subjects);
}

function drawDashboardChart(subjects) {
    const canvas = document.getElementById("dash-attendance-chart");
    if (!canvas || !window.Chart || subjects.length === 0) return;

    const dark = state.theme === "dark";
    const textColor = dark ? "#94a3b8" : "#64748b";
    const gridColor = dark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.06)";
    const barColors = {
        safe: "#10b981",
        warning: "#f59e0b",
        danger: "#f43f5e"
    };

    chartInstances.dashAtt = new Chart(canvas, {
        type: "bar",
        data: {
            labels: subjects.map(({ subject }) => subject.code || subject.name.slice(0, 8)),
            datasets: [
                {
                    label: "Current %",
                    data: subjects.map(({ attendance }) => Number(attendance.pct.toFixed(1))),
                    backgroundColor: subjects.map(({ attendance }) => barColors[attendance.status]),
                    borderRadius: 8,
                    maxBarThickness: 42
                },
                {
                    type: "line",
                    label: "Target %",
                    data: subjects.map(({ subject }) => subject.threshold),
                    borderColor: "#6366f1",
                    backgroundColor: "#6366f1",
                    borderWidth: 2,
                    borderDash: [5, 4],
                    pointRadius: 4,
                    tension: 0.2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    min: 0,
                    max: 100,
                    grid: { color: gridColor },
                    ticks: { color: textColor, callback: value => `${value}%` }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: textColor }
                }
            },
            plugins: {
                legend: { labels: { color: textColor, boxWidth: 12 } },
                tooltip: {
                    callbacks: {
                        label: point => `${point.dataset.label}: ${point.parsed.y}%`
                    }
                }
            }
        }
    });
}