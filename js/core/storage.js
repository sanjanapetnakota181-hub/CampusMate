
function createSampleState() {
    return {
        theme: "light",

        profile: {
            name: "Aarav Sharma",
            program: "B.Tech CSE • Sem 5",
            defaultThreshold: 75
        },

        subjects: [
            {
                id: "sub-dsa", name: "Data Structures & Algorithms", code: "CS301",
                attended: 24, total: 30, threshold: 75, color: "#6366f1"
            },
            {
                id: "sub-dbms", name: "Database Management Systems", code: "CS302",
                attended: 19, total: 24, threshold: 75, color: "#0ea5e9"
            },
            {
                id: "sub-os", name: "Operating Systems", code: "CS303",
                attended: 16, total: 24, threshold: 75, color: "#f59e0b"
            },
            {
                id: "sub-cn", name: "Computer Networks", code: "CS304",
                attended: 20, total: 24, threshold: 80, color: "#10b981"
            },
            {
                id: "sub-se", name: "Software Engineering", code: "CS305",
                attended: 15, total: 18, threshold: 75, color: "#8b5cf6"
            },
            {
                id: "sub-lab", name: "DBMS & OS Lab", code: "CS306L",
                attended: 10, total: 11, threshold: 85, color: "#ec4899"
            }
        ],

        timetable: [
            { id: "tt-1", day: "Monday", subjectId: "sub-dsa", start: "09:00", end: "10:00", room: "LH-204", type: "Lecture" },
            { id: "tt-2", day: "Monday", subjectId: "sub-dbms", start: "10:15", end: "11:15", room: "LH-204", type: "Lecture" },
            { id: "tt-3", day: "Monday", subjectId: "sub-lab", start: "14:00", end: "16:00", room: "CS Lab 2", type: "Lab" },
            { id: "tt-4", day: "Tuesday", subjectId: "sub-os", start: "09:00", end: "10:00", room: "LH-301", type: "Lecture" },
            { id: "tt-5", day: "Tuesday", subjectId: "sub-cn", start: "10:15", end: "11:15", room: "LH-301", type: "Lecture" },
            { id: "tt-6", day: "Tuesday", subjectId: "sub-dsa", start: "11:30", end: "12:30", room: "LH-204", type: "Tutorial" },
            { id: "tt-7", day: "Wednesday", subjectId: "sub-dbms", start: "09:00", end: "10:00", room: "LH-204", type: "Lecture" },
            { id: "tt-8", day: "Wednesday", subjectId: "sub-se", start: "11:30", end: "12:30", room: "LH-105", type: "Lecture" },
            { id: "tt-9", day: "Thursday", subjectId: "sub-dsa", start: "09:00", end: "10:00", room: "LH-204", type: "Lecture" },
            { id: "tt-10", day: "Thursday", subjectId: "sub-os", start: "10:15", end: "11:15", room: "LH-301", type: "Lecture" },
            { id: "tt-11", day: "Thursday", subjectId: "sub-cn", start: "14:00", end: "15:00", room: "LH-302", type: "Lecture" },
            { id: "tt-12", day: "Friday", subjectId: "sub-se", start: "09:00", end: "10:00", room: "LH-105", type: "Lecture" },
            { id: "tt-13", day: "Friday", subjectId: "sub-dbms", start: "10:15", end: "11:15", room: "LH-204", type: "Lecture" },
            { id: "tt-14", day: "Friday", subjectId: "sub-lab", start: "14:00", end: "16:00", room: "CS Lab 1", type: "Lab" },
            { id: "tt-15", day: "Saturday", subjectId: "sub-cn", start: "10:00", end: "11:00", room: "LH-302", type: "Tutorial" }
        ],

        assignments: [
            {
                id: "asg-1",
                title: "AVL Tree & Red-Black Tree Implementation",
                subjectId: "sub-dsa",
                dueDate: addDaysISO(2),
                priority: "High",
                completed: false,
                notes: "Submit C++ source & time complexity sheet."
            },
            {
                id: "asg-2",
                title: "ER Diagram to BCNF Normalization",
                subjectId: "sub-dbms",
                dueDate: addDaysISO(4),
                priority: "Medium",
                completed: false,
                notes: "Hospital management schema."
            },
            {
                id: "asg-3",
                title: "CPU Scheduling Simulation Report",
                subjectId: "sub-os",
                dueDate: addDaysISO(-1),
                priority: "High",
                completed: false,
                notes: "Compare Round Robin, SJF, and FCFS."
            },
            {
                id: "asg-4",
                title: "Subnetting & CIDR Practice Sheet",
                subjectId: "sub-cn",
                dueDate: addDaysISO(7),
                priority: "Low",
                completed: false,
                notes: "Solve problems 1 to 15."
            },
            {
                id: "asg-5",
                title: "SRS Document Draft v1",
                subjectId: "sub-se",
                dueDate: addDaysISO(-3),
                priority: "Medium",
                completed: true,
                notes: "Submitted on college portal."
            },
            {
                id: "asg-6",
                title: "SQL Joins & Triggers Lab Record",
                subjectId: "sub-lab",
                dueDate: addDaysISO(-5),
                priority: "Low",
                completed: true,
                notes: "Signed by faculty."
            }
        ],

        timerConfig: {
            focus: 25,
            short: 5,
            long: 15,
            sound: true
        },

        studySessions: [
            { id: "ss-1", date: getDayISOWithOffset(0), minutes: 50, subjectId: "sub-dsa", label: "Focus Session" },
            { id: "ss-2", date: getDayISOWithOffset(1), minutes: 75, subjectId: "sub-os", label: "Focus Session" },
            { id: "ss-3", date: getDayISOWithOffset(2), minutes: 45, subjectId: "sub-dbms", label: "Focus Session" },
            { id: "ss-4", date: getDayISOWithOffset(3), minutes: 60, subjectId: "sub-cn", label: "Focus Session" },
            { id: "ss-5", date: getTodayISO(), minutes: 25, subjectId: "sub-dsa", label: "Focus Session" }
        ]
    };
}

function loadState() {
    const defaults = createSampleState();

    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
            return defaults;
        }

        const data = JSON.parse(saved);

        if (!data || typeof data !== "object" || Array.isArray(data)) {
            return defaults;
        }

        return {
            ...defaults,
            ...data,

            profile: {
                ...defaults.profile,
                ...(data.profile || {})
            },

            timerConfig: {
                ...defaults.timerConfig,
                ...(data.timerConfig || {})
            },

            subjects: Array.isArray(data.subjects) ? data.subjects : defaults.subjects,
            timetable: Array.isArray(data.timetable) ? data.timetable : defaults.timetable,
            assignments: Array.isArray(data.assignments) ? data.assignments : defaults.assignments,
            studySessions: Array.isArray(data.studySessions) ? data.studySessions : defaults.studySessions
        };

    } catch (error) {
        console.error("Unable to load saved data:", error);
        return defaults;
    }
}

function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
        console.error("Unable to save data:", error);
    }
}

let state = loadState();

function getSubjectById(id) {
    return state.subjects.find(subject => subject.id === id) || null;
}
