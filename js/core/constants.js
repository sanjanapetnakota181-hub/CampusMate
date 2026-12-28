const STORAGE_KEY = "campusmate_data_v1";

const DAYS = [
    "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday"
];

const DAY_SHORT = [
    "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"
];

const SUBJECT_COLORS = [
    "#6366f1", "#0ea5e9", "#10b981", "#f59e0b",
    "#ec4899", "#8b5cf6", "#14b8a6", "#f97316"
];

// Sidebar menu
const NAV_ITEMS = [
    {
        id: "dashboard",
        label: "Dashboard",
        icon: "layout-dashboard",
        subtitle: "Attendance, classes and deadlines"
    },
    {
        id: "attendance",
        label: "Attendance",
        icon: "check-circle-2",
        subtitle: "Track your attendance"
    },
    {
        id: "calculator",
        label: "Bunk Calculator",
        icon: "calculator",
        subtitle: "Check how many classes you can bunk"
    },
    {
        id: "timetable",
        label: "Timetable",
        icon: "calendar-days",
        subtitle: "Weekly class schedule"
    },
    {
        id: "assignments",
        label: "Assignments",
        icon: "clipboard-list",
        subtitle: "Manage your assignments"
    },
    {
        id: "timer",
        label: "Study Timer",
        icon: "timer",
        subtitle: "Track your study time"
    },
    {
        id: "analytics",
        label: "Analytics",
        icon: "bar-chart-3",
        subtitle: "Check your progress"
    }
];

const MOBILE_QUICK_TABS = [
    "dashboard",
    "attendance",
    "calculator",
    "timetable",
    "assignments"
];