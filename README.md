# Smart Academy 🎓

An online learning platform built entirely with **HTML, CSS and JavaScript** — no backend, no database required. Courses, video lesson playlists, timed MCQ tests, student & teacher dashboards, an owner-only Admin Dashboard, certificates with public verification, dark/light mode and live-chat support.

## Owner / Admin access
- Login → role **"Admin (Owner only)"** → email **`owner@smartacademy.com`**.
- The **first** owner login sets the admin password (stored in this browser); use the same password afterwards.
- Public registration can only create **Student** or **Teacher** accounts — the Admin role cannot be registered.
- The Admin Dashboard lets the owner manage students & teachers (remove users), courses (edit price/rating, add courses), view the quiz bank, and set a site-wide announcement banner.

## How data works
All data (accounts, owner password, enrollments, lesson progress, test scores, certificates, admin course edits) is stored in **your browser's localStorage** as demo data. Nothing is sent to a server. Clearing your browser storage resets everything (including the owner password).

## Folder structure
```
index.html            # app entry — just open it
css/style.css         # design system (blue/purple/white, glassmorphism)
js/data.js            # demo courses + quiz bank + storage helpers
js/app.js             # router, auth (incl. owner-only admin login), theme, search, chat
js/student.js         # courses page, course detail, student dashboard
js/teacher.js         # teacher dashboard
js/admin.js           # owner-only admin dashboard + site banner
js/quiz.js            # timed quiz engine + certificate verification
```

## Run it
Open `index.html` in the studio preview (or double-click it locally). No install, no server, no database.

- **Student/Teacher demo:** any email + a 6+ character password, or register a new account.
- **Try the full flow:** enroll in a course → mark all lessons done → take the test (score 3/5+) → a certificate ID is issued → verify it on the "Verify Certificate" page.

## Notes
- Payments are simulated (demo checkout) — no real payment is taken.
- This is a front-end demo: the admin login restriction is enforced in browser code, which is fine for a demo but a real deployment would need a server-side backend for true security.