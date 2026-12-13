/* Demo data for Smart Academy (clearly sample content) */
const COURSES = [
  {id:"math", title:"Mathematics Mastery", cat:"Mathematics", icon:"📐", grad:"linear-gradient(135deg,#4f7cff,#8b5cf6)",
   desc:"Algebra, geometry, trigonometry and calculus with step-by-step problem solving.",
   price:1999, rating:4.8, students:4210, duration:"32 hours", instructor:"Dr. Ravi Sharma", lessons:[
     {t:"Number systems refresher", d:"12:40"},{t:"Linear equations", d:"18:05"},{t:"Quadratic equations", d:"21:10"},
     {t:"Trigonometry basics", d:"19:32"},{t:"Limits & continuity", d:"24:18"},{t:"Derivatives practice", d:"27:00"}]},
  {id:"english", title:"English Learning Essentials", cat:"English Learning", icon:"📘", grad:"linear-gradient(135deg,#06b6d4,#4f7cff)",
   desc:"Grammar, vocabulary, reading and writing skills for academic and daily use.",
   price:999, rating:4.7, students:5340, duration:"24 hours", instructor:"Ms. Sara Ahmed", lessons:[
     {t:"Tenses made simple", d:"15:20"},{t:"Sentence structure", d:"13:45"},{t:"Vocabulary building", d:"11:30"},
     {t:"Reading comprehension", d:"17:10"},{t:"Letter & essay writing", d:"20:00"}]},
  {id:"prog", title:"Programming (Python, Java, C++)", cat:"Computer Courses", icon:"💻", grad:"linear-gradient(135deg,#8b5cf6,#ec4899)",
   desc:"Learn three languages from zero: logic, syntax, OOP and mini projects.",
   price:2999, rating:4.9, students:3890, duration:"45 hours", instructor:"Mr. Aditya Verma", lessons:[
     {t:"Programming logic & flowcharts", d:"14:00"},{t:"Python fundamentals", d:"22:15"},{t:"Java OOP concepts", d:"26:40"},
     {t:"C++ pointers & memory", d:"23:50"},{t:"Mini project: calculator app", d:"30:05"}]},
  {id:"webdev", title:"Web Development Bootcamp", cat:"Computer Courses", icon:"🌐", grad:"linear-gradient(135deg,#4f7cff,#06b6d4)",
   desc:"HTML, CSS, JavaScript and responsive design — build and publish real websites.",
   price:2499, rating:4.8, students:3120, duration:"40 hours", instructor:"Ms. Neha Joshi", lessons:[
     {t:"HTML structure & semantics", d:"16:30"},{t:"CSS layout with flex & grid", d:"25:10"},{t:"JavaScript basics", d:"28:45"},
     {t:"Responsive design", d:"19:20"},{t:"Project: portfolio website", d:"35:00"}]},
  {id:"ai", title:"Artificial Intelligence Basics", cat:"Computer Courses", icon:"🤖", grad:"linear-gradient(135deg,#8b5cf6,#4f7cff)",
   desc:"Intro to ML concepts, neural networks and building your first AI model.",
   price:3499, rating:4.9, students:2210, duration:"36 hours", instructor:"Dr. Ravi Sharma", lessons:[
     {t:"What is AI?", d:"12:00"},{t:"Machine learning concepts", d:"24:30"},{t:"Neural networks intro", d:"27:15"},
     {t:"Your first model in Python", d:"31:40"}]},
  {id:"msoffice", title:"Microsoft Office Pro", cat:"Computer Courses", icon:"📄", grad:"linear-gradient(135deg,#16a34a,#4f7cff)",
   desc:"Word, Excel (formulas & charts), PowerPoint and Outlook for office productivity.",
   price:799, rating:4.6, students:6480, duration:"20 hours", instructor:"Mr. Aditya Verma", lessons:[
     {t:"Word formatting masterclass", d:"18:00"},{t:"Excel formulas & functions", d:"26:20"},{t:"Excel charts & pivot tables", d:"22:10"},
     {t:"PowerPoint that impresses", d:"15:45"}]},
  {id:"science", title:"Science (Physics • Chem • Bio)", cat:"Science", icon:"🔬", grad:"linear-gradient(135deg,#f59e0b,#ec4899)",
   desc:"Concept-first science with experiments, animations and exam-focused revision.",
   price:1799, rating:4.7, students:2980, duration:"38 hours", instructor:"Dr. Priya Nair", lessons:[
     {t:"Motion & Newton's laws", d:"20:15"},{t:"Chemical bonding", d:"18:40"},{t:"Human circulatory system", d:"21:05"},
     {t:"Electricity & circuits", d:"19:30"},{t:"Exam revision sprint", d:"25:00"}]},
  {id:"spoken", title:"Spoken English & Communication", cat:"Spoken English", icon:"🗣️", grad:"linear-gradient(135deg,#ec4899,#8b5cf6)",
   desc:"Fluency, pronunciation, group discussion and interview communication skills.",
   price:1299, rating:4.8, students:4760, duration:"18 hours", instructor:"Ms. Sara Ahmed", lessons:[
     {t:"Everyday conversation practice", d:"14:20"},{t:"Pronunciation clinic", d:"12:50"},{t:"Group discussion skills", d:"16:00"},
     {t:"Interview English", d:"18:30"}]},
  {id:"design", title:"Graphic Design with Canva & Figma", cat:"Skill Development", icon:"🎨", grad:"linear-gradient(135deg,#f59e0b,#4f7cff)",
   desc:"Design posters, logos and social media creatives using free professional tools.",
   price:1499, rating:4.7, students:1980, duration:"22 hours", instructor:"Ms. Neha Joshi", lessons:[
     {t:"Design principles", d:"13:10"},{t:"Color & typography", d:"15:40"},{t:"Poster design in Canva", d:"20:00"},
     {t:"UI screens in Figma", d:"24:30"}]}
];
const CATEGORIES = ["All","Mathematics","English Learning","Computer Courses","Science","Spoken English","Skill Development"];

/* One demo quiz per course (5 MCQs each, generic subject questions) */
const QUIZZES = {
  math:[["What is the value of x in 2x + 6 = 14?",["2","4","6","8"],1],
        ["The roots of x² − 9 = 0 are:",["±3","±9","3 only","No real roots"],0],
        ["sin 30° equals:",["0","0.5","1","√3/2"],1],
        ["Derivative of x² is:",["x","2x","x²/2","2"],1],
        ["Sum of angles in a triangle:",["90°","180°","270°","360°"],1]],
  english:[["Which sentence is correct?",["He go to school.","He goes to school.","He going school.","He gone school."],1],
        ["Synonym of 'happy':",["Sad","Joyful","Angry","Tired"],1],
        ["Past tense of 'write':",["Writed","Wrote","Written","Writing"],1],
        ["Choose the correct spelling:",["Recieve","Receive","Receeve","Reiceve"],1],
        ["A synonym of 'begin' is:",["Finish","Start","Middle","End"],1]],
  prog:[["Python is:",["A markup language","An interpreted language","Only for web","A database"],1],
        ["Which keyword defines a function in Python?",["func","def","function","define"],1],
        ["In Java, OOP stands for:",["Object Oriented Programming","Open Office Program","Ordered Operations","Option Pack"],0],
        ["A pointer is used in:",["Python","C++","HTML","CSS"],1],
        ["Which loop runs at least once?",["for","while","do-while","none"],2]],
  webdev:["HTML stands for:",["Hyper Text Markup Language","High Text Machine Language","Hyper Transfer Markup Language","Home Tool Markup Language"],0],
  ai:[["ML stands for:",["Machine Learning","Magic Logic","Multiple Layers","Main Language"],0],
      ["Neural networks are inspired by:",["Cars","The human brain","Computers","Ants"],1]],
  msoffice:[["Excel formula starts with:",["#","=","@","&"],1],
      ["Pivot tables are used for:",["Drawing","Summarising data","Email","Slides"],1]],
  science:[["Newton's second law is:",["F = ma","E = mc²","PV = nRT","v = u + at"],0],
      ["The powerhouse of the cell is:",["Nucleus","Mitochondria","Ribosome","Cell wall"],1]],
  spoken:[["Which is a polite request?",["Give me water.","Could you please pass the water?","Water now.","You give water."],1],
      ["GD in interviews means:",["Group Discussion","General Data","Good Day","Grade Decision"],0]],
  design:[["Which pair are complementary colors?",["Red & green","Blue & black","White & grey","Pink & red"],0],
      ["Figma is mainly used for:",["Video editing","UI design","Accounting","Email"],1]]
};
/* fill short quizzes to 5 questions with generic ones */
const GENERIC = [["Which skill does Smart Academy help you build?",["Only maths","Many skills","Nothing","Only sports"],1],
  ["Best way to learn from a video lecture?",["Watch while sleeping","Pause, practice, take notes","Skip everything","Watch at 5x"],1],
  ["What should you do after finishing a course?",["Forget it","Download your certificate","Delete your account","Ignore tests"],1],
  ["Live classes let you:",["Ask doubts in real time","Nothing","Skip teachers","Avoid learning"],0],
  ["Certificates from Smart Academy can be verified:",["Never","By certificate ID on the website","Only by phone","By guessing"],1]];
Object.keys(QUIZZES).forEach(k=>{ while(QUIZZES[k].length<5) QUIZZES[k].push(GENERIC[QUIZZES[k].length % GENERIC.length]); QUIZZES[k]=QUIZZES[k].slice(0,5); });

/* Storage helpers (localStorage demo persistence) */
const store = {
  get(k, fb){ try{ return JSON.parse(localStorage.getItem("sa_"+k)) ?? fb; }catch(e){ return fb; } },
  set(k, v){ try{ localStorage.setItem("sa_"+k, JSON.stringify(v)); }catch(e){ console.warn("Storage full", e); } }
};