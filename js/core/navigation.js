let activeTab = "dashboard";

function applyTheme() {
    const isDark = state.theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);

    const labels = document.querySelectorAll("#theme-label, .theme-label-mobile");
    for (const label of labels) {
        label.textContent = isDark ? "Light Mode" : "Dark Mode";
    }
}

function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();

    // Redraw the charts with the new theme colours.
    if (activeTab === "dashboard" || activeTab === "analytics") {
        renderCurrentView();
    }

    lucide.createIcons();
}

function toggleMobileMenu(show) {
    const drawer = document.getElementById("mobile-drawer");
    const overlay = document.getElementById("mobile-drawer-overlay");

    drawer.classList.toggle("-translate-x-full", !show);
    overlay.classList.toggle("hidden", !show);
}

function renderNavigation() {
    const menu = NAV_ITEMS.map(item => {
        const style = item.id === activeTab
            ? "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 font-semibold"
            : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100 font-medium";

        return `
            <button onclick="switchTab('${item.id}')"
                class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition ${style}">
                <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0"></i>
                <span class="truncate">${item.label}</span>
            </button>
        `;
    }).join("");

    document.getElementById("desktop-nav").innerHTML = menu;
    document.getElementById("mobile-nav").innerHTML = menu;

    const shortNames = {
        dashboard: "Home",
        calculator: "Bunk",
        assignments: "Tasks"
    };

    const bottomMenu = MOBILE_QUICK_TABS.map(id => {
        const item = NAV_ITEMS.find(tab => tab.id === id);
        const label = shortNames[id] || item.label;
        const color = id === activeTab
            ? "text-brand-600 dark:text-brand-400"
            : "text-slate-500 dark:text-slate-400";

        return `
            <button onclick="switchTab('${id}')"
                class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${color}">
                <i data-lucide="${item.icon}" class="w-5 h-5"></i>
                <span>${label}</span>
            </button>
        `;
    }).join("");

    document.getElementById("mobile-bottom-nav").innerHTML = bottomMenu;

    const profile = state.profile;
    document.getElementById("sidebar-avatar").textContent = getInitials(profile.name);
    document.getElementById("sidebar-name").textContent = profile.name;
    document.getElementById("sidebar-meta").textContent = profile.program;

    const page = NAV_ITEMS.find(item => item.id === activeTab);
    document.getElementById("page-title").textContent = page ? page.label : "CampusMate";
    document.getElementById("page-subtitle").textContent = page ? page.subtitle : "";
}

function switchTab(tabId) {
    activeTab = tabId;
    toggleMobileMenu(false);
    renderNavigation();
    renderCurrentView();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderCurrentView() {
    destroyCharts();
    const container = document.getElementById("main-content");

    switch (activeTab) {
        case "dashboard":
            renderDashboard(container);
            break;
        case "attendance":
            renderAttendance(container);
            break;
        case "calculator":
            renderCalculator(container);
            break;
        case "timetable":
            renderTimetable(container);
            break;
        case "assignments":
            renderAssignments(container);
            break;
        case "timer":
            renderTimer(container);
            break;
        case "analytics":
            renderAnalytics(container);
            break;
    }

    lucide.createIcons();
}