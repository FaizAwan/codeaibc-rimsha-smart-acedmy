# Smart Academy 🎓

An online learning platform built entirely with **HTML, CSS and JavaScript** — no backend, no database required. Courses, video lesson playlists, timed MCQ tests, student & teacher dashboards, certificates with public verification, dark/light mode and live-chat support.

## How data works
All data (accounts, enrollments, lesson progress, test scores, certificates) is stored in **your browser's localStorage** as demo data. Nothing is sent to a server. Clearing your browser storage resets everything.

## Folder structure
```
index.html            # app entry — just open it
css/style.css         # design system (blue/purple/white, glassmorphism)
js/data.js            # demo courses + quiz bank + storage helpers
js/app.js             # router, auth, theme, search, chat, toast
js/student.js         # courses page, course detail, student dashboard
js/teacher.js         # teacher dashboard
js/quiz.js            # timed quiz engine + certificate verification
```

## Run it
Open `index.html` in the studio preview (or double-click it locally). No install, no server, no database.

- **Login demo:** any email + a 6+ character password, or register a new account. Choose the "Teacher" role to see the teacher dashboard.
- **Try the full flow:** enroll in a course → mark all lessons done → take the test (score 3/5+) → a certificate ID is issued → verify it on the "Verify Certificate" page.

## Notes
- Payments are simulated (demo checkout) — no real payment is taken.
- If you later want real accounts and shared data across devices, a backend (Flask/Node + MySQL/PostgreSQL) would need to be added back; the current UI is ready to be wired to such an API.