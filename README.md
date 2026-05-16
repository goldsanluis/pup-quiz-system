# PUP Online Assessment System
## CMPE 364 — Web and Mobile Systems

---

**Polytechnic University of the Philippines**  
Sta. Mesa, Manila, Philippines

| Field | Detail |
|---|---|
| Student | Ghani Regina Gold B. San Luis |
| Program | Bachelor of Science in Computer Engineering (BSCPE) |
| Subject | CMPE 364 — Web and Mobile Systems |
| Instructor | Arlene Canlas |
| Academic Year | 2024–2025, Second Semester |

---

## 1. Overview
The **PUP Online Assessment System** is a browser-based assessment and quiz application intended for **self-review** and course-related evaluation activities in CMPE 364. The system is implemented as a **front-end only** web application (HTML, CSS, and Vanilla JavaScript) and provides:

- Configurable quiz session parameters (timer and question count)
- Multiple subject coverage via pre-defined question banks
- Immediate scoring and comprehensive results review
- Student progress persistence using browser `localStorage`
- Instructor/admin mode for browsing recorded attempts on the same device

---

## 2. System Features

### 2.1 Assessment Experience
- **Subject selection**: Choose one or more subjects from the assessment home.
- **Configurable parameters**:
  - **Time per question**: adjustable slider (15–120 seconds)
  - **Questions per subject**: adjustable slider (3–10)
- **Question randomization**:
  - Shuffles the order of drawn questions (session-level)
  - Optionally shuffles the ordering of answer choices
- **Timed locking behavior**:
  - Each question is locked when an answer is submitted or when the timer reaches zero.
  - Timed-out items record **no answer** and are treated as incorrect.
- **Navigation**:
  - **Previous** for revisiting earlier locked questions (changes are not allowed once locked)
  - **Next** and **Submit Assessment** for finalization

### 2.2 Results & Analytics
- **Total score ring** and **grade label**
- **Performance by subject** breakdown (score and percentage per selected subject)
- **Detailed answer review** (each question, correct answer, and the student’s selection)
- **Analytics dashboard** (charts rendered using Chart.js from CDN):
  - Score history across attempts (stored locally)
  - Subject-level performance for the current attempt
  - Time spent per question
  - Weakest subject indicator

### 2.3 Data Persistence
- **Autosave / resume** for in-progress quizzes via `localStorage`
- **Grade book / attempt history** is stored locally after assessment submission
- A cap is applied to reduce local storage growth.

### 2.4 Instructor / Admin Mode
- Accessible via **demo instructor login** and a URL parameter:
  - `index.html?mode=admin`
- Provides a view of recorded student attempts stored on the same browser/device.

---

## 3. Subjects Covered
The system includes seven (7) subject question banks:

| Code | Subject | Questions |
|---|---|---|
| CMPE 103 | Object Oriented Programming | 10 |
| CMPE 203 | Numerical Methods | 10 |
| CMPE 204 | Advanced Engineering Mathematics | 10 |
| CMPE 307 | Basic Occupational Health & Safety | 10 |
| CMPE 364 | Web and Mobile Systems | 10 |
| ECEN 011 | Fundamentals of Electronic Circuits | 10 |
| ENGL 013 | Technical Report Writing | 10 |

---

## 4. File Structure
The repository is organized as a single front-end bundle:

```
(pup-quiz)/
├─ index.html   — Assessment home + quiz + results + inner pages (single-page container)
├─ login.html   — Student login (demo/local session)
├─ quiz.js       — Application logic (question generation, timer, scoring, results, charts, local persistence)
├─ style.css     — Complete stylesheet including inner pages and responsive design
├─ README        — This file
└─ Assets        — e.g., pup-logo.png, pup-building.jpg
```

---

## 5. How to Run (Local)
This project does not require a build step or external frameworks.

1. Copy/place the files (`index.html`, `login.html`, `quiz.js`, `style.css`) and image assets into the **same folder**.
2. Open **`login.html`** in any modern browser.
3. After successful login, open **`index.html`** (the application will redirect appropriately based on local session state).

> **Notes**
> - Internet connectivity may be required to load **Chart.js** and **Google Fonts** (rendering only). Core functionality works with the bundled logic.

---

## 6. How to Use

### 6.1 Student Flow
1. **Login**
2. **Assessment Home**:
   - Select subjects (Section I)
   - Configure parameters (Section II)
   - Acknowledge **Academic Integrity Pledge** (Section III)
3. Click **Begin Assessment**
4. Answer locked timer-based questions
5. Review **Results** once submitted
6. Use **Retake** to start a reshuffled attempt

### 6.2 Demo Credentials (Local)
The student login and admin login are demo-based and stored in the client.

- **Student**
  - Username (Student ID / Username): `2024-18478-MN-1`
  - Password: `pup123`

- **Instructor/Admin mode**
  - Instructor code: `admin`

---

## 7. Grading Scale
Final percentage score is converted to the following labels:

| Score | Label |
|---|---|
| 90–100% | Excellent |
| 75–89% | Good |
| 60–74% | Fair |
| 50–59% | Passing |
| Below 50% | Needs Review |

---

## 8. Technical Notes

### 8.1 Implementation Approach
- Pure **front-end** implementation:
  - HTML5 for structure
  - CSS3 for styling
  - Vanilla JavaScript (ES6+) for logic
- Shuffling uses a Fisher–Yates-style algorithm (`shuffle` function).

### 8.2 Storage and Privacy Considerations
- Quiz progress and attempt history are stored **only in the browser** via `localStorage`.
- No quiz answers or metadata are transmitted to a server.
- Clearing browser data will permanently remove saved progress and history.

### 8.3 Question Management
To add or modify questions, edit the `QUESTION_BANK` object inside `quiz.js`. Each subject entry follows this structure:

```javascript
"SUBJECT_CODE": {
  name: "Subject Full Name",
  color: "#hexcolor",
  questions: [
    {
      text: "Question text here?",
      options: ["Option A", "Option B", "Option C", "Option D"],
      correct: 0 // Zero-indexed: 0=A, 1=B, 2=C, 3=D
    }
  ]
}
```

---

## 9. Academic Integrity
This application is intended for academic self-review and learning support. The quiz includes an on-screen **Academic Integrity Pledge** that must be acknowledged prior to starting an assessment.

---

## 10. Credits
*Polytechnic University of the Philippines — Online Assessment System*  
AY 2024–2025 · CMPE 364 · Arlene Canlas · Ghani Regina Gold B. San Luis
