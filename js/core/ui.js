let chartInstances = {};

function destroyCharts() {
    for (const chart of Object.values(chartInstances)) {
        try {
            chart.destroy();
        } catch {
            // Continue cleaning up the remaining charts.
        }
    }

    chartInstances = {};
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function getStatusColors(status) {
    if (status === "safe") {
        return {
            bar: "bg-emerald-500",
            text: "text-emerald-600 dark:text-emerald-400",
            badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
        };
    }

    if (status === "warning") {
        return {
            bar: "bg-amber-500",
            text: "text-amber-600 dark:text-amber-400",
            badge: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800"
        };
    }

    return {
        bar: "bg-rose-500",
        text: "text-rose-600 dark:text-rose-400",
        badge: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300 border-rose-200 dark:border-rose-800"
    };
}

function getInitials(name) {
    const fullName = (name || "").trim();

    if (!fullName) return "CM";

    const words = fullName.split(/\s+/).slice(0, 2);

    return words.map(word => word[0].toUpperCase()).join("");
}

function genId(prefix) {
    const time = Date.now().toString(36);
    const suffix = Math.random().toString(36).slice(2, 6);

    return `${prefix}-${time}-${suffix}`;
}

function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");

    if (!container) return;

    const colors = {
        info: "bg-slate-900 text-white dark:bg-white dark:text-slate-900",
        success: "bg-emerald-600 text-white",
        warning: "bg-amber-600 text-white",
        error: "bg-rose-600 text-white"
    };

    const toast = document.createElement("div");
    const color = colors[type] || colors.info;

    toast.className = `pointer-events-auto px-4 py-2.5 rounded-xl text-sm font-medium shadow-lg flex items-center gap-2 fade-in ${color}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.transition = "opacity 0.25s ease";
        toast.style.opacity = "0";

        setTimeout(() => toast.remove(), 250);
    }, 2600);
}

function openModal(html) {
    const root = document.getElementById("modal-root");

    if (!root) return;

    root.innerHTML = `
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto fade-in">
            ${html}
        </div>
    `;

    root.classList.remove("hidden");
    root.classList.add("flex");

    root.onclick = event => {
        if (event.target === root) closeModal();
    };

    if (window.lucide) {
        lucide.createIcons();
    }
}

function closeModal() {
    const root = document.getElementById("modal-root");

    if (!root) return;

    root.classList.add("hidden");
    root.classList.remove("flex");
    root.innerHTML = "";
}

function confirmDelete(title, message, onConfirm) {
    openModal(`
        <div class="p-6 space-y-4">
            <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/30 text-rose-600 flex items-center justify-center shrink-0">
                    <i data-lucide="alert-triangle" class="w-5 h-5"></i>
                </div>

                <div>
                    <h3 class="font-bold text-base">${escapeHtml(title)}</h3>

                    <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        ${escapeHtml(message)}
                    </p>
                </div>
            </div>

            <div class="flex justify-end gap-2 pt-2">
                <button type="button" id="cancel-delete"
                    class="px-4 py-2 rounded-xl text-sm font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700">
                    Cancel
                </button>

                <button type="button" id="confirm-delete"
                    class="px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white">
                    Confirm
                </button>
            </div>
        </div>
    `);

    const cancelButton = document.getElementById("cancel-delete");
    const confirmButton = document.getElementById("confirm-delete");

    if (cancelButton) {
        cancelButton.onclick = closeModal;
    }

    if (confirmButton) {
        confirmButton.onclick = () => {
            closeModal();

            if (typeof onConfirm === "function") {
                onConfirm();
            }
        };
    }
}
