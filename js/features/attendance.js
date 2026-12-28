let expandedPredictorId = null;

function renderAttendance(container) {
    const overall = getOverallAttendance();
    const panel = "rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900";
    const muted = "text-xs text-slate-500 dark:text-slate-400";
    const cards = state.subjects.map(subject => {
        const result = calcAttendance(subject.attended, subject.total, subject.threshold);
        const colors = getStatusColors(result.status);
        const open = expandedPredictorId === subject.id;
        const color = SUBJECT_COLORS.includes(subject.color) ? subject.color : SUBJECT_COLORS[0];

        return `
            <article data-subject="${escapeHtml(subject.id)}" class="${panel} space-y-3">
                <div class="flex items-start justify-between gap-2">
                    <div>
                        <h3 class="font-semibold">
                            <span style="color:${color}">●</span> ${escapeHtml(subject.name)}
                        </h3>
                        <p class="${muted}">${escapeHtml(subject.code)} · Target ${result.target}%</p>
                    </div>
                    <div class="flex gap-2 text-xs">
                        <button data-action="edit">Edit</button>
                        <button data-action="delete" class="text-rose-600">Delete</button>
                    </div>
                </div>
                <div class="flex items-baseline justify-between">
                    <strong class="text-2xl ${colors.text}">${result.pct.toFixed(1)}%</strong>
                    <span class="${muted}">${result.attended} / ${result.total} classes</span>
                </div>
                <div class="relative h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div class="h-full ${colors.bar}" style="width:${result.pct}%"></div>
                    <div class="absolute inset-y-0 w-px bg-current" style="left:${result.target}%"></div>
                </div>
                <p class="rounded-xl border p-2 text-xs ${colors.badge}">${result.message}</p>
                <div class="grid grid-cols-2 gap-2 text-sm text-white">
                    <button data-action="present" class="rounded-xl bg-emerald-600 py-2">Attended</button>
                    <button data-action="absent" class="rounded-xl bg-rose-600 py-2">Missed</button>
                </div>
                <div class="flex justify-between text-xs text-brand-600 dark:text-brand-400">
                    <button data-action="predict">${open ? "Hide predictor" : "Predict future %"}</button>
                    <button data-action="calculator">Open in calculator</button>
                </div>
                ${open ? `
                    <div class="grid gap-2 rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-800">
                        <label>Attend next <output data-count="attend">3</output>
                            <input data-slider="attend" type="range" min="0" max="15" value="3">
                        </label>
                        <label>Miss next <output data-count="miss">0</output>
                            <input data-slider="miss" type="range" min="0" max="10" value="0">
                        </label>
                        <p data-prediction></p>
                    </div>
                ` : ""}
            </article>
        `;
    }).join("");

    container.innerHTML = `
        <div class="space-y-5 fade-in">
            <section class="${panel} flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 class="text-lg font-bold">Overall Attendance: ${overall.pct.toFixed(1)}%</h2>
                    <p class="${muted}">${overall.attended} of ${overall.total} classes attended across ${state.subjects.length} subjects.</p>
                    <p class="text-sm ${getStatusColors(overall.status).text}">${overall.message}</p>
                </div>
                <button onclick="openSubjectModal()" class="rounded-xl bg-brand-600 px-4 py-2 text-white">Add Subject</button>
            </section>
            <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                ${cards || '<p class="text-sm">Add your first subject to start tracking attendance.</p>'}
            </div>
        </div>
    `;

    for (const card of container.querySelectorAll("[data-subject]")) {
        const id = card.dataset.subject;
        const subject = getSubjectById(id);
        card.querySelector('[data-action="edit"]').onclick = () => openSubjectModal(id);
        card.querySelector('[data-action="delete"]').onclick = () => {
            confirmDelete("Delete subject?", `Remove ${subject.name} and its timetable slots?`, () => deleteSubject(id));
        };
        card.querySelector('[data-action="present"]').onclick = () => markAttendance(id, true);
        card.querySelector('[data-action="absent"]').onclick = () => markAttendance(id, false);
        card.querySelector('[data-action="calculator"]').onclick = () => loadSubjectInCalculator(id);
        card.querySelector('[data-action="predict"]').onclick = () => {
            expandedPredictorId = expandedPredictorId === id ? null : id;
            renderCurrentView();
        };

        if (expandedPredictorId === id) {
            card.oninput = () => updateCardPrediction(card, subject);
            updateCardPrediction(card, subject);
        }
    }
}

function updateCardPrediction(card, subject) {
    const attend = Number(card.querySelector('[data-slider="attend"]').value);
    const miss = Number(card.querySelector('[data-slider="miss"]').value);
    card.querySelector('[data-count="attend"]').textContent = attend;
    card.querySelector('[data-count="miss"]').textContent = miss;

    const current = calcAttendance(subject.attended, subject.total, subject.threshold);
    const predicted = calcAttendance(current.attended + attend, current.total + attend + miss, current.target);
    const change = predicted.pct - current.pct;
    const sign = change >= 0 ? "+" : "";
    card.querySelector("[data-prediction]").textContent =
        `Predicted: ${predicted.pct.toFixed(1)}% (${sign}${change.toFixed(1)} points) · ${predicted.shortLabel}`;
}

function markAttendance(id, present) {
    const subject = getSubjectById(id);
    if (!subject) return;

    subject.total = Number(subject.total) + 1;
    if (present) subject.attended = Number(subject.attended) + 1;
    saveState();
    showToast(`${subject.code || subject.name}: marked ${present ? "present" : "absent"}`, present ? "success" : "warning");
    renderCurrentView();
}

function loadSubjectInCalculator(id) {
    const subject = getSubjectById(id);
    if (!subject) return;

    calcState = {
        sourceId: id,
        attended: subject.attended,
        total: subject.total,
        threshold: subject.threshold,
        simAttend: 0,
        simMiss: 0
    };
    switchTab("calculator");
}

function deleteSubject(id) {
    state.subjects = state.subjects.filter(subject => subject.id !== id);
    state.timetable = state.timetable.filter(slot => slot.subjectId !== id);
    for (const task of state.assignments) {
        if (task.subjectId === id) task.subjectId = "";
    }
    if (expandedPredictorId === id) expandedPredictorId = null;
    saveState();
    showToast("Subject deleted", "info");
    renderCurrentView();
}

function openSubjectModal(editId = null) {
    const subject = getSubjectById(editId);
    const color = subject?.color || SUBJECT_COLORS[state.subjects.length % SUBJECT_COLORS.length];
    const field = "mt-1 block w-full rounded-xl border bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800";
    const title = subject ? "Edit Subject" : "Add Subject";

    openModal(`
        <form id="subject-form" class="space-y-4 p-6 text-sm">
            <h3 class="text-lg font-bold">${title}</h3>
            <label class="block">Subject name
                <input name="name" required value="${escapeHtml(subject?.name)}" class="${field}">
            </label>
            <div class="grid grid-cols-2 gap-3">
                <label>Code
                    <input name="code" value="${escapeHtml(subject?.code)}" class="${field}">
                </label>
                <label>Target %
                    <input name="threshold" type="number" min="50" max="100" required
                        value="${Number(subject?.threshold ?? state.profile.defaultThreshold) || 75}" class="${field}">
                </label>
                <label>Attended classes
                    <input name="attended" type="number" min="0" required value="${Number(subject?.attended) || 0}" class="${field}">
                </label>
                <label>Total classes
                    <input name="total" type="number" min="0" required value="${Number(subject?.total) || 0}" class="${field}">
                </label>
            </div>
            <fieldset>
                <legend class="mb-2">Colour tag</legend>
                <div class="flex flex-wrap gap-2">
                    ${SUBJECT_COLORS.map(value => `
                        <label>
                            <input type="radio" name="color" value="${value}" aria-label="${value}"
                                ${value === color ? "checked" : ""} class="peer sr-only">
                            <span style="background:${value}" class="block h-7 w-7 cursor-pointer rounded-full peer-checked:ring-2 peer-checked:ring-brand-500 peer-checked:ring-offset-2"></span>
                        </label>
                    `).join("")}
                </div>
            </fieldset>
            <div class="flex justify-end gap-3">
                <button type="button" onclick="closeModal()">Cancel</button>
                <button class="rounded-xl bg-brand-600 px-4 py-2 text-white">${subject ? "Save Changes" : "Add Subject"}</button>
            </div>
        </form>
    `);

    document.getElementById("subject-form").onsubmit = event => submitSubjectForm(event, editId);
}

function submitSubjectForm(event, editId) {
    event.preventDefault();
    const fields = event.currentTarget.elements;
    const name = fields.namedItem("name").value.trim();
    if (!name) {
        showToast("Enter a subject name", "warning");
        return;
    }

    const total = Number(fields.total.value);
    const details = {
        name,
        code: fields.code.value.trim() || name.slice(0, 5).toUpperCase(),
        threshold: Number(fields.threshold.value),
        total,
        attended: Math.min(total, Number(fields.attended.value)),
        color: fields.color.value || SUBJECT_COLORS[0]
    };

    if (editId) {
        Object.assign(getSubjectById(editId), details);
    } else {
        state.subjects.push({ id: genId("sub"), ...details });
    }

    saveState();
    closeModal();
    renderCurrentView();
    showToast(editId ? "Subject updated" : "Subject added", "success");
}