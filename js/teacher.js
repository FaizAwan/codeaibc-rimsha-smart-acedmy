/* Teacher dashboard */
function renderTeacherDash(){
  const root = document.getElementById("teacher-root");
  if(!app.user || app.user.role!=="teacher"){ root.innerHTML = loginPrompt("teacher"); return; }
  const lectures = store.get("lectures", []);
  const assignments = store.get("assignments", []);
  const students = store.get("users", []).filter(u=>u.role==="student");
  root.innerHTML = `
  <h1>Teacher Dashboard</h1>
  <p class="lead">Welcome back, ${app.user.name}. Manage your classes below.</p>
  <div class="kpis">
    <div class="card kpi"><strong>${lectures.length}</strong><span>Lectures uploaded</span></div>
    <div class="card kpi"><strong>${assignments.length}</strong><span>Assignments / tests</span></div>
    <div class="card kpi"><strong>${students.length}</strong><span>Registered students</span></div>
    <div class="card kpi"><strong>96%</strong><span>Avg. class attendance (demo)</span></div>
  </div>
  <div class="grid-3">
    <div class="card" style="padding:1.4rem">
      <h3>🎥 Upload Video Lecture</h3>
      <form id="lecture-form">
        <label>Title<input id="lec-title" required placeholder="Lesson title" /></label>
        <label>Course<select id="lec-course">${COURSES.map(c=>`<option value="${c.id}">${c.title}</option>`).join("")}</select></label>
        <label>Video URL<input id="lec-url" type="url" required placeholder="https://…" /></label>
        <button class="btn btn-primary btn-block" type="submit">Add Lecture</button>
      </form>
      <div id="lecture-list" style="margin-top:1rem">${lectures.map(l=>`<div class="lesson"><span>▶ ${l.title}</span><span class="badge ok">${COURSES.find(c=>c.id===l.course)?.title||""}</span></div>`).join("")||""}</div>
    </div>
    <div class="card" style="padding:1.4rem">
      <h3>📝 Create Assignment / Test</h3>
      <form id="assignment-form">
        <label>Title<input id="asg-title" required placeholder="e.g. Algebra Worksheet 2" /></label>
        <label>Course<select id="asg-course">${COURSES.map(c=>`<option value="${c.id}">${c.title}</option>`).join("")}</select></label>
        <label>Due date<input id="asg-date" type="date" required /></label>
        <button class="btn btn-primary btn-block" type="submit">Create</button>
      </form>
      <div style="margin-top:1rem">${assignments.map(a=>`<div class="lesson"><span>📄 ${a.title}</span><small style="color:var(--muted)">due ${a.date}</small></div>`).join("")}</div>
    </div>
    <div class="card" style="padding:1.4rem">
      <h3>🗓 Schedule Live Class</h3>
      <form id="live-form">
        <label>Topic<input id="live-topic" required placeholder="Exam strategy session" /></label>
        <label>Date & time<input id="live-when" type="datetime-local" required /></label>
        <button class="btn btn-primary btn-block" type="submit">Schedule</button>
      </form>
      <div id="live-list" style="margin-top:1rem"></div>
    </div>
  </div>
  <div class="card" style="padding:1.4rem;margin-top:1.6rem">
    <h3>👥 Students & Performance</h3>
    <div class="table-wrap" style="margin-top:.8rem"><table>
      <thead><tr><th>Name</th><th>Email</th><th>Enrollments</th><th>Avg. test score</th></tr></thead><tbody>
      ${students.length ? students.map(s=>{
        const enr = store.get("enrollments",[]).filter(e=>e.user===s.email).length;
        const sc = store.get("scores",[]).filter(x=>x.user===s.email);
        const avg = sc.length ? (sc.reduce((a,x)=>a+x.score,0)/sc.length*20).toFixed(0)+"%" : "—";
        return `<tr><td>${s.name}</td><td>${s.email}</td><td>${enr}</td><td>${avg}</td></tr>`;}).join("")
        : "<tr><td colspan='4'>No students registered in this browser yet.</td></tr>"}
    </tbody></table></div>
  </div>`;
  const saveList = (key, val) => { const l = store.get(key, []); l.push(val); store.set(key, l); };
  document.getElementById("lecture-form").addEventListener("submit", e=>{
    e.preventDefault();
    saveList("lectures", {title:lec_title.value.trim(), course:lec_course.value, url:lec_url.value.trim()});
    app.toast("Lecture added ✅"); renderTeacherDash();
  });
  document.getElementById("assignment-form").addEventListener("submit", e=>{
    e.preventDefault();
    saveList("assignments", {title:asg_title.value.trim(), course:asg_course.value, date:asg_date.value});
    app.toast("Assignment created ✅"); renderTeacherDash();
  });
  document.getElementById("live-form").addEventListener("submit", e=>{
    e.preventDefault();
    saveList("liveclasses", {topic:live_topic.value.trim(), when:live_when.value});
    app.toast("Live class scheduled 📅"); renderTeacherDash();
  });
  const liveList = document.getElementById("live-list");
  (store.get("liveclasses",[])).forEach(l=>{ const d=document.createElement("div"); d.className="lesson"; d.innerHTML=`<span>🔴 ${l.topic}</span><small style="color:var(--muted)">${new Date(l.when).toLocaleString()}</small>`; liveList.appendChild(d); });
}