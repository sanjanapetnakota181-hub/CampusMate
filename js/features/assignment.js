// Assignment list, filters, completion and editing.

let assignmentFilter = 'all';
let assignmentSearch = '';
let assignmentSubjectFilter = 'all';

function renderAssignments(el) {
  const today = getTodayISO();
  const total = state.assignments.length;
  const done = state.assignments.filter(a => a.completed).length;
  const pending = total - done;
  const overdue = state.assignments.filter(a => !a.completed && a.dueDate < today).length;

  let filtered = [...state.assignments];
  if (assignmentFilter === 'pending') filtered = filtered.filter(a => !a.completed);
  else if (assignmentFilter === 'completed') filtered = filtered.filter(a => a.completed);
  else if (assignmentFilter === 'overdue') filtered = filtered.filter(a => !a.completed && a.dueDate < today);

  if (assignmentSubjectFilter !== 'all') {
    filtered = filtered.filter(a => a.subjectId === assignmentSubjectFilter);
  }

  if (assignmentSearch.trim()) {
    const q = assignmentSearch.trim().toLowerCase();
    filtered = filtered.filter(a => a.title.toLowerCase().includes(q) || (a.notes || '').toLowerCase().includes(q));
  }

  filtered.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return a.dueDate.localeCompare(b.dueDate);
  });

  const prioColors = {
    High: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
    Medium: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    Low: 'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
  };

  el.innerHTML = `
    <div class="space-y-6 fade-in">
      <!-- Stats Bar -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div class="text-xs text-slate-500 dark:text-slate-400">Total Tasks</div>
          <div class="text-2xl font-bold mt-1">${total}</div>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div class="text-xs text-slate-500 dark:text-slate-400">Pending</div>
          <div class="text-2xl font-bold text-brand-600 dark:text-brand-400 mt-1">${pending}</div>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div class="text-xs text-slate-500 dark:text-slate-400">Completed</div>
          <div class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">${done}</div>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <div class="text-xs text-slate-500 dark:text-slate-400">Overdue</div>
          <div class="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">${overdue}</div>
        </div>
      </div>

      <!-- Filters & Add -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-1.5">
          ${['all', 'pending', 'completed', 'overdue'].map(f => `
            <button onclick="assignmentFilter='${f}'; renderCurrentView();" class="px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${assignmentFilter === f ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}">
              ${f}
            </button>
          `).join('')}
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <input type="text" value="${escapeHtml(assignmentSearch)}" oninput="assignmentSearch=this.value; renderAssignmentsListOnly();" placeholder="Search tasks..."
            class="px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-brand-500 w-40 sm:w-48" />
          <select onchange="assignmentSubjectFilter=this.value; renderCurrentView();" class="px-2.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none">
            <option value="all" ${assignmentSubjectFilter === 'all' ? 'selected' : ''}>All Subjects</option>
            ${state.subjects.map(s => `<option value="${s.id}" ${assignmentSubjectFilter === s.id ? 'selected' : ''}>${escapeHtml(s.code)}</option>`).join('')}
          </select>
          <button onclick="openAssignmentModal()" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold flex items-center gap-1.5 transition shrink-0">
            <i data-lucide="plus" class="w-4 h-4"></i> Add Task
          </button>
        </div>
      </div>

      <!-- List -->
      <div id="assignments-list" class="space-y-3">
        ${buildAssignmentCardsHtml(filtered, prioColors)}
      </div>
    </div>
  `;
}

function buildAssignmentCardsHtml(list, prioColors) {
  if (list.length === 0) {
    return `<div class="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500 dark:text-slate-400">No assignments match your current filter.</div>`;
  }
  return list.map(a => {
    const sub = getSubjectById(a.subjectId);
    const due = getDueBadge(a.dueDate, a.completed);
    return `
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3.5 transition ${a.completed ? 'opacity-70' : ''}">
        <button onclick="toggleAssignment('${a.id}')" class="mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition ${a.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600 hover:border-brand-500'}">
          ${a.completed ? '<i data-lucide="check" class="w-3.5 h-3.5"></i>' : ''}
        </button>
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="font-semibold text-sm sm:text-base ${a.completed ? 'line-through text-slate-400' : ''}">${escapeHtml(a.title)}</h3>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ${prioColors[a.priority] || prioColors.Medium}">${a.priority}</span>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ${due.cls}">${due.text}</span>
          </div>
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
            ${sub ? `<span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full" style="background:${sub.color}"></span>${escapeHtml(sub.name)}</span>` : '<span>General</span>'}
            <span>Due: ${formatDateNice(a.dueDate)}</span>
          </div>
          ${a.notes ? `<p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5">${escapeHtml(a.notes)}</p>` : ''}
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button onclick="openAssignmentModal('${a.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
          </button>
          <button onclick="deleteAssignment('${a.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function renderAssignmentsListOnly() {
  const today = getTodayISO();
  let filtered = [...state.assignments];
  if (assignmentFilter === 'pending') filtered = filtered.filter(a => !a.completed);
  else if (assignmentFilter === 'completed') filtered = filtered.filter(a => a.completed);
  else if (assignmentFilter === 'overdue') filtered = filtered.filter(a => !a.completed && a.dueDate < today);
  if (assignmentSubjectFilter !== 'all') filtered = filtered.filter(a => a.subjectId === assignmentSubjectFilter);
  if (assignmentSearch.trim()) {
    const q = assignmentSearch.trim().toLowerCase();
    filtered = filtered.filter(a => a.title.toLowerCase().includes(q) || (a.notes || '').toLowerCase().includes(q));
  }
  const prioColors = {
    High: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
    Medium: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    Low: 'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
  };
  const container = document.getElementById('assignments-list');
  if (container) {
    container.innerHTML = buildAssignmentCardsHtml(filtered, prioColors);
    lucide.createIcons();
  }
}

function toggleAssignment(id) {
  const a = state.assignments.find(x => x.id === id);
  if (!a) return;
  a.completed = !a.completed;
  saveState();
  showToast(a.completed ? 'Assignment marked complete!' : 'Marked pending', a.completed ? 'success' : 'info');
  renderCurrentView();
}

function deleteAssignment(id) {
  state.assignments = state.assignments.filter(x => x.id !== id);
  saveState();
  showToast('Assignment deleted', 'info');
  renderCurrentView();
}

function openAssignmentModal(editId = null) {
  const existing = editId ? state.assignments.find(a => a.id === editId) : null;
  openModal(`
    <form onsubmit="submitAssignmentForm(event, '${editId || ''}')" class="p-6 space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="font-bold text-lg">${existing ? 'Edit Assignment' : 'New Assignment'}</h3>
        <button type="button" onclick="closeModal()" class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <div>
        <label class="block text-xs font-semibold mb-1">Title</label>
        <input name="title" required value="${escapeHtml(existing?.title || '')}" placeholder="e.g., Lab Record 4 — Sorting Algorithms"
          class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-brand-500" />
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold mb-1">Due Date</label>
          <input name="dueDate" type="date" required value="${existing?.dueDate || addDaysISO(3)}"
            class="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Priority</label>
          <select name="priority" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm">
            ${['High', 'Medium', 'Low'].map(p => `<option value="${p}" ${(existing?.priority || 'Medium') === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
      </div>
      <div>
        <label class="block text-xs font-semibold mb-1">Subject</label>
        <select name="subjectId" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm">
          <option value="">General</option>
          ${state.subjects.map(s => `<option value="${s.id}" ${existing?.subjectId === s.id ? 'selected' : ''}>${escapeHtml(s.code)} — ${escapeHtml(s.name)}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="block text-xs font-semibold mb-1">Notes</label>
        <textarea name="notes" rows="2" placeholder="Optional instructions or submission portal..."
          class="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-brand-500">${escapeHtml(existing?.notes || '')}</textarea>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl text-sm font-medium bg-slate-100 dark:bg-slate-800">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded-xl text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white">${existing ? 'Save Changes' : 'Add Task'}</button>
      </div>
    </form>
  `);
}

function submitAssignmentForm(e, editId) {
  e.preventDefault();
  const f = e.target;
  const data = {
    title: f.title.value.trim(),
    dueDate: f.dueDate.value,
    priority: f.priority.value,
    subjectId: f.subjectId.value,
    notes: f.notes.value.trim(),
  };
  if (editId) {
    const a = state.assignments.find(x => x.id === editId);
    if (a) Object.assign(a, data);
    showToast('Assignment updated', 'success');
  } else {
    state.assignments.push({ id: genId('asg'), ...data, completed: false });
    showToast('Assignment added!', 'success');
  }
  saveState();
  closeModal();
  renderCurrentView();
}
