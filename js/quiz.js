/* Timed MCQ quiz engine with instant results, analytics and certificate issue */
function startQuiz(courseId){
  const c = COURSES.find(x=>x.id===courseId);
  const root = document.getElementById("quiz-root");
  if(!c){ root.innerHTML = "<p>Quiz not found.</p>"; return; }
  if(!app.user){ root.innerHTML = loginPrompt("student"); return; }
  const qs = QUIZZES[courseId] || QUIZZES.math;
  let qIndex = 0, score = 0, answers = [], timeLeft = 300, timerId;
  root.innerHTML = `
  <div class="card quiz-q">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
      <h2 style="margin:0;font-size:1.2rem">${c.title} — Online Test</h2>
      <span class="timer" id="quiz-timer" aria-live="off">⏱ 05:00</span>
    </div>
    <div class="progress-bar" style="margin-bottom:1.2rem"><span id="quiz-progress" style="width:0%"></span></div>
    <div id="quiz-question"></div>
  </div>`;
  const qEl = document.getElementById("quiz-question");
  function showQ(){
    const [q, opts] = qs[qIndex];
    qEl.innerHTML = `<h3 style="margin-bottom:1rem">Q${qIndex+1}. ${q}</h3>
      ${opts.map((o,i)=>`<button class="opt" data-i="${i}">${o}</button>`).join("")}
      <p style="color:var(--muted);font-size:.85rem">Question ${qIndex+1} of ${qs.length}</p>`;
    document.getElementById("quiz-progress").style.width = (qIndex/qs.length*100)+"%";
    qEl.querySelectorAll(".opt").forEach(b=>b.addEventListener("click", ()=>pick(+b.dataset.i)));
  }
  function pick(i){
    const correct = qs[qIndex][2];
    answers.push(i);
    qEl.querySelectorAll(".opt").forEach((b,bi)=>{
      b.disabled = true;
      if(bi===correct) b.classList.add("correct");
      else if(bi===i) b.classList.add("wrong");
    });
    if(i===correct) score++;
    setTimeout(()=>{
      qIndex++;
      if(qIndex < qs.length) showQ(); else finish();
    }, 900);
  }
  function finish(){
    clearInterval(timerId);
    const passed = score >= 3;
    const record = {user:app.user.email, course:courseId, score, date:new Date().toISOString()};
    const scores = store.get("scores", []); scores.push(record); store.set("scores", scores);
    let certHTML = "";
    if(passed){
      const allDone = store.get("progress_"+courseId, {done:[]}).done.length === c.lessons.length;
      let certId = null;
      if(allDone){
        const certs = store.get("certificates", []);
        const existing = certs.find(x=>x.user===app.user.email && x.course===courseId);
        if(existing){ certId = existing.certId; }
        else {
          certId = "SA-2025-" + Math.floor(1000 + Math.random()*9000);
          certs.push({user:app.user.email, name:app.user.name, course:courseId, certId, date:new Date().toISOString()});
          store.set("certificates", certs);
        }
        certHTML = `<a class="btn btn-primary" href="#/verify">🏅 Certificate issued — ID ${certId}</a>`;
      } else {
        certHTML = `<p style="color:var(--muted)">Finish all ${c.lessons.length} lessons in the course to unlock your certificate.</p>`;
      }
    }
    root.innerHTML = `<div class="card result-card">
      <h2>${passed ? "🎉 Congratulations!" : "📚 Keep practising"}</h2>
      <div class="score">${score}/${qs.length}</div>
      <p class="lead" style="margin-inline:auto">${passed ? "You passed the test." : "Score 3 or more to pass. You can retake the test."}</p>
      <div class="row" style="justify-content:center">
        <button class="btn btn-ghost" onclick="startQuiz('${courseId}')">Retake Test</button>
        <a class="btn btn-primary" href="#/dashboard">View Analytics</a>
      </div>
      <div style="margin-top:1.4rem">${certHTML}</div>
    </div>`;
  }
  timerId = setInterval(()=>{
    timeLeft--;
    const m = String(Math.floor(timeLeft/60)).padStart(2,"0"), s = String(timeLeft%60).padStart(2,"0");
    document.getElementById("quiz-timer").textContent = `⏱ ${m}:${s}`;
    if(timeLeft<=0){ clearInterval(timerId); finish(); }
  }, 1000);
  showQ();
}
/* Certificate verification */
document.addEventListener("submit", e=>{
  if(e.target.id!=="verify-form") return;
  e.preventDefault();
  const id = document.getElementById("cert-id").value.trim().toUpperCase();
  const out = document.getElementById("verify-result");
  const cert = store.get("certificates", []).find(c=>c.certId===id);
  out.innerHTML = cert
    ? `<div class="card" style="padding:1.4rem;margin-top:1.2rem;border-left:5px solid var(--success)">
        <span class="badge ok">✔ Verified</span>
        <p style="margin-top:.6rem"><strong>${cert.name}</strong> successfully completed
        <strong>${COURSES.find(c=>c.id===cert.course)?.title||cert.course}</strong> on ${new Date(cert.date).toLocaleDateString()}.</p></div>`
    : `<div class="card" style="padding:1.4rem;margin-top:1.2rem;border-left:5px solid var(--error)">
        <span class="badge warn">✖ Not found</span>
        <p style="margin-top:.6rem">No certificate matches this ID in this browser's records. In production this checks the central database.</p></div>`;
});