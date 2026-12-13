/* Owner/Admin dashboard — accessible only to OWNER_EMAIL (see js/app.js) */
const ADMIN_TABS = ["overview","students","teachers","courses","quizzes","settings"];
const ADMIN_LABELS = {overview:"📊 Overview", students:"👨‍🎓 Students", teachers:"👩‍🏫 Teachers", courses:"📚 Courses", quizzes:"🧪 Quizzes", settings:"⚙️ Settings"};

/* Apply admin course edits (price/rating overrides + custom courses) at startup */
function loadCourseCustomisations(){
  const overrides = store.get("courseOverrides", {});
  COURSES.forEach(c=>{ if(overrides[c.id]) Object.assign(c, overrides[c.id]); });
  const custom = store.get("customCourses", []);
  custom.forEach(cc=>{ if(!COURSES.some(c=>c.id===cc.id)) COURSES.push(cc); });
}

function renderSiteBanner(){
  const banner = document.getElementById("site-banner");
  const msg = store.get("siteAnnouncement", "");
  if(msg){ banner.hidden = false; banner.innerHTML = `<div class="card" style="padding:.7rem 1rem;margin-top:.8rem;border-left:5px solid var(--primary)"><strong>📢 Announcement:</strong> ${msg}</div>`; }
  else { banner.hidden = true; banner.innerHTML = ""; }
}

function renderAdminDash(){
  const root = document.getElementById("admin-root");
  if(!app.user || app.user.role!=="admin"){
    root.innerHTML = `<div class="card" style="padding:2.5rem;text-align:center;max-width:560px;margin:2rem auto">
      <h2>🔒 Owner / Admin access only</h2>
      <p class="lead" style="margin-inline:auto">This dashboard is restricted to the website owner. Login with the owner email and the Admin (Owner) role. Public registration cannot create admin accounts.</p>
      <button class="btn btn-primary" onclick="app.openAuth()">Owner Login</button></div>`;
    return;
  }
  const users = store.get("users", []);
  const students = users.filter(u=>u.role==="student");
  const teachers = users.filter(u=>u.role==="teacher");
  const active = store.get("adminTab","overview");
  root.innerHTML = `
  <h1>🛡️ Admin Dashboard</h1>
  <p class="lead">Website owner control panel — manage people, courses, quizzes and site settings.</p>
  <div class="dash-grid">
    <aside class="card dash-side" aria-label="Admin menu">
      <strong style="padding:.4rem .8rem">🛡️ Owner</strong>
      ${ADMIN_TABS.map(t=>`<button data-atab="${t}" class="${t===active?"active":""}">${ADMIN_LABELS[t]}</button>`).join("")}
    </aside>
    <div id="admin-panel">${adminPanel(active, students, teachers)}</div>
  </div>`;
  root.querySelectorAll("[data-atab]").forEach(b=>b.addEventListener("click", ()=>{
    store.set("adminTab", b.dataset.atab); renderAdminDash();
  }));
  bindAdminActions(students, teachers);
}

function adminPanel(tab, students, teachers){
  const scores = store.get("scores", []);
  const certs = store.get("certificates", []);
  const enr = store.get("enrollments", []);

  if(tab==="overview"){
    return `<div class="kpis">
      <div class="card kpi"><strong>${students.length}</strong><span>Students</span></div>
      <div class="card kpi"><strong>${teachers.length}</strong><span>Teachers</span></div>
      <div class="card kpi"><strong>${COURSES.length}</strong><span>Courses</span></div>
      <div class="card kpi"><strong>${certs.length}</strong><span>Certificates issued</span></div>
    </div>
    <div class="grid-3">
      <div class="card" style="padding:1.3rem"><h3>🧪 Test activity</h3><p style="color:var(--muted);font-size:.9rem;margin:.5rem 0">${scores.length} test attempts recorded in this browser. Average score: ${scores.length ? Math.round(scores.reduce((a,s)=>a+s.score,0)/scores.length*20) : 0}%.</p></div>
      <div class="card" style="padding:1.3rem"><h3>📚 Enrollments</h3><p style="color:var(--muted);font-size:.9rem;margin:.5rem 0">${enr.length} total enrollments across all courses.</p></div>
      <div class="card" style="padding:1.3rem"><h3>🛡️ Security</h3><p style="color:var(--muted);font-size:.9rem;margin:.5rem 0">Admin role is locked to the owner email. Public registration only creates Student/Teacher accounts.</p></div>
    </div>`;
  }

  if(tab==="students" || tab==="teachers"){
    const list = tab==="students" ? students : teachers;
    const role = tab==="students" ? "student" : "teacher";
    if(!list.length) return `<div class="card" style="padding:2rem;text-align:center"><p>No ${role}s registered in this browser yet.</p></div>`;
    return `<div class="table-wrap"><table>
      <thead><tr><th>Name</th><th>Email</th><th>Enrollments</th><th>Avg. score</th><th>Action</th></tr></thead><tbody>
      ${list.map(s=>{
        const e = enr.filter(x=>x.user===s.email).length;
        const sc = scores.filter(x=>x.user===s.email);
        const avg = sc.length ? Math.round(sc.reduce((a,x)=>a+x.score,0)/sc.length*20)+"%" : "—";
        return `<tr><td>${s.name}</td><td>${s.email}</td><td>${e}</td><td>${avg}</td>
          <td><button class="btn btn-ghost" data-del-user="${s.email}" data-role="${role}">Remove</button></td></tr>`;
      }).join("")}
    </tbody></table></div>
    <p class="hint">Removing a user also removes their enrollments, scores and certificates from this browser.</p>`;
  }

  if(tab==="courses"){
    return `<div class="card" style="padding:1.4rem;margin-bottom:1.2rem">
      <h3>✏️ Edit course price / rating</h3>
      <form id="edit-course-form">
        <label>Course<select id="ec-id">${COURSES.map(c=>`<option value="${c.id}">${c.title}</option>`).join("")}</select></label>
        <div class="row">
          <label style="flex:1">Price (₹)<input id="ec-price" type="number" min="0" required /></label>
          <label style="flex:1">Rating<input id="ec-rating" type="number" min="1" max="5" step="0.1" required /></label>
        </div>
        <button class="btn btn-primary" type="submit">Save changes</button>
      </form></div>
    <div class="card" style="padding:1.4rem;margin-bottom:1.2rem">
      <h3>➕ Add a new course</h3>
      <form id="add-course-form">
        <label>Title<input id="ac-title" required placeholder="e.g. Data Science Basics" /></label>
        <div class="row">
          <label style="flex:1">Category<select id="ac-cat">${CATEGORIES.filter(c=>c!=="All").map(c=>`<option>${c}</option>`).join("")}</select></label>
          <label style="flex:1">Price (₹)<input id="ac-price" type="number" min="0" required /></label>
        </div>
        <label>Short description<input id="ac-desc" required placeholder="What students will learn" /></label>
        <button class="btn btn-primary" type="submit">Add course</button>
      </form></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Course</th><th>Category</th><th>Price</th><th>Rating</th><th>Lessons</th></tr></thead><tbody>
      ${COURSES.map(c=>`<tr><td>${c.icon} ${c.title}</td><td>${c.cat}</td><td>₹${c.price.toLocaleString()}</td><td>★ ${c.rating}</td><td>${c.lessons.length}</td></tr>`).join("")}
    </tbody></table></div>`;
  }

  if(tab==="quizzes"){
    return COURSES.map(c=>{
      const qs = QUIZZES[c.id] || [];
      return `<div class="card" style="padding:1.3rem;margin-bottom:1rem">
        <h3>${c.icon} ${c.title} <span class="badge ok">${qs.length} questions</span></h3>
        <ol style="margin:.6rem 0 0 1.2rem;color:var(--muted);font-size:.9rem">
          ${qs.map(q=>`<li>${q[0]} <small>(answer: ${q[1][q[2]]})</small></li>`).join("")}
        </ol></div>`;
    }).join("");
  }

  // settings
  const ann = store.get("siteAnnouncement","");
  return `<div class="card" style="padding:1.4rem;max-width:640px">
    <h3>⚙️ Website settings</h3>
    <form id="settings-form">
      <label>Site announcement banner (shown on every page; leave empty to hide)
        <input id="set-announcement" placeholder="e.g. New AI course launching next week!" value="${ann}" />
      </label>
      <button class="btn btn-primary" type="submit">Save settings</button>
    </form>
    <p class="hint">Owner password is set at first admin login. To change it, clear this browser's storage (this also resets demo data).</p>
  </div>`;
}

function bindAdminActions(students, teachers){
  const root = document.getElementById("admin-root");

  /* remove a user (with confirmation) */
  root.querySelectorAll("[data-del-user]").forEach(b=>b.addEventListener("click", ()=>{
    const email = b.dataset.delUser;
    if(!confirm(`Remove ${email} and all their records? This cannot be undone.`)) return;
    store.set("users", store.get("users",[]).filter(u=>u.email!==email));
    store.set("enrollments", store.get("enrollments",[]).filter(e=>e.user!==email));
    store.set("scores", store.get("scores",[]).filter(s=>s.user!==email));
    store.set("certificates", store.get("certificates",[]).filter(c=>c.user!==email));
    app.toast("User removed 🗑️");
    renderAdminDash();
  }));

  /* edit course price/rating */
  const editForm = document.getElementById("edit-course-form");
  if(editForm){
    const sel = document.getElementById("ec-id");
    const fill = ()=>{ const c = COURSES.find(x=>x.id===sel.value);
      document.getElementById("ec-price").value = c.price;
      document.getElementById("ec-rating").value = c.rating; };
    sel.addEventListener("change", fill); fill();
    editForm.addEventListener("submit", e=>{
      e.preventDefault();
      const c = COURSES.find(x=>x.id===sel.value);
      c.price = Math.max(0, +document.getElementById("ec-price").value);
      c.rating = Math.min(5, Math.max(1, +document.getElementById("ec-rating").value));
      const ov = store.get("courseOverrides", {});
      ov[c.id] = {price:c.price, rating:c.rating};
      store.set("courseOverrides", ov);
      app.toast("Course updated ✅"); renderAdminDash();
    });
  }

  /* add a new course */
  const addForm = document.getElementById("add-course-form");
  if(addForm){
    addForm.addEventListener("submit", e=>{
      e.preventDefault();
      const title = document.getElementById("ac-title").value.trim();
      const cat = document.getElementById("ac-cat").value;
      const price = Math.max(0, +document.getElementById("ac-price").value);
      const desc = document.getElementById("ac-desc").value.trim();
      if(!title || !desc){ app.toast("Please fill all fields"); return; }
      const id = "c"+Date.now();
      const course = {id, title, cat, icon:"📗", grad:"linear-gradient(135deg,#4f7cff,#8b5cf6)",
        desc, price, rating:4.5, students:0, duration:"20 hours", instructor:"Smart Academy Faculty",
        lessons:[{t:"Introduction", d:"10:00"},{t:"Core concepts", d:"18:00"},{t:"Practice session", d:"15:00"}]};
      COURSES.push(course);
      const custom = store.get("customCourses", []); custom.push(course); store.set("customCourses", custom);
      app.toast("Course added 🎉"); renderAdminDash();
    });
  }

  /* settings */
  const setForm = document.getElementById("settings-form");
  if(setForm){
    setForm.addEventListener("submit", e=>{
      e.preventDefault();
      store.set("siteAnnouncement", document.getElementById("set-announcement").value.trim());
      app.toast("Settings saved ✅");
      renderSiteBanner();
    });
  }
}