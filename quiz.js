/* ================================================
   PUP Online Assessment System — Quiz Logic v3
   Student    : Ghani Regina Gold B. San Luis
   Instructor : Arlene Canlas
   Course     : CMPE 364 — Web and Mobile Systems
   AY         : 2024–2025, Second Semester
   ================================================ */
"use strict";

// Session guard (prevents starting quiz without login)
(function enforceSession(){
  try {
    if (!localStorage.getItem('studentLoggedIn')) {
      window.location.href = 'login.html';
      return;
    }
  } catch (e) {
    window.location.href = 'login.html';
  }
})();

// Attempt history key must be declared before any handlers use it.
const ATTEMPTS_KEY     = "studentAttempts";
const MAX_ATTEMPTS     = 20;   // cap stored history so localStorage doesn't bloat


const LETTERS    = ["A","B","C","D","E"];

// SVG circle circumferences (2 * PI * r)
const TIMER_CIRCLE_R = 24; // matches <circle r="24" ...> in index.html
const SCORE_CIRCLE_R = 85; // matches <circle r="85" ...> in index.html
const CIRC_TIMER = 2 * Math.PI * TIMER_CIRCLE_R;
const CIRC_SCORE = 2 * Math.PI * SCORE_CIRCLE_R;


// ── QUESTION BANK ──────────────────────────────────────────────────────
const QUESTION_BANK = {
  "CMPE 103": {
    name: "Object Oriented Programming",
    color: "#0d9488",
    faculty: "Avena, Godofredo",
    questions: [
      { text: "Which OOP concept allows a class to inherit properties from multiple parent classes?", options: ["Polymorphism","Multiple inheritance","Encapsulation","Abstraction"], correct: 1 },
      { text: "What is the term for hiding internal implementation details and exposing only the interface?", options: ["Inheritance","Polymorphism","Encapsulation","Composition"], correct: 2 },
      { text: "In Java, which keyword is used to inherit from a parent class?", options: ["implements","inherits","extends","super"], correct: 2 },
      { text: "Which of the following best describes polymorphism?", options: ["A class having multiple constructors","An object taking many forms","Hiding data from outside classes","Inheriting from multiple classes"], correct: 1 },
      { text: "What is a constructor?", options: ["A method that destroys objects","A special method called when an object is created","A method that returns a value","A static method in a class"], correct: 1 },
      { text: "Which access modifier makes a member accessible only within its own class?", options: ["public","protected","private","default"], correct: 2 },
      { text: "What is an abstract class?", options: ["A class with no methods","A class that cannot be instantiated directly","A class with only static methods","A class imported from another package"], correct: 1 },
      { text: "What does the 'super' keyword refer to in OOP?", options: ["The current class","The parent class","The child class","A static method"], correct: 1 },
      { text: "Which design pattern ensures only one instance of a class exists?", options: ["Factory","Observer","Singleton","Decorator"], correct: 2 },
      { text: "What is method overriding?", options: ["Defining multiple methods with the same name but different parameters","Redefining a parent class method in a child class","Calling a method multiple times","Hiding a method with private access"], correct: 1 }
    ]
  },
  "CMPE 203": {
    name: "Numerical Methods",
    color: "#7c3aed",
    faculty: "Lacatan, Luisito",
    questions: [
      { text: "Which numerical method uses the formula x_(n+1) = x_n − f(x_n)/f′(x_n) to find roots?", options: ["Bisection method","Secant method","Newton-Raphson method","False position method"], correct: 2 },
      { text: "What is the main advantage of the bisection method over Newton-Raphson?", options: ["Faster convergence","Guaranteed convergence for continuous functions","Does not need initial guess","Works with complex numbers"], correct: 1 },
      { text: "Gaussian elimination is primarily used to solve:", options: ["Differential equations","Systems of linear equations","Nonlinear equations","Eigenvalue problems"], correct: 1 },
      { text: "The order of convergence of the Newton-Raphson method is:", options: ["Linear","Quadratic","Cubic","Logarithmic"], correct: 1 },
      { text: "Which integration rule approximates the area under a curve using trapezoids?", options: ["Simpson's 1/3 rule","Simpson's 3/8 rule","Trapezoidal rule","Midpoint rule"], correct: 2 },
      { text: "Round-off error arises from:", options: ["Truncating the Taylor series","Finite precision of computers","Poor initial guesses","Large step sizes"], correct: 1 },
      { text: "What is the interpolation method that uses all data points with a single polynomial?", options: ["Linear interpolation","Lagrange interpolation","Newton forward difference","Spline interpolation"], correct: 1 },
      { text: "In the Runge-Kutta method, RK4 uses how many slope estimates per step?", options: ["2","3","4","6"], correct: 2 },
      { text: "Which method for solving ODEs is a predictor-corrector method?", options: ["Euler's method","Runge-Kutta","Adams-Bashforth-Moulton","Gauss-Seidel"], correct: 2 },
      { text: "The condition number of a matrix relates to:", options: ["Its determinant","Its sensitivity to input perturbations","Number of eigenvalues","Its transpose"], correct: 1 }
    ]
  },
  "CMPE 204": {
    name: "Advanced Engineering Mathematics",
    color: "#0891b2",
    faculty: "Bautista, Marlon Jhon",
    questions: [
      { text: "The Laplace transform of f(t) = 1 is:", options: ["s","1/s","1/s²","eˢ"], correct: 1 },
      { text: "What type of roots does the characteristic equation r² + r − 6 = 0 yield?", options: ["Complex conjugate roots","Repeated roots","Two distinct real roots","No roots"], correct: 2 },
      { text: "Which theorem is used to find the probability of an event given prior knowledge?", options: ["Bayes' theorem","Central limit theorem","Law of large numbers","De Moivre's theorem"], correct: 0 },
      { text: "The Z-transform is the discrete-time analog of:", options: ["Fourier transform","Laplace transform","Wavelet transform","Hilbert transform"], correct: 1 },
      { text: "A matrix A is said to be orthogonal if:", options: ["A = Aᵀ","Aᵀ · A = I","A² = I","det(A) = 0"], correct: 1 },
      { text: "The Fourier series represents a periodic function as a sum of:", options: ["Polynomials","Exponentials","Sines and cosines","Logarithms"], correct: 2 },
      { text: "Which method finds particular solutions of non-homogeneous ODEs by assuming a trial function?", options: ["Variation of parameters","Undetermined coefficients","Separation of variables","Integrating factor"], correct: 1 },
      { text: "Eigenvalues of a real symmetric matrix are always:", options: ["Complex","Real","Zero","Negative"], correct: 1 },
      { text: "The convolution theorem states that convolution in the time domain corresponds to ___ in the frequency domain.", options: ["Addition","Differentiation","Multiplication","Division"], correct: 2 },
      { text: "A partial differential equation involves derivatives with respect to:", options: ["One variable only","Two or more independent variables","Complex variables only","Discrete variables only"], correct: 1 }
    ]
  },
  "CMPE 307": {
    name: "Basic Occupational Health & Safety",
    color: "#d97706",
    faculty: "Nudalo, Crescel Charmaine",
    questions: [
      { text: "What does OSHA stand for?", options: ["Occupational Safety and Health Administration","Occupational Standards and Hazard Assessment","Organizational Safety and Health Act","Office of Safety Hazard Analysis"], correct: 0 },
      { text: "A Safety Data Sheet (SDS) provides information about:", options: ["Employee salaries","Chemical hazards and safe handling","Workplace productivity metrics","Legal employment contracts"], correct: 1 },
      { text: "Which type of fire extinguisher is safe to use on electrical fires?", options: ["Class A","Class B","Class C","Class D"], correct: 2 },
      { text: "Ergonomics in the workplace primarily aims to:", options: ["Increase production speed","Reduce physical stress and injury risk","Decrease employee benefits","Improve software efficiency"], correct: 1 },
      { text: "The 'hierarchy of controls' places which option at the top as most effective?", options: ["Personal Protective Equipment","Administrative controls","Engineering controls","Elimination of the hazard"], correct: 3 },
      { text: "What does PPE stand for?", options: ["Personal Protective Equipment","Public Protection Engineering","Preventive Protocol Evaluation","Physical Prevention Equipment"], correct: 0 },
      { text: "Which of the following is NOT a common ergonomic risk factor?", options: ["Repetitive motion","Awkward postures","Wearing prescription glasses","Forceful exertions"], correct: 2 },
      { text: "In a standard evacuation plan, assembly points should be located:", options: ["Inside the building","Near hazardous materials storage","Away from the building and all hazard zones","On the rooftop"], correct: 2 },
      { text: "Noise-induced hearing loss is caused by prolonged exposure to sounds above approximately:", options: ["50 dB","70 dB","85 dB","100 dB"], correct: 2 },
      { text: "What color is typically used for safety signs indicating caution or warning?", options: ["Red","Blue","Yellow","Green"], correct: 2 }
    ]
  },
  "CMPE 364": {
    name: "Web and Mobile Systems",
    color: "#16a34a",
    faculty: "Canlas, Arlene",
    questions: [
      { text: "Which HTTP method is typically used to update an existing resource?", options: ["GET","POST","PUT","DELETE"], correct: 2 },
      { text: "What does REST stand for?", options: ["Remote Execution State Transfer","Representational State Transfer","Real-time Embedded System Transfer","Reliable Exchange of Structured Text"], correct: 1 },
      { text: "In mobile development, which architectural pattern separates UI from business logic?", options: ["Singleton","MVC (Model-View-Controller)","Observer","Factory"], correct: 1 },
      { text: "What does the CSS property 'flex-direction: column' do?", options: ["Arranges flex items horizontally","Arranges flex items vertically","Disables flexbox layout","Centers items in the container"], correct: 1 },
      { text: "Which Web API is used to store key-value data locally in the browser?", options: ["sessionStorage only","IndexedDB only","localStorage","CacheStorage"], correct: 2 },
      { text: "What is the primary purpose of a service worker in web development?", options: ["Server-side rendering of HTML","Background sync and offline support","Relational database management","HTML syntax validation"], correct: 1 },
      { text: "In Android development, which file declares app permissions and components?", options: ["MainActivity.java","build.gradle","AndroidManifest.xml","res/layout/activity_main.xml"], correct: 2 },
      { text: "Which of the following is a JavaScript runtime environment for server-side development?", options: ["Angular","React","Node.js","Vue.js"], correct: 2 },
      { text: "What does API stand for?", options: ["Application Programming Interface","Automated Protocol Integration","Applied Program Interchange","Active Process Initialization"], correct: 0 },
      { text: "Which CSS unit is relative to the root element's font size?", options: ["em","px","rem","vh"], correct: 2 }
    ]
  },
  "ECEN 011": {
    name: "Fundamentals of Electronic Circuits",
    color: "#dc2626",
    faculty: "Fernando, Ronald",
    questions: [
      { text: "Ohm's Law states that the voltage V equals:", options: ["P/I","I² × R","I × R","I / R"], correct: 2 },
      { text: "What does a capacitor store?", options: ["Magnetic energy only","Electrical charge (energy in electric field)","Steady-state current","Resistance"], correct: 1 },
      { text: "In a series circuit, the current through each component is:", options: ["Different for each component","The same throughout","Proportional to resistance","Always zero"], correct: 1 },
      { text: "Which semiconductor device allows current to flow in only one direction?", options: ["Resistor","Capacitor","Diode","Inductor"], correct: 2 },
      { text: "The SI unit of capacitance is:", options: ["Henry (H)","Ohm (Ω)","Farad (F)","Siemens (S)"], correct: 2 },
      { text: "Kirchhoff's Voltage Law states that the algebraic sum of voltages around any closed loop is:", options: ["Equal to the source voltage","Zero","Equal to the total load","Infinite"], correct: 1 },
      { text: "An NPN transistor is in saturation when:", options: ["Both junctions are reverse-biased","Base-emitter is forward, collector-base is reverse","Both junctions are forward-biased","Base current is zero"], correct: 2 },
      { text: "What is the purpose of a voltage divider circuit?", options: ["To amplify the input voltage","To produce a fraction of the input voltage","To store electrical charge","To generate a constant current"], correct: 1 },
      { text: "The Thevenin equivalent circuit consists of:", options: ["A current source in parallel with a resistance","A voltage source in series with a resistance","Two independent voltage sources","A resistor and capacitor in parallel"], correct: 1 },
      { text: "An ideal op-amp has:", options: ["Zero input impedance and finite gain","Finite gain and non-zero output impedance","Infinite input impedance and zero output impedance","Non-zero output impedance and unity gain"], correct: 2 }
    ]
  },
  "ENGL 013": {
    name: "Technical Report Writing",
    color: "#9333ea",
    faculty: "Valderama, Emmanuel",
    questions: [
      { text: "What is the primary purpose of an executive summary in a technical report?", options: ["To list all references used","To provide a brief overview for decision-makers","To describe the methodology in full detail","To include all raw data collected"], correct: 1 },
      { text: "Which of the following is NOT a standard section of a formal technical report?", options: ["Abstract","Methodology","Conclusion","Social media profile"], correct: 3 },
      { text: "In technical writing, the active voice is generally preferred because it:", options: ["Is grammatically more complex","Is clearer and more direct","Uses more words","Is required by IEEE standards"], correct: 1 },
      { text: "Which citation style is most commonly used in engineering technical reports?", options: ["MLA","Chicago","IEEE","Harvard"], correct: 2 },
      { text: "A technical memo differs from a formal report primarily in:", options: ["Length and formality","Mandatory use of citations","Inclusion of charts and graphs","The language register"], correct: 0 },
      { text: "Which type of visual aid is best for showing a trend over time?", options: ["Pie chart","Bar chart","Line graph","Data table"], correct: 2 },
      { text: "Plagiarism in technical writing is defined as:", options: ["Using too many citations","Using others' work without proper attribution","Writing predominantly in passive voice","Excessive use of jargon"], correct: 1 },
      { text: "The 'audience analysis' step in technical writing helps the writer determine:", options: ["The appropriate font size","The target word count","The appropriate level of technical detail","The margin and page size"], correct: 2 },
      { text: "Which section of a technical report explains how the data was gathered and analyzed?", options: ["Introduction","Conclusion","Methodology","Appendix"], correct: 2 },
      { text: "A well-written technical document should prioritize:", options: ["Creativity and narrative flair","Clarity and precision","Maximum length and detail","Literary and poetic style"], correct: 1 }
    ]
  }
};

// QUESTION_BANK_EFFECTIVE
// Allows optional instructor custom question injection stored in localStorage.
const QUESTION_BANK_EFFECTIVE = (function getEffectiveQuestionBank() {
  try {
    const raw = localStorage.getItem('questionBankCustom');
    if (!raw) return QUESTION_BANK;
    const parsed = JSON.parse(raw);
    const merged = JSON.parse(JSON.stringify(QUESTION_BANK));
    Object.keys(parsed || {}).forEach(code => {
      if (merged[code] && Array.isArray(parsed[code]?.questions)) {
        merged[code].questions = parsed[code].questions;
      }
    });
    return merged;
  } catch {
    return QUESTION_BANK;
  }
})();

// ── STATE ──────────────────────────────────────────────────────────────
const state = {
  selectedSubjects: new Set(),
  quizQuestions:    [],

  // shuffle settings
  shuffleQuestions: true,
  shuffleChoices: false,
  take: {
    current: 0,
    answers: [],
    locked: [],
    // timing analytics
    questionTimes: [], // per question: seconds spent (number)
    startedAtMs: 0
  },
  timerSec:         30,
  qPerSubject:      5,
  timerInterval:    null,
  timeLeft:         0
};


// ── AUTOSAVE / RESUME (localStorage) ────────────────────────────────────
const PROGRESS_KEY = "quizProgress";
const PROGRESS_VERSION = 1;

function getProgressData(){
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function clearProgressData(){
  try { localStorage.removeItem(PROGRESS_KEY); } catch {}
}

function serializeProgress(){
  // selectedSubjects stored as array for JSON
  return {
    version: PROGRESS_VERSION,
    savedAtMs: Date.now(),
    selectedSubjects: [...state.selectedSubjects],
    timerSec: state.timerSec,
    qPerSubject: state.qPerSubject,
    shuffleQuestions: state.shuffleQuestions,
    shuffleChoices: state.shuffleChoices,
    quizQuestions: state.quizQuestions,
    take: {
      current: state.take.current,
      answers: state.take.answers,
      locked: state.take.locked,
      questionTimes: state.take.questionTimes,
      startedAtMs: state.take.startedAtMs
    },
    timeLeft: state.timeLeft
  };
}


function saveProgressData(){
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(serializeProgress()));
  } catch {}
}

function scheduleAutoSave(){
  // avoid excessive writes: coalesce within the same second
  if (scheduleAutoSave._lock) return;
  scheduleAutoSave._lock = true;
  setTimeout(() => {
    scheduleAutoSave._lock = false;
    saveProgressData();
  }, 250);
}


function restoreIfNeeded(){

  const data = getProgressData();
  if (!data || data.version !== PROGRESS_VERSION) return false;

  // Basic sanity checks
  if (!data.quizQuestions || !data.take) return false;
  if (!Array.isArray(data.take.answers) || !Array.isArray(data.take.locked)) return false;

  // Restore state
  clearInterval(state.timerInterval);
  state.selectedSubjects = new Set(Array.isArray(data.selectedSubjects) ? data.selectedSubjects : []);
  state.quizQuestions = data.quizQuestions;
  state.timerSec = data.timerSec ?? 30;
  state.qPerSubject = data.qPerSubject ?? 5;
  state.shuffleQuestions = data.shuffleQuestions ?? state.shuffleQuestions;
  state.shuffleChoices = data.shuffleChoices ?? state.shuffleChoices;


  state.take.current = data.take.current ?? 0;
  state.take.answers = data.take.answers;
  state.take.locked = data.take.locked;
  state.take.questionTimes = data.take.questionTimes || new Array(state.quizQuestions.length).fill(null);
  state.take.startedAtMs = data.take.startedAtMs || 0;

  // Resume timer for current question
  // If startedAtMs is 0 => quiz was likely just loaded between timer starts.
  if (typeof data.timeLeft === "number") {
    // Recompute remaining based on elapsed since save
    const elapsedSec = Math.max(0, (Date.now() - (data.savedAtMs || Date.now())) / 1000);
    state.timeLeft = Math.max(0, Math.floor(data.timeLeft - elapsedSec + 0.0001));
  } else {
    state.timeLeft = state.timerSec;
  }

  showPage("page-take");
  renderQuestion();
  showToast("↩ Resuming your saved session...", 4000);

  // If current question is not locked and there is time left, resume.

  if (!state.take.locked[state.take.current] && state.timeLeft > 0) {
    // ensure startedAtMs aligns with new timer window
    state.take.startedAtMs = Date.now();
    startTimer();
  } else {
    // if time already ran out, let existing logic render locked state
    // (timer would have locked it already in previous session)
    state.take.startedAtMs = 0;
  }

  return true;
}


// ── PAGE SWITCHING ─────────────────────────────────────────────────────
function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ── TOAST ──────────────────────────────────────────────────────────────
let toastTimer = null;
function showToast(msg, ms = 3200) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), ms);
}

// ── SUBJECT GRID ──────────────────────────────────────────────────────
function buildSubjectGrid() {
  const grid = document.getElementById("subjects-grid");
  Object.entries(QUESTION_BANK).forEach(([code, subj]) => {
    const card = document.createElement("div");
    card.className = "subject-card";
    card.dataset.code = code;
    card.style.setProperty("--card-color", subj.color);
    card.innerHTML = `
      <div class="check-icon">✓</div>
      <div class="subj-code" style="background:${subj.color}">${code}</div>
      <div class="subj-name">${subj.name}</div>
      <div class="subj-count">${subj.questions.length} questions available</div>
    `;
    card.addEventListener("click", () => toggleSubject(code, card));
    grid.appendChild(card);
  });
}

function updateSelectedCount() {
  const n = state.selectedSubjects.size;
  const txt = document.getElementById("sel-text");
  if (n === 0) {
    txt.textContent = "No subjects selected. Please choose at least one to proceed.";
  } else {
    const total = [...state.selectedSubjects].reduce(
      (a, c) => a + Math.min(state.qPerSubject, QUESTION_BANK[c].questions.length), 0
    );
    txt.textContent = `${n} subject${n > 1 ? "s" : ""} selected — ${total} questions will be generated.`;
  }
  const summary = document.getElementById("cta-summary");
  if (summary) {
    summary.textContent = n === 0
      ? "Configure your assessment above before proceeding."
      : `${n} subject${n > 1 ? "s" : ""} · ${state.qPerSubject} questions each · ${state.timerSec}s per question`;
  }
}

// ── NAV LINK ROUTING ──────────────────────────────────────────────────
(function initNavLinks(){
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      const target = link.dataset.target;
      if (!target) return;
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('nav-active'));
      link.classList.add('nav-active');
      showPage(target);
      if (target === 'page-modules')   buildModulesPage();
      if (target === 'page-gradebook') buildGradebookPage();
      if (target === 'page-profile')   buildProfilePage();
      if (target === 'page-help')      buildHelpPage();
    });
  });

  // Back buttons
  ['modules','gradebook','profile','help'].forEach(name => {
    const btn = document.getElementById(`btn-${name}-home`);
    if (btn) btn.addEventListener('click', () => {
      showPage('page-home');
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('nav-active'));
      const homeLink = document.querySelector('.nav-link[data-target="page-home"]');
      if (homeLink) homeLink.classList.add('nav-active');
    });
  });

  // Grade book clear
  const clearBtn = document.getElementById('btn-gradebook-clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (!confirm('Clear all attempt history? This cannot be undone.')) return;
      localStorage.removeItem(ATTEMPTS_KEY);
      buildGradebookPage();
      showToast('Attempt history cleared.');
    });
  }
})();

// ── COURSE MODULES PAGE ───────────────────────────────────────────────
function buildModulesPage() {
  const grid = document.getElementById('modules-grid');
  if (!grid) return;

  const schedules = {
    'CMPE 103': { units: '2.0', lec: '0', lab: '6', sched: 'TH/TH 07:30–10:30 / 10:30–13:30', section: 'BSCPE 1-5' },
    'CMPE 203': { units: '3.0', lec: '3', lab: '0', sched: 'M/M 07:30–09:00 / 09:00–10:30', section: 'BSCPE 2-6' },
    'CMPE 204': { units: '3.0', lec: '3', lab: '0', sched: 'W 10:30–13:30', section: 'BSCPE 2-1' },
    'CMPE 307': { units: '3.0', lec: '3', lab: '0', sched: 'M 10:30–13:30', section: 'BSCPE 3-5' },
    'CMPE 364': { units: '3.0', lec: '2', lab: '3', sched: 'T/T/T 08:00–09:00 / 09:00–11:00 / 11:30–13:30', section: 'BSCPE 3-7' },
    'ECEN 011': { units: '4.0', lec: '3', lab: '3', sched: 'T/TH 18:00–21:00', section: 'BSCPE 2-5' },
    'ENGL 013': { units: '3.0', lec: '3', lab: '0', sched: 'S 15:00–18:00', section: 'BSCPE 1-1P' },
  };

  grid.innerHTML = Object.entries(QUESTION_BANK).map(([code, subj]) => {
    const s = schedules[code] || {};
    return `
      <div class="module-card">
        <div class="module-card-header">
          <span class="module-code-badge" style="background:${subj.color}">${code}</span>
          <span class="module-card-name">${subj.name}</span>
        </div>
        <div class="module-meta-row"><span>Faculty</span><strong>${subj.faculty}</strong></div>
        <div class="module-meta-row"><span>Section</span><strong>${s.section || '—'}</strong></div>
        <div class="module-meta-row"><span>Schedule</span><strong>${s.sched || '—'}</strong></div>
        <div class="module-meta-row"><span>Units</span><strong>${s.units || '—'}</strong></div>
        <div class="module-meta-row"><span>Lec / Lab hrs</span><strong>${s.lec || '0'} / ${s.lab || '0'}</strong></div>
        <div class="module-meta-row"><span>Questions in bank</span><strong>${subj.questions.length}</strong></div>
      </div>
    `;
  }).join('');
}

// ── GRADE BOOK PAGE ───────────────────────────────────────────────────
function buildGradebookPage() {
  const summaryEl = document.getElementById('gradebook-summary');
  const listEl    = document.getElementById('gradebook-list');
  if (!summaryEl || !listEl) return;

  const attempts = loadStudentAttempts();

  if (attempts.length === 0) {
    summaryEl.innerHTML = '';
    listEl.innerHTML = '<div class="gradebook-empty">No attempts recorded yet. Complete an assessment to see your history here.</div>';
    return;
  }

  const avgPct  = Math.round(attempts.reduce((a, b) => a + b.pct, 0) / attempts.length);
  const best    = Math.max(...attempts.map(a => a.pct));
  const recent  = attempts[attempts.length - 1];

  summaryEl.innerHTML = `
    <div class="gb-stat-card">
      <div class="gb-stat-val">${attempts.length}</div>
      <div class="gb-stat-label">Total Attempts</div>
    </div>
    <div class="gb-stat-card">
      <div class="gb-stat-val">${avgPct}%</div>
      <div class="gb-stat-label">Average Score</div>
    </div>
    <div class="gb-stat-card">
      <div class="gb-stat-val">${best}%</div>
      <div class="gb-stat-label">Best Score</div>
    </div>
    <div class="gb-stat-card">
      <div class="gb-stat-val">${recent.pct}%</div>
      <div class="gb-stat-label">Most Recent</div>
    </div>
  `;

  function gradeLabel(pct) {
    if (pct >= 90) return { label: 'Excellent',   color: '#166534', bg: '#f0fdf4' };
    if (pct >= 75) return { label: 'Good',         color: '#0891b2', bg: '#f0f9ff' };
    if (pct >= 60) return { label: 'Fair',         color: '#c9930a', bg: '#fefbf0' };
    if (pct >= 50) return { label: 'Passing',      color: '#d97706', bg: '#fffbeb' };
    return               { label: 'Needs Review',  color: '#991b1b', bg: '#fef2f2' };
  }

  listEl.innerHTML = [...attempts].reverse().map((a, idx) => {
    const g = gradeLabel(a.pct);
    const date = new Date(a.savedAt).toLocaleDateString('en-PH', { year:'numeric', month:'short', day:'numeric' });
    const time = new Date(a.savedAt).toLocaleTimeString('en-PH', { hour:'2-digit', minute:'2-digit' });
    const subjs = (a.selectedSubjects || []).join(', ') || '—';
    return `
      <div class="gb-attempt-card" style="border-left-color:${g.color}">
        <div>
          <div class="gb-attempt-date">${date} · ${time} &nbsp;·&nbsp; Attempt #${attempts.length - idx}</div>
          <div class="gb-attempt-subjects">${subjs}</div>
          <div class="gb-attempt-bar-wrap">
            <div class="gb-attempt-bar" style="width:0%;background:${g.color}" data-w="${a.pct}"></div>
          </div>
        </div>
        <div class="gb-score-col">
          <div class="gb-score-big">${a.score}/${a.total}</div>
          <div class="gb-score-pct">${a.pct}%</div>
          <div class="gb-grade-pill" style="background:${g.bg};color:${g.color};border:1px solid ${g.color}40">${g.label}</div>
        </div>
      </div>
    `;
  }).join('');

  setTimeout(() => {
    document.querySelectorAll('.gb-attempt-bar').forEach(el => {
      el.style.width = el.dataset.w + '%';
    });
  }, 100);
}

// ── STUDENT PROFILE PAGE ──────────────────────────────────────────────
function buildProfilePage() {
  const grid = document.getElementById('profile-grid');
  if (!grid) return;

  const name      = localStorage.getItem('studentDisplayName') || 'Student';
  const studentId = localStorage.getItem('studentId') || 'Pending';
  const program   = localStorage.getItem('studentProgram') || 'Bachelor of Science in Computer Engineering';
  const campus    = localStorage.getItem('studentCampus') || 'PUP — College of Engineering and Architecture';
  const loginAt   = localStorage.getItem('studentLoginAt');
  const loginTime = loginAt ? new Date(parseInt(loginAt)).toLocaleString('en-PH') : '—';
  const initial   = name.trim()[0]?.toUpperCase() || 'S';

  const attempts  = loadStudentAttempts();
  const avgPct    = attempts.length
    ? Math.round(attempts.reduce((a, b) => a + b.pct, 0) / attempts.length)
    : null;

  const subjectRows = Object.entries(QUESTION_BANK).map(([code, subj]) => `
    <div class="profile-subject-row">
      <div class="profile-subject-dot" style="background:${subj.color}"></div>
      <div class="profile-subject-info">
        <div class="profile-subject-code">${code}</div>
        <div class="profile-subject-name">${subj.name}</div>
        <div class="profile-subject-faculty">${subj.faculty}</div>
      </div>
    </div>
  `).join('');

  grid.innerHTML = `
    <div class="profile-id-card">
      <div class="profile-avatar">${initial}</div>
      <div class="profile-name">${escHtml(name)}</div>
      <div class="profile-id-text">${studentId}</div>
      <div class="profile-status">
        <span style="width:7px;height:7px;border-radius:50%;background:#22c55e;display:inline-block;"></span>
        Session Active
      </div>
    </div>

    <div class="profile-details-card">
      <div class="profile-section-title">Academic Information</div>
      <div class="profile-detail-row"><span>Full Name</span><strong>${escHtml(name)}</strong></div>
      <div class="profile-detail-row"><span>Student ID</span><strong>${studentId}</strong></div>
      <div class="profile-detail-row"><span>Program</span><strong>${escHtml(program)}</strong></div>
      <div class="profile-detail-row"><span>Campus</span><strong>${escHtml(campus)}</strong></div>
      <div class="profile-detail-row"><span>Academic Year</span><strong>2024–2025</strong></div>
      <div class="profile-detail-row"><span>Semester</span><strong>Second</strong></div>
      <div class="profile-detail-row"><span>Session Started</span><strong>${loginTime}</strong></div>
      ${avgPct !== null ? `<div class="profile-detail-row"><span>Average Score</span><strong>${avgPct}% (${attempts.length} attempt${attempts.length !== 1 ? 's' : ''})</strong></div>` : ''}

      <div class="profile-section-title" style="margin-top:1.5rem;">Enrolled Subjects</div>
      <div class="profile-subjects-list">${subjectRows}</div>
    </div>
  `;
}

// ── HELP & FAQ PAGE ───────────────────────────────────────────────────
function buildHelpPage() {
  const list = document.getElementById('faq-list');
  if (!list) return;

  const faqs = [
    {
      category: 'Getting Started',
      items: [
        {
          q: 'How do I start an assessment?',
          a: 'From the Assessment Home, select one or more subjects in Section I, configure your timer and question count in Section II, read the Academic Integrity Pledge in Section III, then click Begin Assessment.'
        },
        {
          q: 'Can I take multiple subjects in one quiz?',
          a: 'Yes. You can select any combination of your 7 enrolled subjects. Questions from each subject are drawn randomly from the question bank and mixed together in a single session.'
        },
      ]
    },
    {
      category: 'Timer & Questions',
      items: [
        {
          q: 'What happens when the timer runs out?',
          a: 'The question is automatically locked and no answer is recorded for that item. It counts as an incorrect response in your score. The timer then resets for the next question when you navigate to it.'
        },
        {
          q: 'Can I go back to a previous question?',
          a: 'Yes, use the ← Previous button to revisit earlier questions. However, if a question is already locked (answered or timed out), you cannot change your answer.'
        },
        {
          q: 'What does shuffling do?',
          a: 'Shuffle Questions randomizes the order of questions each session. Shuffle Answer Choices randomizes the A/B/C/D order of options within each question, helping simulate real exam conditions.'
        },
      ]
    },
    {
      category: 'Saving & Progress',
      items: [
        {
          q: 'What happens if I accidentally close the browser mid-quiz?',
          a: 'Your progress is automatically saved after each answer. When you reopen the page, you will see a "Resuming your saved session" notification and continue from where you left off. The timer for the current question will be adjusted for elapsed time.'
        },
        {
          q: 'Will my attempt history be saved?',
          a: 'Yes. Every completed assessment is saved to your browser\'s local storage. You can view all past attempts, scores, and grades in the Grade Book page. This data is stored only on your device and is not sent to any server.'
        },
        {
          q: 'How do I clear my attempt history?',
          a: 'Go to the Grade Book page and click the Clear History button in the top-right corner. This action is permanent and cannot be undone.'
        },
      ]
    },
    {
      category: 'Scoring & Results',
      items: [
        {
          q: 'How is my score calculated?',
          a: 'Each correct answer earns one point. Timed-out or unanswered questions score zero. Your percentage is calculated as (correct answers ÷ total questions) × 100, rounded to the nearest whole number.'
        },
        {
          q: 'What do the grade labels mean?',
          a: 'Excellent: 90–100% · Good: 75–89% · Fair: 60–74% · Passing: 50–59% · Needs Review: below 50%.'
        },
        {
          q: 'What is shown in the Analytics Dashboard?',
          a: 'After each assessment you will see four charts: your score history across all attempts, a bar chart comparing subject percentages, a time-per-question bar chart, and a weakest subject indicator showing which subject needs the most review.'
        },
      ]
    },
    {
      category: 'Technical',
      items: [
        {
          q: 'Is my data sent to PUP servers?',
          a: 'No. This is a demo system. All data — login state, attempt history, and progress — is stored only in your browser\'s localStorage. Nothing is transmitted to any server. Clearing your browser data will erase everything.'
        },
        {
          q: 'What browsers are supported?',
          a: 'The system works best on modern browsers: Google Chrome, Mozilla Firefox, Microsoft Edge, and Safari. Internet Explorer is not supported.'
        },
        {
          q: 'Who do I contact if I find a bug or have a concern?',
          a: 'This system was developed for CMPE 364 — Web and Mobile Systems under Instructor Arlene Canlas at PUP College of Engineering and Architecture. Please contact your instructor directly for any academic concerns.'
        },
      ]
    },
  ];

  list.innerHTML = faqs.map(section => `
    <div class="faq-category">${section.category}</div>
    ${section.items.map(item => `
      <div class="faq-item">
        <div class="faq-question">
          <span>${escHtml(item.q)}</span>
          <span class="faq-chevron">▼</span>
        </div>
        <div class="faq-answer">${escHtml(item.a)}</div>
      </div>
    `).join('')}
  `).join('');

  list.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      list.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
}


function toggleSubject(code, card) {
  if (state.selectedSubjects.has(code)) {
    state.selectedSubjects.delete(code);
    card.classList.remove("selected");
  } else {
    state.selectedSubjects.add(code);
    card.classList.add("selected");
  }
  updateSelectedCount();
}

document.getElementById("btn-select-all").addEventListener("click", () => {
  document.querySelectorAll(".subject-card").forEach(c => {
    state.selectedSubjects.add(c.dataset.code);
    c.classList.add("selected");
  });
  updateSelectedCount();
  showToast("All subjects selected.");
});

document.getElementById("btn-clear-all").addEventListener("click", () => {
  state.selectedSubjects.clear();
  document.querySelectorAll(".subject-card").forEach(c => c.classList.remove("selected"));
  updateSelectedCount();
});

// ── SLIDERS ───────────────────────────────────────────────────────────
const timerRange = document.getElementById("timer-range");
timerRange.addEventListener("input", () => {
  state.timerSec = parseInt(timerRange.value);
  document.getElementById("timer-label").textContent = state.timerSec + " seconds";
  updateSelectedCount();
});

const qcountRange = document.getElementById("qcount-range");
qcountRange.addEventListener("input", () => {
  state.qPerSubject = parseInt(qcountRange.value);
  document.getElementById("qcount-label").textContent = state.qPerSubject + " question" + (state.qPerSubject > 1 ? "s" : "");
  updateSelectedCount();
});

// ── START ──────────────────────────────────────────────────────────────
const shuffleQuestionsEl = document.getElementById('shuffle-questions');
const shuffleChoicesEl = document.getElementById('shuffle-choices');

// Cache for remapped (shuffled) choices per question index.
// Ensures student-visible option order matches scoring evaluation.
const shuffledOptionsCache = [];


function syncShuffleOptionsFromUI(){
  if (shuffleQuestionsEl) state.shuffleQuestions = !!shuffleQuestionsEl.checked;
  if (shuffleChoicesEl) state.shuffleChoices = !!shuffleChoicesEl.checked;
}

if (shuffleQuestionsEl) shuffleQuestionsEl.addEventListener('change', () => {
  syncShuffleOptionsFromUI();
  if (state.selectedSubjects && state.selectedSubjects.size > 0) updateSelectedCount();
});

if (shuffleChoicesEl) shuffleChoicesEl.addEventListener('change', () => {
  syncShuffleOptionsFromUI();
});

syncShuffleOptionsFromUI();

document.getElementById("btn-start").addEventListener("click", () => {
  const err = document.getElementById("home-error");
  if (state.selectedSubjects.size === 0) {


    err.style.display = "block";
    err.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  err.style.display = "none";

  // Clear stale choice-order cache when starting a fresh quiz run
  shuffledOptionsCache.length = 0;

  state.timerSec    = parseInt(timerRange.value);
  state.qPerSubject = parseInt(qcountRange.value);


  // Build question pool
  state.quizQuestions = [];

  state.selectedSubjects.forEach(code => {
    const subj = QUESTION_BANK_EFFECTIVE[code];
    const pool = [...subj.questions];

    shuffle(pool);
    pool.slice(0, state.qPerSubject).forEach(q =>
      state.quizQuestions.push({ ...q, subjectCode: code, subjectName: subj.name, subjectColor: subj.color })
    );
  });
  shuffle(state.quizQuestions);

  state.take.current = 0;
  state.take.answers = new Array(state.quizQuestions.length).fill(-1);
  state.take.locked  = new Array(state.quizQuestions.length).fill(false);
  state.take.questionTimes = new Array(state.quizQuestions.length).fill(null);
  state.take.startedAtMs = 0;

  const names = [...state.selectedSubjects].map(c => QUESTION_BANK[c].name.split(" ")[0]);
  document.getElementById("take-quiz-title").textContent =
    names.length <= 2
      ? names.join(" & ") + " Quiz"
      : names.slice(0, 2).join(", ") + " & more";

  showPage("page-take");
  renderQuestion();
});

// ── TIMER ─────────────────────────────────────────────────────────────
function startTimer() {
  clearInterval(state.timerInterval);
  state.timeLeft = state.timerSec;
  updateTimerUI();
  state.timerInterval = setInterval(() => {
    state.timeLeft--;
    updateTimerUI();
    if (state.timeLeft <= 0) {
      clearInterval(state.timerInterval);
      const i = state.take.current;
      if (!state.take.locked[i]) {
        state.take.locked[i] = true;
        state.take.answers[i] = -1;
        // record time spent for this question
        if (state.take.startedAtMs) {
          const sec = (Date.now() - state.take.startedAtMs) / 1000;
          state.take.questionTimes[i] = Math.max(0, sec);
        }
        showToast("⏰ Time expired — no answer recorded for this item.");
        scheduleAutoSave();
        renderQuestion();
      }
    }
  }, 1000);
}

function getRenderOptionsForQuestion(q, doShuffleChoices) {
  if (!doShuffleChoices) {
    return { options: q.options, correctIndex: q.correct };
  }

  // Shuffle option texts while remapping the correct index
  const items = q.options.map((text, idx) => ({ text, idx }));
  shuffle(items);
  const correctIndex = items.findIndex(it => it.idx === q.correct);
  return { options: items.map(it => it.text), correctIndex };
}

function updateTimerUI() {
  const badge = document.getElementById("timer-badge");
  const wrap  = document.getElementById("timer-wrap");
  const ring  = document.getElementById("timer-ring-fg");
  if (!badge || !ring) return;
  badge.textContent = state.timeLeft;
  const pct = state.timeLeft / state.timerSec;
  ring.style.strokeDashoffset = CIRC_TIMER * (1 - pct);
  wrap.classList.toggle("urgent", state.timeLeft <= Math.max(10, state.timerSec * 0.2));
}

// ── DOTS ──────────────────────────────────────────────────────────────
function renderDots() {
  const el = document.getElementById("take-dots");
  if (!el) return;
  const total = state.quizQuestions.length;
  const show  = Math.min(total, 30);
  el.innerHTML = "";
  for (let i = 0; i < show; i++) {
    const dot = document.createElement("div");
    dot.className = "take-dot";
    if (i === state.take.current) {
      dot.classList.add("current");
    } else if (state.take.locked[i]) {
      const isCorrect = state.take.answers[i] === state.quizQuestions[i].correct;
      dot.classList.add(isCorrect ? "correct" : "wrong");
    } else if (state.take.answers[i] >= 0) {
      dot.classList.add("answered");
    }
    el.appendChild(dot);
  }
}

// ── RENDER QUESTION ────────────────────────────────────────────────────
function renderQuestion() {
  const i      = state.take.current;
  const q      = state.quizQuestions[i];
  const total  = state.quizQuestions.length;
  const locked = state.take.locked[i];
  const chosen = state.take.answers[i];

  // Option rendering (supports optional choice shuffling with correct-index remap)
  // Use cached remapped ordering to prevent grading mismatch.
  if (!shuffledOptionsCache[i]) {
    shuffledOptionsCache[i] = getRenderOptionsForQuestion(q, state.shuffleChoices);
  }
  const opts = shuffledOptionsCache[i];


  // Progress
  const answered = state.take.locked.filter(Boolean).length;
  const pct = Math.round((answered / total) * 100);
  document.getElementById("prog-fill").style.width = Math.max(pct, 1) + "%";
  document.getElementById("prog-lbl").textContent  = `${i + 1} / ${total}`;

  const progTag = document.getElementById("prog-subj-tag");
  if (progTag) {
    progTag.textContent = q.subjectCode;
    progTag.style.color = q.subjectColor;
  }

  const card = document.getElementById("take-card");
  card.innerHTML = `
    <div class="take-q-meta">
      <div class="take-q-meta-left">
        <span class="take-q-tag" style="background:${q.subjectColor}">${q.subjectCode}</span>
        <span class="take-q-subj">${q.subjectName}</span>
      </div>
      <span class="take-q-num">Item ${i + 1} of ${total}</span>
    </div>
    <p class="take-q-text">${escHtml(q.text)}</p>
    <div class="take-options" id="take-opts"></div>
    <div class="take-feedback" id="take-fb"></div>
  `;

  const optsEl = document.getElementById("take-opts");
  opts.options.forEach((optText, oi) => {
    const btn = document.createElement("button");
    btn.className = "take-opt-btn";
    btn.disabled  = locked;
    btn.innerHTML = `<span class="take-opt-letter">${LETTERS[oi]}</span><span>${escHtml(optText)}</span>`;
    if (locked) {
      if (oi === opts.correctIndex)   btn.classList.add("t-correct");
      else if (oi === chosen)        btn.classList.add("t-wrong");
    }
    btn.addEventListener("click", () => pickAnswer(oi));
    optsEl.appendChild(btn);
  });

  if (locked) {
    clearInterval(state.timerInterval);
    const ring = document.getElementById("timer-ring-fg");
    if (ring) ring.style.strokeDashoffset = CIRC_TIMER;
    // showFeedback expects correct option text; use remapped correctIndex
    showFeedback(chosen === opts.correctIndex, opts.options[opts.correctIndex], chosen);
  } else {
    // start timing for this question
    state.take.startedAtMs = Date.now();
    startTimer();
  }

  document.getElementById("btn-prev").disabled = i === 0;
  const nextBtn = document.getElementById("btn-next");

  nextBtn.innerHTML = i === total - 1
    ? "<span>Submit Assessment</span><span class='btn-arrow'>→</span>"
    : "<span>Next</span><span class='btn-arrow'>→</span>";
  nextBtn.disabled = !locked;

  renderDots();
}

// ── PICK ANSWER ────────────────────────────────────────────────────────
function pickAnswer(optIndex) {
  const i = state.take.current;
  if (state.take.locked[i]) return;
  clearInterval(state.timerInterval);
  state.take.answers[i] = optIndex;
  state.take.locked[i]  = true;

  const q = state.quizQuestions[i];
  document.querySelectorAll(".take-opt-btn").forEach((btn, bi) => {
    btn.disabled = true;
    if (bi === q.correct)      btn.classList.add("t-correct");
    else if (bi === optIndex)  btn.classList.add("t-wrong");
  });

  // record time spent for this question
  if (state.take.startedAtMs) {
    const sec = (Date.now() - state.take.startedAtMs) / 1000;
    state.take.questionTimes[i] = Math.max(0, sec);
  }

  // Feedback should match the cached remapped ordering.
  const opts = shuffledOptionsCache[i] || getRenderOptionsForQuestion(q, state.shuffleChoices);
  shuffledOptionsCache[i] = opts;
  showFeedback(optIndex === opts.correctIndex, opts.options[opts.correctIndex], optIndex);

  document.getElementById("btn-next").disabled = false;
  renderDots();
  scheduleAutoSave();
}

function showFeedback(correct, correctText, chosen) {
  const fb = document.getElementById("take-fb");
  if (!fb) return;
  fb.className = "take-feedback show " + (correct ? "fb-correct" : "fb-wrong");
  if (correct) {
    fb.textContent = "✓ Correct.";
  } else if (chosen === -1) {
    fb.textContent = `✗ Timed out. The correct answer is: ${correctText}`;
  } else {
    fb.textContent = `✗ Incorrect. The correct answer is: ${correctText}`;
  }
}

// ── NAVIGATION ────────────────────────────────────────────────────────
document.getElementById("btn-next").addEventListener("click", () => {
  const i = state.take.current;
  if (i === state.quizQuestions.length - 1) {
    showResults();
  } else {
    state.take.current++;
    renderQuestion();
  }
});

document.getElementById("btn-prev").addEventListener("click", () => {
  if (state.take.current > 0) {
    state.take.current--;
    renderQuestion();
  }
});

document.getElementById("btn-back-home").addEventListener("click", () => {
  if (confirm("Exit the assessment? All progress will be lost.")) {
    clearInterval(state.timerInterval);
    clearProgressData();
    showPage("page-home");
  }
});

// ── RESULTS ────────────────────────────────────────────────────────────
/* ================================================
   saveStudentAttempt — localStorage-backed
   Persists one quiz attempt to localStorage.
   Non-fatal: any storage/parsing errors are swallowed
   so the results page still renders.
   ================================================ */

function saveStudentAttempt(attemptData) {
  try {
    // ── 1. Read existing history ──────────────────────────────────────
    let history = [];
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) history = parsed;
    }

    // ── 2. Build the record ───────────────────────────────────────────
    const record = {
      savedAt:            new Date().toISOString(),
      studentDisplayName: attemptData.studentDisplayName || "Student",
      selectedSubjects:   Array.isArray(attemptData.selectedSubjects)
        ? attemptData.selectedSubjects
        : [],
      total:              typeof attemptData.total === "number" ? attemptData.total : 0,
      score:              typeof attemptData.score === "number" ? attemptData.score : 0,
      pct:                typeof attemptData.pct === "number" ? attemptData.pct : 0,

      // Per-question analytics
      questionTimes: Array.isArray(attemptData.questionTimes)
        ? [...attemptData.questionTimes]
        : [],

      // Slim answer log (small payload; enough for instructor analytics)
      answerLog: Array.isArray(attemptData.quizQuestions)
        ? attemptData.quizQuestions.map((q, i) => ({
            subjectCode: q.subjectCode || "",
            subjectName: q.subjectName || "",
            correct: q.correct,
            answered: Array.isArray(attemptData.answers) ? (attemptData.answers[i] ?? -1) : -1,
            isCorrect: Array.isArray(attemptData.answers)
              ? attemptData.answers[i] === q.correct
              : false,
            timedOut: Array.isArray(attemptData.answers)
              ? attemptData.answers[i] === -1
              : false,
          }))
        : [],
    };

    // ── 3. Append and cap ─────────────────────────────────────────────
    history.push(record);
    if (history.length > MAX_ATTEMPTS) {
      history = history.slice(history.length - MAX_ATTEMPTS); // keep newest
    }

    // ── 4. Persist ───────────────────────────────────────────────────
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(history));
  } catch (err) {
    // storage quota exceeded / private mode / JSON error — non-fatal
    console.warn("[PUP Assessment] saveStudentAttempt failed (non-fatal):", err);
  }
}


/* ── Analytics helper (optional) ───────────────────────────────────── */
function loadStudentAttempts() {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}


// Module-level chart references so we can destroy before re-creating.
let _chartHistory = null;
let _chartBySubject = null;
let _chartTimePerQ = null;

function renderAnalyticsCharts(currentAttempt) {
  // This is best-effort: charts are not required for quiz correctness.
  try {
    const attempts = loadStudentAttempts();

    if (typeof Chart === "undefined") return;

    // 1) Average score history (line)
    const histCtx = document.getElementById("chart-history");
    if (histCtx) {
      if (_chartHistory) { _chartHistory.destroy(); _chartHistory = null; }
      const labels = attempts.map((_, i) => `#${i + 1}`);
      const data = attempts.map(a => a.pct);
      _chartHistory = new Chart(histCtx, {
        type: "line",
        data: {
          labels,
          datasets: [{
            label: "Score %",
            data,
            borderColor: "#7b1828",
            backgroundColor: "rgba(123,24,40,.08)",
            pointBackgroundColor: "#c9930a",
            tension: 0.35,
            fill: true,
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: { y: { min: 0, max: 100, ticks: { callback: v => v + "%" } } }
        }
      });
    }

    // 2) Bar graph per subject (current attempt)
    const subjCtx = document.getElementById("chart-by-subject");
    if (subjCtx && currentAttempt) {
      if (_chartBySubject) { _chartBySubject.destroy(); _chartBySubject = null; }
      const subjectMap = {};
      (currentAttempt.answerLog || []).forEach(entry => {
        if (!subjectMap[entry.subjectCode]) {
          subjectMap[entry.subjectCode] = { correct: 0, total: 0, name: entry.subjectName };
        }
        subjectMap[entry.subjectCode].total++;
        if (entry.isCorrect) subjectMap[entry.subjectCode].correct++;
      });

      const subjLabels = Object.keys(subjectMap);
      const subjData = subjLabels.map(k =>
        subjectMap[k].total
          ? Math.round((subjectMap[k].correct / subjectMap[k].total) * 100)
          : 0
      );

      _chartBySubject = new Chart(subjCtx, {
        type: "bar",
        data: {
          labels: subjLabels,
          datasets: [{
            label: "Score %",
            data: subjData,
            backgroundColor: "#7b1828",
            borderRadius: 4,
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: { y: { min: 0, max: 100, ticks: { callback: v => v + "%" } } }
        }
      });
    }

    // 3) Time per question (bar)
    const timeCtx = document.getElementById("chart-time-per-question");
    if (timeCtx && currentAttempt) {
      if (_chartTimePerQ) { _chartTimePerQ.destroy(); _chartTimePerQ = null; }
      const times = (currentAttempt.questionTimes || []).map(
        t => (typeof t === "number" ? parseFloat(t.toFixed(1)) : 0)
      );
      const tLabels = times.map((_, i) => `Q${i + 1}`);

      _chartTimePerQ = new Chart(timeCtx, {
        type: "bar",
        data: {
          labels: tLabels,
          datasets: [{
            label: "Seconds",
            data: times,
            backgroundColor: times.map(t => (t === 0 ? "rgba(153,27,27,.55)" : "rgba(201,147,10,.72)")),
            borderRadius: 3,
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true } }
        }
      });
    }

    // 4) Weakest subject indicator
    const weakestEl = document.getElementById("weakest-subject");
    if (weakestEl && currentAttempt) {
      const subjectMap2 = {};
      (currentAttempt.answerLog || []).forEach(entry => {
        if (!subjectMap2[entry.subjectCode]) {
          subjectMap2[entry.subjectCode] = { correct: 0, total: 0, name: entry.subjectName };
        }
        subjectMap2[entry.subjectCode].total++;
        if (entry.isCorrect) subjectMap2[entry.subjectCode].correct++;
      });

      const entries = Object.entries(subjectMap2);
      if (entries.length === 0) {
        weakestEl.textContent = "No data.";
      } else {
        const weakest = entries.reduce(
          (min, [code, d]) => {
            const pct = d.total ? (d.correct / d.total) * 100 : 0;
            return pct < min.pct ? { code, name: d.name, pct } : min;
          },
          { code: "", name: "", pct: Infinity }
        );

        weakestEl.innerHTML = `
          <div style="font-size:1.6rem;font-weight:900;color:#991b1b;">${weakest.code}</div>
          <div style="font-size:.85rem;color:#3d342a;margin:.2rem 0 .5rem;">${weakest.name}</div>
          <div style="font-size:.78rem;color:#7a6d60;">
            Score: <strong>${Math.round(weakest.pct)}%</strong> — focus your review here.
          </div>
        `;
      }
    }

  } catch (err) {
    console.warn("[PUP Assessment] renderAnalyticsCharts failed (non-fatal):", err);
  }
}

function showResults() {
  clearInterval(state.timerInterval);


  const total = state.quizQuestions.length;
  const score = state.take.answers.reduce((acc, ans, i) => {
    const q = state.quizQuestions[i];
    const correctIndex = (shuffledOptionsCache[i]?.correctIndex ?? q.correct);
    return acc + (ans === correctIndex ? 1 : 0);
  }, 0);

  const pct = total === 0 ? 0 : Math.round((score / total) * 100);

  showPage("page-results");

  // Persist student attempt for instructor view
  saveStudentAttempt({

    total,

    score,
    pct,
    quizQuestions: state.quizQuestions,
    answers: state.take.answers,
    locked: state.take.locked,
    questionTimes: state.take.questionTimes,
    selectedSubjects: [...state.selectedSubjects],
    studentDisplayName: localStorage.getItem('studentDisplayName') || 'Student'
  });

  // Clear autosaved progress when results are submitted
  clearProgressData();

  // Render analytics after saving + clearing progress
  renderAnalyticsCharts(loadStudentAttempts().at(-1) ?? null);

  // Timestamp
  const now = new Date();
  const ts = document.getElementById("roc-timestamp");
  if (ts) {
    ts.innerHTML = `Date: ${now.toLocaleDateString("en-PH", { year:"numeric", month:"long", day:"numeric" })}<br>
    Time: ${now.toLocaleTimeString("en-PH", { hour:"2-digit", minute:"2-digit" })}`;
  }

  // Score ring
  document.getElementById("ring-score").textContent = score;
  document.getElementById("ring-of").textContent    = `/${total}`;
  document.getElementById("ring-pct").textContent   = pct + "%";

  const ringEl   = document.getElementById("ring-fg");
  const gradeEl  = document.getElementById("sr-grade");
  let gradeLabel = "", gradeColor = "";

  if (pct >= 90)      { gradeLabel = "Excellent";     gradeColor = "#166534"; ringEl.style.stroke = "#16a34a"; }
  else if (pct >= 75) { gradeLabel = "Good";           gradeColor = "#0891b2"; ringEl.style.stroke = "#0891b2"; }
  else if (pct >= 60) { gradeLabel = "Fair";           gradeColor = "#c9930a"; ringEl.style.stroke = "#c9930a"; }
  else if (pct >= 50) { gradeLabel = "Passing";        gradeColor = "#d97706"; ringEl.style.stroke = "#d97706"; }
  else                { gradeLabel = "Needs Review";   gradeColor = "#991b1b"; ringEl.style.stroke = "#991b1b"; }

  if (gradeEl) {
    gradeEl.textContent = gradeLabel;
    gradeEl.style.background = gradeColor + "18";
    gradeEl.style.color      = gradeColor;
    gradeEl.style.border     = `1px solid ${gradeColor}40`;
  }

  ringEl.style.strokeDashoffset = CIRC_SCORE;
  setTimeout(() => {
    ringEl.style.strokeDashoffset = CIRC_SCORE - (pct / 100) * CIRC_SCORE;
  }, 250);

  // Title & verdict
  const names = [...state.selectedSubjects].map(c => QUESTION_BANK[c].name);
  document.getElementById("res-title").textContent =
    names.length <= 2 ? names.join(" & ") + " — Results" : "Multi-Subject Assessment Results";
  document.getElementById("res-subject-name").textContent =
    names.length <= 3 ? names.join(", ") : names.slice(0, 2).join(", ") + ` & ${names.length - 2} more`;

  const verdicts = [
    [90, "Outstanding performance. You have demonstrated an excellent command of the subject matter."],
    [75, "Strong result. You demonstrate solid understanding of the core concepts covered."],
    [60, "Satisfactory performance. Review the items marked incorrect for further improvement."],
    [50, "Below satisfactory. Further study of course materials is strongly recommended."],
    [0,  "Needs significant improvement. Please review all course materials and consult your instructor."]
  ];
  document.getElementById("res-verdict").textContent =
    verdicts.find(([min]) => pct >= min)[1];

  document.getElementById("res-chips").innerHTML = `
    <span class="r-chip correct">✓ ${score} Correct</span>
    <span class="r-chip wrong">✗ ${total - score} Incorrect</span>
    <span class="r-chip pct">${pct}% Score</span>
  `;

  // Badges
  const badgeRow = document.getElementById('badge-row');
  if (badgeRow) badgeRow.innerHTML = '';

  const scorePercentage = pct;

  const earnedBadges = [];
  function awardBadge(kind, emoji, title, subtitle) {
    earnedBadges.push({ kind, emoji, title, subtitle });
  }

  // 1) Perfect Score Badge
  if (scorePercentage === 100) {
    awardBadge('perfect', '🥇', 'Perfect Scholar', '100% score');
  }

  // 2) 90% and Above Badge
  if (scorePercentage >= 90) {
    awardBadge('ninety', '🎯', '90%+ Achievement', `${scorePercentage}% score`);
  }

  // 3) 5 Correct in a Row Badge
  let streak = 0;
  let bestStreak = 0;
  for (let i = 0; i < state.quizQuestions.length; i++) {
    const q = state.quizQuestions[i];
    const ans = state.take.answers[i];
    const isCorrect = ans === (shuffledOptionsCache[i]?.correctIndex ?? q.correct);

    if (isCorrect) {
      streak++;
      bestStreak = Math.max(bestStreak, streak);
    } else {
      streak = 0;
    }
  }
  if (bestStreak >= 5) {
    awardBadge('streak', '🔥', 'Streak Starter', `Best streak: ${bestStreak}`);
  }

  // 4) Fast Finisher Badge
  // Definition: totalTimeSec <= expectedTimeSec * 0.6
  const questionTimes = state.take.questionTimes || [];
  const totalTimeSec = questionTimes.reduce((acc, t) => acc + (typeof t === 'number' ? t : 0), 0);
  const expectedTimeSec = total * state.timerSec;
  if (expectedTimeSec > 0 && totalTimeSec > 0 && totalTimeSec <= expectedTimeSec * 0.6) {
    awardBadge('fast', '⚡', 'Fast Finisher', `Time: ${Math.round(totalTimeSec)}s`);
  }

  if (badgeRow) {
    if (earnedBadges.length === 0) {
      badgeRow.innerHTML = `<div class="badge" style="opacity:.75;">🏅 No badges yet — answer smarter next time</div>`;
    } else {
      badgeRow.innerHTML = earnedBadges.map(b => {
        const badgeClass = [
          b.kind === 'perfect' ? 'badge-perfect' : '',
          b.kind === 'ninety'  ? 'badge-90'     : '',
          b.kind === 'streak'  ? 'badge-streak' : '',
          b.kind === 'fast'    ? 'badge-fast'   : ''
        ].filter(Boolean).join(' ');

        return `
          <div class="badge ${badgeClass}">
            <span class="b-emoji">${b.emoji}</span>
            <span><strong>${escHtml(b.title)}</strong><span style="opacity:.7;font-weight:700;"> — ${escHtml(b.subtitle)}</span></span>
          </div>`;
      }).join('');
    }
  }

  // Instructor meta (based on selected subjects)
  const facultyNames = [...state.selectedSubjects]
    .map(c => QUESTION_BANK[c]?.faculty)
    .filter(Boolean)
    .join(" · ");
  document.getElementById("res-instructor").textContent = facultyNames || "—";
  document.getElementById("result-footer-instructor").textContent = facultyNames || "—";

  // Breakdown
  const breakdown = {};

  state.quizQuestions.forEach((q, i) => {
    if (!breakdown[q.subjectCode])
      breakdown[q.subjectCode] = { name: q.subjectName, color: q.subjectColor, correct: 0, total: 0 };
    breakdown[q.subjectCode].total++;
    if (state.take.answers[i] === q.correct) breakdown[q.subjectCode].correct++;
  });

  const bdGrid = document.getElementById("breakdown-grid");
  bdGrid.innerHTML = "";
  Object.entries(breakdown).forEach(([code, b]) => {
    const bpct = Math.round((b.correct / b.total) * 100);
    const div = document.createElement("div");
    div.className = "breakdown-card";
    div.innerHTML = `
      <div class="bc-subj">${code} — ${b.name}</div>
      <div style="font-size:.63rem;color:var(--text-ghost);margin-bottom:.35rem;font-family:var(--font-mono);">
        ${QUESTION_BANK[code]?.faculty ?? ''}
      </div>
      <div class="bc-score" style="color:${b.color}">
        ${b.correct}/${b.total} <span class="bc-pct">(${bpct}%)</span>
      </div>
      <div class="bc-bar">
        <div class="bc-fill" style="width:0%;background:${b.color}" data-w="${bpct}"></div>
      </div>
    `;
    bdGrid.appendChild(div);
  });
  setTimeout(() => {
    document.querySelectorAll(".bc-fill").forEach(el => el.style.width = el.dataset.w + "%");
  }, 400);

  // Detailed review
  document.getElementById("review-list").innerHTML = state.quizQuestions.map((q, i) => {
    const ans     = state.take.answers[i];
    const correct = ans === q.correct;
    const yourAns = ans >= 0 ? q.options[ans] : "(timed out — no answer submitted)";
    return `
      <div class="rev-item ${correct ? "rev-correct" : "rev-wrong"}">
        <div class="rev-num">Item ${i + 1} &nbsp;·&nbsp;
          <span class="rev-subj-tag" style="color:${q.subjectColor}">${q.subjectCode} — ${q.subjectName}</span>
        </div>
        <strong>${escHtml(q.text)}</strong>
        <span>${correct
          ? `✓ ${escHtml(q.options[q.correct])}`
          : `✗ Your answer: ${escHtml(yourAns)} — Correct: ${escHtml(q.options[q.correct])}`
        }</span>
      </div>
    `;
  }).join("");
}

// ── RETAKE / HOME ──────────────────────────────────────────────────────
document.getElementById("btn-retake").addEventListener("click", () => {
  clearInterval(state.timerInterval);
  state.take.current = 0;
  state.take.answers = new Array(state.quizQuestions.length).fill(-1);
  state.take.locked  = new Array(state.quizQuestions.length).fill(false);
  state.take.questionTimes = new Array(state.quizQuestions.length).fill(null);
  state.take.startedAtMs = 0;

  // Clear stale remapped choices from previous attempt.
  shuffledOptionsCache.length = 0;

  shuffle(state.quizQuestions);
  showPage("page-take");
  renderQuestion();
});

document.getElementById("btn-home").addEventListener("click", () => {
  clearInterval(state.timerInterval);
  showPage("page-home");
});

// ── UTILS ──────────────────────────────────────────────────────────────
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function escHtml(str) {
  return String(str)
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

// ── INIT ───────────────────────────────────────────────────────────────
// ── ADMIN MODE ──────────────────────────────────────────────────────
function isInstructorAdmin() {
  try {
    return localStorage.getItem('instructorLoggedIn') === 'true';
  } catch {
    return false;
  }
}

function initAdminModeIfRequested() {
  const params = new URLSearchParams(window.location.search);
  const mode = (params.get('mode') || '').toLowerCase();
  if (mode !== 'admin') return;

  if (!isInstructorAdmin()) {
    window.location.href = 'login.html';
    return;
  }

  // If admin page exists, show it.
  if (document.getElementById('page-admin')) {
    showPage('page-admin');
    renderAdminAttemptsPage();
    setupAdminLogout();
  }



}

// ── INIT ─────────────────────────────────────────────────────────────
initAdminModeIfRequested();

// If in admin mode, do not initialize student quiz UI.
// Use a guard (not a top-level return) to keep strict mode valid.
window.addEventListener('beforeunload', (e) => {
  const quizActive = state.quizQuestions.length > 0
    && document.getElementById('page-take')?.classList.contains('active');
  if (quizActive) {
    e.preventDefault();
    e.returnValue = '';
  }
});
(function initStudentUI(){

  const isAdminMode = window.location.search.includes('mode=admin');
  if (isAdminMode) return;

  restoreIfNeeded();
  buildSubjectGrid();
  updateSelectedCount();
})();


