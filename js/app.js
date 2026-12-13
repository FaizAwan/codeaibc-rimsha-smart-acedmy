/* Core app: router, auth, theme, search, toast, chat */
const OWNER_EMAIL = "owner@smartacademy.com"; // only this email can register/login as Admin (Owner)

const app = {
  user: null,
  regRole: "student", // selected account type on the register form
  init(){
    this.user = store.get("user", null);
    document.documentElement.dataset.theme = store.get("theme","light");
    loadCourseCustomisations(); // apply admin course edits/additions (js/admin.js)
    this.bindNav(); this.bindAuth(); this.bindTheme(); this.bindChat(); this.bindSearch();
    window.addEventListener("hashchange", ()=>this.route());
    this.route(); this.observeReveal();
    if(this.user) this.onLogin(this.user, true);
  },
  /* ---------- router ---------- */
  route(){
    const name = (location.hash.replace("#/","") || "home").split("/")[0];
    const id = location.hash.split("/")[1];
    document.querySelectorAll(".view").forEach(v=>v.hidden = true);
    const view = document.getElementById("view-"+name) || document.getElementById("view-home");
    view.hidden = false;
    document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("active", a.getAttribute("href")==="#/"+name));
    document.getElementById("nav-links").classList.remove("open");
    renderSiteBanner(); // admin announcement (js/admin.js)
    if(name==="courses") renderCourses();
    if(name==="course" && id) renderCourseDetail(id);
    if(name==="dashboard") renderStudentDash();
    if(name==="teacher") renderTeacherDash();
    if(name==="admin") renderAdminDash();
    if(name==="quiz" && id) startQuiz(id);
    if(name==="home") renderHomeCourses();
    window.scrollTo({top:0});
    this.observeReveal();
  },
  bindNav(){
    document.getElementById("menu-btn").addEventListener("click", e=>{
      const links = document.getElementById("nav-links");
      const open = links.classList.toggle("open");
      e.currentTarget.setAttribute("aria-expanded", open);
    });
    document.getElementById("cta-enroll").addEventListener("click", ()=>{
      if(app.user){ location.hash = "#/courses"; }
      else { app.toast("Please login first to enroll 🎓"); app.openAuth(); }
    });
  },
  /* ---------- theme ---------- */
  bindTheme(){
    const btn = document.getElementById("theme-toggle");
    const set = t => { document.documentElement.dataset.theme = t; store.set("theme", t); btn.textContent = t==="dark" ? "☀️" : "🌙"; };
    set(store.get("theme","light"));
    btn.addEventListener("click", ()=> set(document.documentElement.dataset.theme==="dark" ? "light" : "dark"));
  },
  /* ---------- auth ---------- */
  openAuth(){ document.getElementById("auth-modal").hidden = false; },
  closeAuth(){ document.getElementById("auth-modal").hidden = true; },
  bindAuth(){
    const modal = document.getElementById("auth-modal");
    document.getElementById("auth-btn").addEventListener("click", ()=> this.user ? this.logout() : this.openAuth());
    modal.addEventListener("click", e=>{ if(e.target===modal || e.target.closest("[data-close]")) this.closeAuth(); });
    document.querySelectorAll(".tab").forEach(t=>t.addEventListener("click", ()=>{
      document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active", x===t));
      const login = t.dataset.tab==="login";
      document.getElementById("login-form").hidden = !login;
      document.getElementById("register-form").hidden = login;
    }));
    /* "Login here" link on the register form */
    document.getElementById("goto-login").addEventListener("click", ()=>{
      document.querySelector('.tab[data-tab="login"]').click();
    });

    /* ---------- login form ---------- */
    document.getElementById("login-form").addEventListener("submit", e=>{
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim().toLowerCase();
      const pass = document.getElementById("login-pass").value;
      const role = document.getElementById("login-role").value;
      const err = document.getElementById("login-error");
      if(!email.includes("@") || pass.length<6){ err.textContent = "Enter a valid email and a 6+ character password."; return; }
      /* ---- Owner/Admin login (restricted) ---- */
      if(role==="admin"){
        if(email!==OWNER_EMAIL){ err.textContent = "Admin access is restricted to the website owner."; return; }
        const owner = store.get("owner", null);
        if(!owner){ // first owner login sets the admin password
          store.set("owner", {pass});
          this.login({name:"Website Owner", email, role:"admin"});
          return;
        }
        if(owner.pass!==pass){ err.textContent = "Incorrect owner password."; return; }
        this.login({name:"Website Owner", email, role:"admin"});
        return;
      }
      /* ---- Student / Teacher login (unchanged) ---- */
      const users = store.get("users", []);
      const found = users.find(u=>u.email===email);
      if(found && found.pass!==pass){ err.textContent = "Incorrect password."; return; }
      this.login(found ? {name:found.name, email, role:found.role} : {name: email.split("@")[0], email, role});
    });

    /* ---------- registration form wiring ---------- */
    const form = document.getElementById("register-form");
    const pass = document.getElementById("reg-pass");
    const pass2 = document.getElementById("reg-pass2");

    /* password visibility toggles */
    form.querySelectorAll(".pass-toggle").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        const input = document.getElementById(btn.dataset.target);
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.textContent = show ? "🙈" : "👁";
        btn.setAttribute("aria-pressed", show);
        btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      });
    });

    /* live password strength meter */
    pass.addEventListener("input", ()=>{
      const v = pass.value, bar = document.getElementById("pass-strength");
      let score = 0;
      if(v.length>=6) score++;
      if(v.length>=10) score++;
      if(/[0-9]/.test(v) && /[a-zA-Z]/.test(v)) score++;
      if(/[^a-zA-Z0-9]/.test(v)) score++;
      bar.className = "strength s" + (v ? Math.min(score,4) : 0);
      this.setFieldError("err-reg-pass", "");
    });
    pass2.addEventListener("input", ()=> this.setFieldError("err-reg-pass2", ""));

    /* account type cards */
    form.querySelectorAll(".role-card").forEach(card=>{
      card.addEventListener("click", ()=>{
        form.querySelectorAll(".role-card").forEach(c=>{ c.classList.remove("active"); c.setAttribute("aria-checked","false"); });
        card.classList.add("active"); card.setAttribute("aria-checked","true");
        this.regRole = card.dataset.role;
        document.getElementById("owner-note").hidden = this.regRole !== "admin";
        this.setFieldError("err-reg-role", "");
      });
    });

    /* ---------- submit: validate + create account ---------- */
    form.addEventListener("submit", e=>{
      e.preventDefault();
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim().toLowerCase();
      const p1 = pass.value, p2 = pass2.value;
      const role = this.regRole;
      let ok = true;

      /* clear previous errors */
      ["err-reg-name","err-reg-email","err-reg-pass","err-reg-pass2","err-reg-role"].forEach(id=>this.setFieldError(id,""));
      document.getElementById("reg-error").textContent = "";

      if(name.length < 3){ this.setFieldError("err-reg-name","Please enter your full name (at least 3 characters)."); ok = false; }
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ this.setFieldError("err-reg-email","Please enter a valid email address."); ok = false; }
      if(p1.length < 6){ this.setFieldError("err-reg-pass","Password must be at least 6 characters."); ok = false; }
      if(p1 !== p2){ this.setFieldError("err-reg-pass2","Passwords do not match."); ok = false; }

      /* Owner/Admin registration is private: only the authorized owner email */
      if(role === "admin" && email !== OWNER_EMAIL){
        this.setFieldError("err-reg-role","Owner/Admin registration is restricted to the authorized owner email.");
        ok = false;
      }
      if(!ok) return;

      const users = store.get("users", []);
      if(users.some(u=>u.email===email)){ document.getElementById("reg-error").textContent = "This email is already registered. Please login."; return; }
      if(role === "admin"){
        if(store.get("owner", null)){ document.getElementById("reg-error").textContent = "An owner account already exists in this browser. Please login instead."; return; }
        store.set("owner", {pass:p1}); // first owner registration sets the admin password
        this.login({name:"Website Owner", email, role:"admin"});
        return;
      }
      users.push({name, email, pass:p1, role});
      store.set("users", users);
      this.login({name, email, role});
    });
  },
  /* small helper: show/clear an inline field error */
  setFieldError(id, msg){
    const el = document.getElementById(id);
    if(el) el.textContent = msg;
  },
  login(user){
    this.user = user; store.set("user", user);
    this.onLogin(user);
    this.closeAuth();
    this.toast(`Welcome, ${user.name}! 🎉`);
    this.route();
  },
  onLogin(user, silent){
    const btn = document.getElementById("auth-btn");
    btn.textContent = "Logout";
    if(!silent) this.toast(`Welcome, ${user.name}! 🎉`);
    if(user.role==="teacher") location.hash = "#/teacher";
    if(user.role==="admin") location.hash = "#/admin";
  },
  logout(){
    this.user = null; store.set("user", null);
    document.getElementById("auth-btn").textContent = "Login";
    this.toast("You have been logged out.");
    location.hash = "#/home";
  },
  requireLogin(msg){
    if(this.user) return true;
    this.toast(msg || "Please login first 🔐");
    this.openAuth();
    return false;
  },
  /* ---------- search ---------- */
  bindSearch(){
    const input = document.getElementById("global-search");
    let t;
    input.addEventListener("input", ()=>{ clearTimeout(t); t=setTimeout(()=>{
      const q = input.value.trim();
      if(location.hash.startsWith("#/courses") || q) { location.hash = "#/courses"; }
      renderCourses(q);
    }, 250); });
  },
  /* ---------- toast ---------- */
  toast(msg){
    const t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove("show"), 2600);
  },
  /* ---------- chat ---------- */
  bindChat(){
    const w = document.getElementById("chat-widget"), body = document.getElementById("chat-body");
    const open = ()=>{ w.hidden = false; document.getElementById("chat-fab").hidden = true; };
    const close = ()=>{ w.hidden = true; document.getElementById("chat-fab").hidden = false; };
    document.getElementById("chat-fab").addEventListener("click", open);
    document.getElementById("footer-chat").addEventListener("click", open);
    document.getElementById("chat-close").addEventListener("click", close);
    const reply = q => {
      const m = q.toLowerCase();
      if(m.includes("price")||m.includes("fee")) return "Course prices start at ₹799. You can see each price on the course card 💳";
      if(m.includes("certif")) return "Certificates are issued after course completion and can be verified on the Verify Certificate page 🏅";
      if(m.includes("refund")) return "We offer a 7-day refund window on all courses. Demo note: payments are simulated in this build.";
      if(m.includes("hi")||m.includes("hello")) return "Hello! 👋 Ask me about courses, fees or certificates.";
      return "Thanks for your message! A human advisor will reply shortly. Meanwhile, try the Courses page 😊";
    };
    document.getElementById("chat-form").addEventListener("submit", e=>{
      e.preventDefault();
      const inp = document.getElementById("chat-input");
      const text = inp.value.trim(); if(!text) return;
      const add = (cls, txt)=>{ const d=document.createElement("div"); d.className="msg "+cls; d.textContent=txt; body.appendChild(d); body.scrollTop=body.scrollHeight; };
      add("me", text); inp.value="";
      setTimeout(()=>add("bot", reply(text)), 500);
    });
    // seed greeting
    const d=document.createElement("div"); d.className="msg bot"; d.textContent="Hi! 👋 I'm Smart Support. How can I help you today?";
    body.appendChild(d);
  },
  /* ---------- reveal on scroll ---------- */
  observeReveal(){
    const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target);} }),{threshold:.12});
    document.querySelectorAll(".reveal:not(.in)").forEach(el=>io.observe(el));
  }
};
/* course card template shared by pages */
function courseCardHTML(c){
  return `<article class="card course-card">
    <div class="course-thumb" style="background:${c.grad}" aria-hidden="true">${c.icon}</div>
    <div class="course-body">
      <h3>${c.title}</h3>
      <div class="instructor"><span class="avatar">${c.instructor.split(" ").map(w=>w[0]).slice(0,2).join("")}</span> ${c.instructor}</div>
      <p style="color:var(--muted);font-size:.9rem">${c.desc}</p>
      <div class="meta"><span>⏱ ${c.duration}</span><span>👥 ${c.students.toLocaleString()}</span><span class="rating">★ ${c.rating}</span></div>
      <div class="price-row"><span class="price">₹${c.price.toLocaleString()}</span>
        <a class="btn btn-primary" href="#/course/${c.id}">View Course</a></div>
    </div></article>`;
}