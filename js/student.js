/* Home courses + courses page + course detail + student dashboard */
function renderHomeCourses(){
  const grid = document.getElementById("home-courses");
  if(!grid.dataset.done){
    grid.innerHTML = COURSES.slice(0,3).map(courseCardHTML).join("");
    grid.dataset.done = "1";
  }
  animateCounters();
}
function renderCourses(query="", cat="All"){
  const grid = document.getElementById("courses-grid");
  if(!grid) return;
  if(!query && cat==="All" && grid.dataset.rendered==="1") return;
  const filters = document.getElementById("course-filters");
  filters.innerHTML = CATEGORIES.map(c=>`<button class="chip ${c===cat?"active":""}" data-cat="${c}">${c}</button>`).join("");
  filters.querySelectorAll(".chip").forEach(ch=>ch.addEventListener("click", ()=>{
    const q = document.getElementById("global-search").value.trim();
    renderCourses(q, ch.dataset.cat);
  }));
  const q = query.toLowerCase();
  const list = COURSES.filter(c=>(cat==="All"||c.cat===cat) && (!q || (c.title+c.desc+c.cat).toLowerCase().includes(q)));
  grid.innerHTML = list.map(courseCardHTML).join("");
  grid.dataset.rendered = "1";
  document.getElementById("courses-empty").hidden = list.length>0;
}
function renderCourseDetail(id){
  const c = COURSES.find(x=>x.id===id);
  const root = document.getElementById("course-detail");
  if(!c){ root.innerHTML = "<p>Course not found.</p>"; return; }
  const enrolledList = store.get("enrollments", []);
  const enrolled = enrolledList.some(e=>e.id===id && e.user===(app.user?app.user.email:""));
  const progress = store.get("progress_"+id, {done:[]});
  const pct = Math.round(progress.done.length / c.lessons.length * 100);
  const quizDone = (store.get("scores",[])).some(s=>s.course===id && s.user===(app.user?app.user.email:""));
  root.innerHTML = `
  <a class="link" href="#/courses">← Back to courses</a>
  <div class="detail-hero" style="margin-top:1rem">
    <div>
      <div class="course-thumb" style="background:${c.grad};border-radius:var(--radius)" aria-hidden="true">${c.icon}</div>
      <h1 style="margin-top:1rem;font-size:1.8rem">${c.title}</h1>
      <div class="meta" style="margin:.6rem 0"><span class="rating">★ ${c.rating}</span><span>👥 ${c.students.toLocaleString()} students</span><span>⏱ ${c.duration}</span><span class="badge warn">${c.cat}</span></div>
      <p class="lead">${c.desc}</p>
      <div class="instructor"><span class="avatar">${c.instructor.split(" ").map(w=>w[0]).slice(0,2).join("")}</span> Taught by <strong>${c.instructor}</strong></div>
      <div class="row" style="margin-top:1.2rem">
        ${enrolled
          ? `<a class="btn btn-primary" href="#/quiz/${c.id}">${quizDone?"Retake Test":"Take the Test"}</a>
             <a class="btn btn-ghost" href="#/dashboard">My Dashboard</a>`
          : `<button class="btn btn-primary" id="enroll-btn">Enroll Now — ₹${c.price.toLocaleString()}</button>`}
      </div>
      <p class="hint">Demo build: checkout is simulated, no real payment is taken.</p>
    </div>
    <aside class="card" style="padding:1.4rem">
      <h3 style="margin-bottom:.8rem">Course content</h3>
      ${enrolled ? `
        <div class="progress-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Course progress"><span style="width:${pct}%"></span></div>
        <p style="color:var(--muted);font-size:.85rem;margin:.5rem 0 1rem">${pct}% complete · ${progress.done.length}/${c.lessons.length} lessons</p>` : ""}
      <div id="lesson-list">
      ${c.lessons.map((l,i)=>`
        <div class="lesson ${enrolled && progress.done.includes(i) ? "done":""}">
          <span>▶ ${l.t} <small style="color:var(--muted)">${l.d}</small></span>
          ${enrolled ? `<button class="btn btn-ghost" data-lesson="${i}">${progress.done.includes(i)?"✓ Done":"Mark done"}</button>` : `<span class="badge warn">🔒 Enroll</span>`}
        </div>`).join("")}
      </div>
      ${enrolled ? `<a class="btn btn-ghost btn-block" style="margin-top:.6rem" href="#/course/${c.id}" download aria-disabled="true" onclick="app.toast('Demo: notes download simulated 📄');return false;">⬇ Download Notes (PDF)</a>`:""}
    </aside>
  </div>`;
  const enrollBtn = document.getElementById("enroll-btn");
  if(enrollBtn) enrollBtn.addEventListener("click", ()=>{
    if(!app.requireLogin("Login to enroll in this course")) return;
    const list = store.get("enrollments", []);
    list.push({id:c.id, user:app.user.email, date:new Date().toISOString()});
    store.set("enrollments", list);
    app.toast(`Enrolled in ${c.title}! 🎉 (demo checkout)`);
    renderCourseDetail(id);
  });
  root.querySelectorAll("[data-lesson]").forEach(b=>b.addEventListener("click", ()=>{
    const i = Number(b.dataset.lesson);
    const p = store.get("progress_"+id, {done:[]});
    p.done.includes(i) ? p.done.splice(p.done.indexOf(i),1) : p.done.push(i);
    store.set("progress_"+id, p);
    renderCourseDetail(id);
  }));
}
function animateCounters(){
  document.querySelectorAll("[data-count]").forEach(el=>{
    if(el.dataset.started) return; el.dataset.started="1";
    const target = +el.dataset.count; let cur = 0;
    const step = Math.max(1, Math.round(target/60));
    const h = setInterval(()=>{ cur+=step; if(cur>=target){cur=target;clearInterval(h);} el.textContent = cur.toLocaleString(); }, 20);
  });
}
/* ---------- student dashboard ---------- */
function renderStudentDash(){
  const root = document.getElementById("dashboard-root");
  if(!app.user || app.user.role!=="student"){ root.innerHTML = loginPrompt("student"); return; }
  const email = app.user.email;
  const enr = store.get("enrollments",[]).filter(e=>e.user===email);
  const scores = store.get("scores",[]).filter(s=>s.user===email);
  const myCourses = enr.map(e=>COURSES.find(c=>c.id===e.id)).filter(Boolean);
  const avgProgress = myCourses.length ? Math.round(myCourses.reduce((a,c)=>{
    const p = store.get("progress_"+c.id,{done:[]}); return a + p.done.length/c.lessons.length; },0)/myCourses.length*100) : 0;
  const certs = store.get("certificates",[]).filter(c=>c.user===email);
  const tabs = ["overview","courses","tests","certificates"];
  const active = store.get("dashTab","overview");
  root.innerHTML = `
  <div class="dash-grid">
    <aside class="card dash-side" aria-label="Dashboard menu">
      <strong style="padding:.4rem .8rem">👋 ${app.user.name}</strong>
      ${tabs.map(t=>`<button data-tab="${t}" class="${t===active?"active":""}">${{overview:"📊 Overview",courses:"📚 My Courses",tests:"🧪 Tests & Scores",certificates:"🏅 Certificates"}[t]}</button>`).join("")}
    </aside>
    <div>
      <div class="kpis">
        <div class="card kpi"><strong>${myCourses.length}</strong><span>Enrolled courses</span></div>
        <div class="card kpi"><strong>${avgProgress}%</strong><span>Avg. progress</span></div>
        <div class="card kpi"><strong>${scores.length}</strong><span>Tests taken</span></div>
        <div class="card kpi"><strong>${certs.length}</strong><span>Certificates</span></div>
      </div>
      <div id="dash-panel">${dashPanel(active, myCourses, scores, certs)}</div>
    </div>
  </div>
  <div class="card" style="padding:1.2rem;margin-top:1.6rem">
    <h3 style="margin-bottom:.6rem">🔔 Notifications</h3>
    <p style="color:var(--muted);font-size:.92rem">📢 New live class: “Exam Strategy” this Friday 5 PM · 🧪 Monthly test window is open · 🏅 Complete any course to earn a verified certificate.</p>
  </div>`;
  root.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click", ()=>{
    store.set("dashTab", b.dataset.tab); renderStudentDash();
  }));
}
function dashPanel(tab, myCourses, scores, certs){
  if(tab==="courses"){
    if(!myCourses.length) return `<div class="card" style="padding:2rem;text-align:center"><p>You haven't enrolled in any course yet.</p><a class="btn btn-primary" style="margin-top:1rem" href="#/courses">Browse Courses</a></div>`;
    return `<div class="grid-3">${myCourses.map(c=>{
      const p = store.get("progress_"+c.id,{done:[]});
      const pct = Math.round(p.done.length/c.lessons.length*100);
      return `<article class="card course-card"><div class="course-thumb" style="background:${c.grad}" aria-hidden="true">${c.icon}</div>
      <div class="course-body"><h3>${c.title}</h3>
      <div class="progress-bar"><span style="width:${pct}%"></span></div>
      <p style="color:var(--muted);font-size:.85rem">${pct}% complete</p>
      <div class="price-row"><a class="btn btn-primary" href="#/course/${c.id}">Continue</a><a class="btn btn-ghost" href="#/quiz/${c.id}">Test</a></div>
      </div></article>`;}).join("")}</div>`;
  }
  if(tab==="tests"){
    if(!scores.length) return `<div class="card" style="padding:2rem;text-align:center"><p>No tests taken yet. Take a quiz from any course page!</p></div>`;
    return `<div class="table-wrap"><table><thead><tr><th>Course</th><th>Score</th><th>Result</th><th>Date</th></tr></thead><tbody>
      ${scores.map(s=>{const c=COURSES.find(x=>x.id===s.course);return `<tr><td>${c?c.title:s.course}</td><td>${s.score}/5</td><td>${s.score>=3?'<span class="badge ok">Pass</span>':'<span class="badge warn">Retry</span>'}</td><td>${new Date(s.date).toLocaleDateString()}</td></tr>`;}).join("")}
    </tbody></table></div>`;
  }
  if(tab==="certificates"){
    if(!certs.length) return `<div class="card" style="padding:2rem;text-align:center"><p>Complete a course (all lessons + pass the test) to earn a certificate 🏅</p></div>`;
    return certs.map(c=>`<div class="card" style="padding:1.2rem;margin-bottom:.8rem;display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap">
      <div><strong>🏅 ${COURSES.find(x=>x.id===c.course)?.title||c.course}</strong><br><small style="color:var(--muted)">ID: ${c.certId} · ${new Date(c.date).toLocaleDateString()}</small></div>
      <a class="btn btn-primary" href="#/verify">View / Verify</a></div>`).join("");
  }
  // overview
  return `<div class="grid-3">
    <div class="card" style="padding:1.3rem"><h3>📈 Learning activity</h3><p style="color:var(--muted);font-size:.9rem;margin:.5rem 0">Lessons completed this demo session across all courses.</p>
      ${myCourses.map(c=>{const p=store.get("progress_"+c.id,{done:[]});const pct=Math.round(p.done.length/c.lessons.length*100);return `<div style="margin:.7rem 0"><small>${c.title} — ${pct}%</small><div class="progress-bar"><span style="width:${pct}%"></span></div></div>`;}).join("")||"<p style='color:var(--muted)'>Enroll in a course to see progress.</p>"}</div>
    <div class="card" style="padding:1.3rem"><h3>🗓 Attendance</h3><p style="color:var(--muted);font-size:.9rem;margin:.5rem 0">Demo attendance record (sample data).</p>
      <div class="table-wrap"><table><tbody><tr><td>Live classes attended</td><td><strong>8 / 10</strong></td></tr><tr><td>Attendance rate</td><td><strong>80%</strong></td></tr><tr><td>Assignments submitted</td><td><strong>5 / 6</strong></td></tr></tbody></table></div></div>
    <div class="card" style="padding:1.3rem"><h3>🏆 Achievements</h3><p style="font-size:2rem;margin:.4rem 0">🎯 🥇 🚀</p><p style="color:var(--muted);font-size:.9rem">First login · Quiz starter · Consistent learner. Earn more badges by completing lessons and tests.</p></div>
  </div>`;
}
function loginPrompt(role){
  return `<div class="card" style="padding:2.5rem;text-align:center;max-width:520px;margin:2rem auto">
    <h2>${role==="teacher"?"Teacher":"Student"} login required</h2>
    <p class="lead" style="margin-inline:auto">Please login (demo: any email + 6-character password) to open your ${role} dashboard.</p>
    <button class="btn btn-primary" onclick="app.openAuth()">Login / Register</button></div>`;
}