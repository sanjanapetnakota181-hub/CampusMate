
function getTodayDayName() {
    let day = new Date().getDay();

    if (day === 0) {
        return "Sunday";
    }

    return DAYS[day - 1];
}

function getTodayISO() {
    let date = new Date();

    let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, "0");
    let day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function addDaysISO(days) {
    let date = new Date();
    date.setDate(date.getDate() + days);

    let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, "0");
    let day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getDayISOWithOffset(mondayOffset) {
    let date = new Date();
    let day = date.getDay();
    let diff;

    if (day === 0) {
        diff = -6;
    } else {
        diff = 1 - day;
    }

    date.setDate(date.getDate() + diff + mondayOffset);

    let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, "0");
    let dayNumber = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${dayNumber}`;
}

function formatDateNice(iso) {
    if (!iso) {
        return "No date";
    }

    let [y, m, d] = iso.split("-").map(Number);
    let date = new Date(y, m - 1, d);

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short"
    });
}

function getDueBadge(iso, completed) {
    if (completed) {
        return {
            text: "Completed",
            cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
        };
    }

    let today = new Date();
    today.setHours(0, 0, 0, 0);

    let [y, m, d] = iso.split("-").map(Number);
    let due = new Date(y, m - 1, d);

    let days = Math.round((due - today) / 86400000);

    if (days < 0) {
        return {
            text: "Overdue " + Math.abs(days) + "d",
            cls: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300"
        };
    }

    if (days === 0 || days === 1) {
        return {
            text: days === 0 ? "Due today" : "Due tomorrow",
            cls: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
        };
    }

    if (days <= 3) {
        return {
            text: days + "d left",
            cls: "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
        };
    }

    return {
        text: days + "d left",
        cls: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
    };
}
