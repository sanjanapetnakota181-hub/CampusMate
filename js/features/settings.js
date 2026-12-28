function openSettingsModal() {
    const field = "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800";
    const label = "mb-1 block text-xs font-semibold";
    const button = "flex items-center justify-center gap-2 rounded-xl bg-slate-100 py-2 text-xs font-semibold hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700";
    const section = "space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800";
    const profile = state.profile;

    openModal(`
        <div class="space-y-5 p-6">
            <div class="flex items-center justify-between">
                <h3 class="text-lg font-bold">Settings &amp; Academic Data</h3>
                <button onclick="closeModal()" aria-label="Close settings" class="rounded-lg p-1">
                    <i data-lucide="x" class="h-5 w-5"></i>
                </button>
            </div>

            <form onsubmit="saveProfileSettings(event)" class="space-y-3">
                <div>
                    <label for="student-name" class="${label}">Student Name</label>
                    <input id="student-name" name="name" class="${field}"
                        value="${escapeHtml(profile.name)}" required>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label for="student-program" class="${label}">Program / Semester</label>
                        <input id="student-program" name="program" class="${field}"
                            value="${escapeHtml(profile.program)}">
                    </div>
                    <div>
                        <label for="attendance-target" class="${label}">Default Target %</label>
                        <input id="attendance-target" name="defaultThreshold" class="${field}"
                            type="number" min="50" max="100"
                            value="${Number(profile.defaultThreshold) || 75}">
                    </div>
                </div>

                <button type="submit"
                    class="w-full rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                    Save Profile
                </button>
            </form>

            <div class="${section}">
                <h4 class="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Export &amp; Backup
                </h4>

                <div class="grid grid-cols-2 gap-2">
                    <button onclick="exportDataJSON()" class="${button}">
                        <i data-lucide="file-json" class="h-4 w-4"></i> Export JSON
                    </button>
                    <button onclick="exportAttendanceCSV()" class="${button}">
                        <i data-lucide="file-spreadsheet" class="h-4 w-4"></i> Export CSV
                    </button>
                </div>

                <label class="${button} cursor-pointer border border-dashed border-slate-300">
                    <i data-lucide="upload" class="h-4 w-4"></i> Import JSON Backup
                    <input type="file" accept=".json,application/json"
                        onchange="importDataJSON(event)" class="sr-only">
                </label>
            </div>

            <div class="grid grid-cols-2 gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button onclick="resetDemoData()"
                    class="rounded-xl bg-amber-50 py-2 text-xs font-semibold text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">
                    Reset Demo
                </button>
                <button onclick="clearAcademicData()"
                    class="rounded-xl bg-rose-50 py-2 text-xs font-semibold text-rose-700 dark:bg-rose-900/20 dark:text-rose-300">
                    Clear All
                </button>
            </div>
        </div>
    `);
}

function saveProfileSettings(event) {
    event.preventDefault();

    const fields = event.currentTarget.elements;
    const target = Number(fields.defaultThreshold.value) || 75;

    state.profile.name = fields.namedItem("name").value.trim() || "Student";
    state.profile.program = fields.program.value.trim() || "College Student";
    state.profile.defaultThreshold = Math.min(100, Math.max(50, target));

    saveState();
    closeModal();
    renderNavigation();
    renderCurrentView();
    showToast("Profile saved!", "success");
}

function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportDataJSON() {
    const filename = `campusmate-backup-${getTodayISO()}.json`;
    const backup = JSON.stringify(state, null, 2);

    downloadFile(filename, backup, "application/json");
    showToast("Exported JSON backup", "success");
}

function exportAttendanceCSV() {
    const rows = [
        ["Code", "Subject", "Attended", "Total", "Current %", "Target %", "Recommendation"]
    ];

    for (const subject of state.subjects) {
        const result = calcAttendance(subject.attended, subject.total, subject.threshold);

        rows.push([
            subject.code,
            subject.name,
            subject.attended,
            subject.total,
            result.pct.toFixed(1),
            subject.threshold,
            result.shortLabel
        ]);
    }

    function csvCell(value) {
        const text = String(value ?? "").replace(/"/g, '""');
        return `"${text}"`;
    }

    const csv = rows.map(row => row.map(csvCell).join(",")).join("\r\n");
    downloadFile(`campusmate-attendance-${getTodayISO()}.csv`, csv, "text/csv");
    showToast("Exported attendance CSV", "success");
}

async function importDataJSON(event) {
    const input = event.currentTarget;
    const file = input.files[0];
    if (!file) return;

    let backup;

    try {
        backup = JSON.parse(await file.text());
        if (!Array.isArray(backup?.subjects)) throw new Error();

        const defaults = createSampleState();
        backup = { ...defaults, ...backup };
        backup.profile = { ...defaults.profile, ...backup.profile };
        backup.timerConfig = { ...defaults.timerConfig, ...backup.timerConfig };

        for (const key of ["subjects", "timetable", "assignments", "studySessions"]) {
            if (!Array.isArray(backup[key])) throw new Error();
        }
    } catch {
        input.value = "";
        showToast("Invalid JSON backup file", "error");
        return;
    }

    state = backup;
    saveState();
    applyTheme();
    closeModal();
    renderNavigation();
    renderCurrentView();
    showToast("Backup imported successfully!", "success");
}

function resetDemoData() {
    confirmDelete(
        "Reset to sample data?",
        "This will replace your current data with the CampusMate demo data.",
        () => {
            state = createSampleState();
            saveState();
            applyTheme();
            renderNavigation();
            renderCurrentView();
            showToast("Sample data restored", "info");
        }
    );
}

function clearAcademicData() {
    confirmDelete(
        "Clear all academic data?",
        "This permanently removes your subjects, timetable, assignments and study logs.",
        () => {
            state.subjects = [];
            state.timetable = [];
            state.assignments = [];
            state.studySessions = [];

            saveState();
            renderCurrentView();
            showToast("Academic data cleared", "info");
        }
    );
}