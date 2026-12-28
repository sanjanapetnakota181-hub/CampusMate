let selectedTimetableDay = DAYS.includes(getTodayDayName()) ? getTodayDayName() : 'Monday';
function renderTimetable(el) {
    const today = getTodayDayName();
    el.innerHTML = `
        <div class="space-y-6 fade-in">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
                <div>
                    <h2 class="text-lg font-bold">Weekly Timetable</h2>
                    <p class="text-xs text-slate-500 dark:text-slate-400">
                        ${DAYS.includes(today) ? `Today is <strong class="text-brand-600 dark:text-brand-400">${today}</strong> -highlighted below.` : 'Today is Sunday (Weekend) - enjoy your rest!'}
                    </p>
                </div>
                <button onclick="openTimetableModal()" class="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition shrink-0">
                    <i data-lucide="plus" class="w-4 h-4"></i> Add Class
                </button>
            </div>
            <div class="flex lg:hidden gap-2 overflow-x-auto no-scrollbar pb-1">
                ${DAYS.map(day => {
                    const isToday = day === today;
                    const active = day === selectedTimetableDay;
                    return `
                       <button onclick="selectedTimetableDay='${day}'; renderCurrentView();" class="px-4 py-2 rounded-xl text-xs font-semibold shrink-0 border transition ${active ? 'bg-brand-600 text-white border-brand-600' : isToday ? 'bg-brand-50 text-brand-700 border-brand-300 dark:bg-brand-900/30 dark:text-brand-300 dark:border-brand-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'}">
                            ${day.slice(0,3)}${isToday ? ' •' : ''}
                        </button>
                    `;
                }).join('')}
            </div>
            <div class="lg:hidden space-y-3">
                ${renderDayColumnCards(selectedTimetableDay, selectedTimetableDay === today)}
            </div>
            <div class="lg:hidden space-y-3">
                ${renderDayColumnCards(selectedTimetableDay, selectedTimetableDay === today)}
            </div>
            <div class="hidden lg:grid grid-cols-3 xl:grid-cols-6 gap-3.5">
                ${DAYS.map(day => {
                    const isToday = day === today;
                    return `
                    <div class="rounded-2xl border p-3.5 flex flex-col gap-3 ${isToday ? 'bg-brand-50/50 dark:bg-brand-950/30 border-brand-300 dark:border-brand-700 ring-1 ring-brand-200 dark:ring-brand-800' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'}">
                        <div class="flex items-center justify-between pb-2 border-b ${isToday ? 'border-brand-200 dark:border-brand-800' : 'border-slate-100 dark:border-slate-800'}">
                            <span class="font-bold text-sm ${isToday ? 'text-brand-700 dark:text-brank-300' : ''}">${day}</span>
                            ${isToday ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-600 text-white">Today</span>' : ''}
                        </div>
                        <div class="space-y-2.5 flex-1">
                            ${renderDayColumnCards(day, isToday)}
                        </div>
                    </div>
                `;
            }).join('')}
            </div>
        </div>
    `;
}
function renderDayColumnCards(day, isToday){
    const slots = state.timetable.filter(t => t.day === day).sort((a, b) => a.start.localeCompare(b.start));
    if (slots.length === 0){
        return `<div class="py-6 text-center text-xs text-slate-400">No classes</div>`;

    }
    return slots.map(slot => {
        const sub = getSubjectById(slot.subjectId);
        const color = sub?.color || '#6366f1';
        return `
            <div class="group relative p-3 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs hover:shadow-sm transition" style=:border-left: 4px solid ${color}">
                <div class="flex items-start justify-between gap-1">
                    <div class="text-xs font-bold text-slate-500 dark:text-slate-400">${slot.start} - ${slot.end}</div>
                    <button onclick="deleteTimetableSlot('${slot.id}')" class="opacity-0 group-hover:opacity-100 lg:opacity-0 sm:opacity-100 p-0.5 rounded text-slate-400 hover:text-rose-500 transition" title="Remove">
                        <i data-lucide="x" class="w-3.5 h-3.5"></i>
                    </button>
                </div>
                <div class="font-semibold text-sm mt-1 leading-snug">${escapeHtml(sub?.name || slot.customName || 'Class')}</div>
                <div class="flex flex-wrap items-center gap-1.5 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 font-medium">${escapeHtml(slot.room || 'TBD')}</span>
                    <span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700">${escapeHtml(slot.type || 'Lecture')}</span>
                </div>
            </div>
        `;
    }).join('');
}
function deleteTimetableSlot(id) {
    state.timetable = state.timetable.filter(t => t.id !== id);
    saveState();
    showToast('Class removed from timetable', 'info');
    renderCurrentView();
}
function openTimetableModal(){
    const today = DAYS.includes(getTodayDayName()) ? getTodayDayName() : 'Monday';
    openTimetableModal(`
        <form onsubmit="submitTimetableForm(event)" class="p-6 space-y-4">
            <div class="flex items-center justify-between">
                <h3 class="font-bold text-lg">Add Class to Timetable</h3>
                <button type="button" onclick="closeModal()" class="p-1 rounded-lg hover:bg-slate-800"><i data-lucide="x" class="w-5 h-5></i></button>
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-xs font-semibold mb-1">Day</label>
                    <select name="day" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm">
                        ${DAYS.map(d => `<option value="${d}" ${d === today ? 'selected' : ''}>${d}</option>`).join('')}
                    </select>
                </div>
                <div>
                    <label class="block text-xs font-semibold mb-1">Type</label>
                    <select name="type" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm">
                        <option value="Lecture">Lecture</option>
                        <option value="Lab">Lab</option>
                        <option value="Tutorial">Tutorial</option>
                    </select>
                </div>
            </div>
            <div>
            <label class="block text-xs font-semibold mb-1">Subjects</label>
            <select name="subjectId" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm">
                ${state.subjects.map(s => `<option value="${s.id}">${escapeHtml(s.code)} — ${escapeHtml(s.name)}</option>`).join('')}
            </select>
        </div>
        <div class="grid grid-cols-2 gap-3">
            <div>
                <label class="block text-xs font-semibold mb-1">Start Time</label>
                <input name="start" type="time" required value="09:00" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-sm" />
            </div>
            <div>
                <label class="block text-xs font-semibold mb-1">End Time</label>
                <input name="end" type="time" required value="10:00" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm" />
            </div>
        </div>
        <div>
            <label class="block text-xs font-semibold mb-1">Room / Lab</label>
            <input name="room" placeholder="e.g., LH-204 or CS Lab 2" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl text-sm font-medium bg-slate-100 dark:bg-slate-800">Cancel</button>
            <button type="submit" class="px-5 py-2 rounded-xl text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white">Add Class</button>
        </div>
    </form>
  `);
}
function submitTimetableForm(e){
    e.preventDefault();
    const f = e.target;
    state.timetable.push({
        id: genId('tt'),
        day: f.day.value,
        type: f.type.value,
        subjectId: f.subjectId.value,
        start: f.start.value,
        end: f.end.value,
        room: f.room.value.trim() || 'TBD',
    });
    selectedTimetableDay = f.day.value;
    saveState();
    closeModal();
    showToast('Close added to timetable', 'success');
    renderCurrentView();
}