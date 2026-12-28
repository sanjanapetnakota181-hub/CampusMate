# CampusMate 🎓

CampusMate is a simple web application I built to make managing college life a little easier. As students, we deal with attendance, assignments, class schedules and study plans almost every day. Instead of keeping track of everything separately, I wanted to bring these things together in one place.

The idea behind CampusMate is to make everyday academic tasks easier to organize and manage.

## What can you do with CampusMate?

- **Dashboard:** See a quick overview of your academic activities.
- **Attendance Tracker:** Keep track of attended classes and check your attendance percentage.
- **Bunk Calculator:** Find out how many classes you can miss without going below your attendance target.
- **Timetable:** Keep your weekly class schedule organized.
- **Assignments:** Add assignments, manage deadlines and track completed work.
- **Study Timer:** Use focus and break sessions to manage your study time.
- **Analytics:** Get a visual overview of your attendance and study progress.
- **Dark Mode:** Switch between light and dark themes.

## Built With

I used the following technologies to build this project:

- HTML
- CSS
- JavaScript
- Tailwind CSS
- Chart.js
- Lucide Icons
- Browser Local Storage

## Project Structure

```text
CampusMate/
│
├── index.html
├── README.md
├── css/
│   └── style.css
│
├── js/
│   ├── app.js
│   ├── core/
│   │   ├── attendance-math.js
│   │   ├── constants.js
│   │   ├── dates.js
│   │   ├── navigation.js
│   │   ├── storage.js
│   │   └── ui.js
│   │
│   ├── features/
│   │   ├── analytics.js
│   │   ├── assignment.js
│   │   ├── attendance.js
│   │   ├── bunk-calculator.js
│   │   ├── dashboard.js
│   │   ├── settings.js
│   │   ├── stud-timer.js
│   │   └── timetable.js
│   │
│   └── tailwind-config.js
│
└── .vscode/
    └── launch.json
```

## Running the Project

You don't need to install any special software to try CampusMate.

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open `index.html` in your browser.

You can also use the Live Server extension in VS Code.

```bash
git clone https://github.com/sanjanapetnakota181-hub/CampusMate.git
```

## Data Storage

The application uses browser Local Storage to save information such as attendance, assignments, timetable details and study sessions.

This means the data stays in the browser instead of being stored on an external server.

## Why I Built This

I wanted to create something useful for students, not just another basic website. CampusMate brings together a few tools that students regularly need and makes them accessible through one dashboard.

It is also a way for me to practice JavaScript, work with different web technologies and improve my skills by building a complete project.

## Author

**Sanjana Petnakota**

GitHub: [sanjanapetnakota181-hub](https://github.com/sanjanapetnakota181-hub)

---

Thanks for checking out CampusMate! 😊