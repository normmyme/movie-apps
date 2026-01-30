// ===== PWA SW register =====
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js");
}

// ===== CONFIG =====
const STORE_KEY = "movieQuizState_v2_refUI";
const MAX_USERS = 3;

// Quiz behavior (like ref)
const QUIZ_QUESTIONS_PER_RUN = 10;
const QUIZ_TIME_SEC = 15;
const QUIZ_LIVES = 3;

// categories expected in data.json
const LEVELS = [
  { id: "actors_photo", pill: "level 1", name: "Actors by photo", icon: "🎭", grad: "linear-gradient(90deg,#ff5a7a,#ff9a5a)", desc: "Guess actors by photo. Keep a streak to bank points." },
  { id: "actors_films", pill: "level 2", name: "Actors by films", icon: "🍿", grad: "linear-gradient(90deg,#2f7dff,#37c6ff)", desc: "Guess the actor from film titles." },
  { id: "directors", pill: "level 3", name: "Directors", icon: "🎬", grad: "linear-gradient(90deg,#8b5cff,#ff88d8)", desc: "Guess the director by name/photo." },
  { id: "directors_films", pill: "level 4", name: "Directors by films", icon: "📽️", grad: "linear-gradient(90deg,#23c58b,#8be8c9)", desc: "Guess the director from filmography." },
  { id: "random", pill: "level 5", name: "Random", icon: "🎲", grad: "linear-gradient(90deg,#ffb703,#fb8500)", desc: "Mixed questions from all modes." },
];

// ===== DOM =====
const authScreen = document.getElementById("authScreen");
const homeScreen = document.getElementById("homeScreen");
const levelScreen = document.getElementById("levelScreen");
const quizScreen = document.getElementById("quizScreen");
const profileModal = document.getElementById("profileModal");

const authContainer = document.querySelector("#authScreen.container");
document.querySelector(".register-btn")?.addEventListener("click", () => authContainer.classList.add("active"));
document.querySelector(".login-btn")?.addEventListener("click", () => authContainer.classList.remove("active"));

// ===== UTIL =====
function weakHash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return String(h);
}
function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 1200);
}
function showOnly(screen) {
  [authScreen, homeScreen, levelScreen, quizScreen].forEach(s => s?.classList.add("hidden"));
  screen?.classList.remove("hidden");
  profileModal?.classList.add("hidden");
}

// ===== STATE =====
function defaultState() {
  return {
    currentUserId: null,
    users: [],
    // user scoring/stats can expand later
  };
}
function loadState() {
  const raw = localStorage.getItem(STORE_KEY);
  if (raw) return JSON.parse(raw);
  const init = defaultState();
  localStorage.setItem(STORE_KEY, JSON.stringify(init));
  return init;
}
function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}
function currentUser(state) {
  return state.users.find(u => u.id === state.currentUserId) || null;
}
function ensureUserFields(u) {
  u.nickname ??= "";
  u.avatarDataUrl ??= "";
  u.bestStreak ??= 0;
}
function computeBestStreak(u) {
  // for now we track one bestStreak across all runs
  return u.bestStreak || 0;
}

// ===== AUTH =====
function registerUser(username, birth, password) {
  const state = loadState();
  username = (username || "").trim();
  birth = (birth || "").trim();
  password = (password || "").trim();

  if (!username) throw new Error("Username is empty");
  if (!birth) throw new Error("Birth date is required");
  if (password.length < 4) throw new Error("Password must be at least 4 chars");
  if (state.users.length >= MAX_USERS) throw new Error(`Max users: ${MAX_USERS}`);

  if (state.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    throw new Error("Username already exists");
  }

  const id = "u_" + Math.random().toString(16).slice(2, 10);
  const user = { id, username, birth, passHash: weakHash(password), nickname: "", avatarDataUrl: "", bestStreak: 0 };
  state.users.push(user);
  state.currentUserId = id;
  saveState(state);
}

function loginUser(username, password) {
  const state = loadState();
  username = (username || "").trim();
  password = (password || "").trim();

  const u = state.users.find(x => x.username === username && x.passHash === weakHash(password));
  if (!u) return false;

  state.currentUserId = u.id;
  saveState(state);
  return true;
}

function logout() {
  const state = loadState();
  state.currentUserId = null;
  saveState(state);
}

// ===== USERS LIST (auth screen) =====
function renderAuthList() {
  const state = loadState();
  const list = document.getElementById("userList");
  if (!list) return;

  list.innerHTML = "";
  if (!state.users.length) {
    list.innerHTML = `<div class="userItem"><span>No users yet</span><span>—</span></div>`;
    return;
  }

  state.users.forEach(u => {
    const div = document.createElement("div");
    div.className = "userItem";
    div.innerHTML = `<span>${u.username}</span><span>${u.birth}</span>`;
    list.appendChild(div);
  });
}

// ===== HOME =====
function renderHome() {
  const state = loadState();
  const u = currentUser(state);
  if (!u) return;

  ensureUserFields(u);

  const cards = document.getElementById("levelCards");
  cards.innerHTML = "";

  LEVELS.forEach(lv => {
    const el = document.createElement("div");
    el.className = "level-card";
    el.style.background = lv.grad;
    el.innerHTML = `
      <div class="level-left">
        <span class="level-pill">${lv.pill}</span>
        <div class="level-name">${lv.name}</div>
      </div>
      <div class="level-icon">${lv.icon}</div>
    `;
    el.addEventListener("click", () => openLevel(lv.id));
    cards.appendChild(el);
  });
}

let selectedLevel = null;

function openLevel(levelId) {
  selectedLevel = LEVELS.find(x => x.id === levelId) || LEVELS[0];

  document.getElementById("levelIllus").textContent = selectedLevel.icon;
  document.getElementById("levelPill").textContent = selectedLevel.pill;
  document.getElementById("levelTitle").textContent = selectedLevel.name;
  document.getElementById("levelDesc").textContent = selectedLevel.desc;

  showOnly(levelScreen);
}

// ===== QUIZ DATA =====
let DB = null;
async function loadDB() {
  const res = await fetch("./data.json");
  DB = await res.json();
}

function poolForCategory(catId) {
  if (!DB) return [];
  if (catId === "random") {
    const all = [];
    ["actors_photo","actors_films","directors","directors_films"].forEach(c => {
      (DB[c] || []).forEach(q => all.push({ ...q, __cat: c }));
    });
    return all;
  }
  return (DB[catId] || []).map(q => ({ ...q, __cat: catId }));
}

function pickQuestion(pool) {
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

// ===== QUIZ ENGINE =====
let quiz = {
  catId: null,
  pool: [],
  qIndex: 0,
  total: QUIZ_QUESTIONS_PER_RUN,
  lives: QUIZ_LIVES,
  timeLeft: QUIZ_TIME_SEC,
  timer: null,
  streak: 0
};

function startQuiz(catId) {
  quiz.catId = catId;
  quiz.pool = poolForCategory(catId);
  quiz.qIndex = 0;
  quiz.lives = QUIZ_LIVES;
  quiz.streak = 0;

  if (!quiz.pool.length) {
    alert("No questions in this category. Add them to data.json");
    showOnly(homeScreen);
    return;
  }

  showOnly(quizScreen);
  nextQuizQuestion();
}

function setTimer(sec) {
  quiz.timeLeft = sec;
  const circle = document.getElementById("timerCircle");
  circle.textContent = String(quiz.timeLeft);

  clearInterval(quiz.timer);
  quiz.timer = setInterval(() => {
    quiz.timeLeft -= 1;
    circle.textContent = String(quiz.timeLeft);
    if (quiz.timeLeft <= 0) {
      clearInterval(quiz.timer);
      handleAnswer(null); // timeout = wrong
    }
  }, 1000);
}

function renderQuizTop() {
  document.getElementById("livesLabel").textContent = String(quiz.lives);
  document.getElementById("qMeta").textContent = `question ${quiz.qIndex + 1} of ${quiz.total}`;
}

let currentQ = null;

function nextQuizQuestion() {
  if (quiz.qIndex >= quiz.total) return finishQuiz();

  currentQ = pickQuestion(quiz.pool);
  if (!currentQ) return finishQuiz();

  renderQuizTop();
  setTimer(QUIZ_TIME_SEC);

  document.getElementById("questionText").textContent = currentQ.q || "Question";

  const answers = document.getElementById("answers");
  answers.innerHTML = "";

  (currentQ.options || []).forEach((opt, idx) => {
    const b = document.createElement("button");
    b.className = "ans";
    b.textContent = opt;
    b.addEventListener("click", () => handleAnswer(idx));
    answers.appendChild(b);
  });
}

function handleAnswer(chosenIdx) {
  clearInterval(quiz.timer);

  const correctIdx = currentQ?.correct;
  const isCorrect = chosenIdx === correctIdx;

  // lock buttons + color
  const buttons = Array.from(document.querySelectorAll(".ans"));
  buttons.forEach((b, idx) => {
    b.disabled = true;
    if (idx === correctIdx) b.classList.add("correct");
    if (chosenIdx === idx && !isCorrect) b.classList.add("wrong");
  });

  if (isCorrect) {
    quiz.streak += 1;
    toast("✅ Correct");
  } else {
    quiz.streak = 0;
    quiz.lives -= 1;
    document.getElementById("livesLabel").textContent = String(quiz.lives);
    toast(chosenIdx === null ? "⏱ Time is up" : "❌ Wrong");
  }

  // update best streak
  const state = loadState();
  const u = currentUser(state);
  if (u) {
    ensureUserFields(u);
    if (quiz.streak > u.bestStreak) u.bestStreak = quiz.streak;
    saveState(state);
  }

  setTimeout(() => {
    if (quiz.lives <= 0) return finishQuiz(true);
    quiz.qIndex += 1;
    nextQuizQuestion();
  }, 650);
}

function finishQuiz(lost = false) {
  clearInterval(quiz.timer);

  const state = loadState();
  const u = currentUser(state);
  const best = u ? computeBestStreak(u) : 0;

  alert(
    lost
      ? `Game over.\nBest streak: ${best}`
      : `Finished!\nBest streak: ${best}`
  );

  showOnly(homeScreen);
  renderHome();
}

// ===== PROFILE =====
function openProfile() {
  const state = loadState();
  const u = currentUser(state);
  if (!u) return;

  ensureUserFields(u);

  document.getElementById("profileName").textContent = u.nickname ? u.nickname : u.username;
  document.getElementById("bestStreak").textContent = String(computeBestStreak(u));
  document.getElementById("nicknameInput").value = u.nickname || "";
  profileModal.classList.remove("hidden");
}

function closeProfile() {
  profileModal.classList.add("hidden");
}

function saveProfile() {
  const state = loadState();
  const u = currentUser(state);
  if (!u) return;

  const nick = document.getElementById("nicknameInput").value.trim();
  if (nick) u.nickname = nick;

  saveState(state);
  closeProfile();
  renderHome();
}

function onAvatarPicked(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const state = loadState();
    const u = currentUser(state);
    if (!u) return;

    u.avatarDataUrl = reader.result;
    saveState(state);
  };
  reader.readAsDataURL(file);
}

// ===== RENDER ROUTER =====
function render() {
  const state = loadState();
  const u = currentUser(state);

  if (!u) {
    showOnly(authScreen);
    renderAuthList();
    return;
  }

  showOnly(homeScreen);
  renderHome();
}

// ===== EVENTS =====
function wireEvents() {
  // register
  document.getElementById("registerForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    try {
      registerUser(
        document.getElementById("regUsername").value,
        document.getElementById("regBirth").value,
        document.getElementById("regPassword").value
      );
      render();
    } catch (err) {
      alert(err.message);
    }
  });

  // login
  document.getElementById("loginForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = loginUser(
      document.getElementById("loginUsername").value,
      document.getElementById("loginPassword").value
    );
    if (!ok) return alert("Wrong username or password");
    render();
  });

  // logout (иконка user на home)
  document.getElementById("logoutBtn")?.addEventListener("click", () => {
    logout();
    render();
  });

  // reset all
  document.getElementById("resetAllBtn")?.addEventListener("click", () => {
    if (!confirm("Reset ALL users and data?")) return;
    localStorage.removeItem(STORE_KEY);
    render();
  });

  // level screen nav
  document.getElementById("backToHome")?.addEventListener("click", () => {
    showOnly(homeScreen);
    renderHome();
  });

  document.getElementById("startGame")?.addEventListener("click", () => {
    startQuiz(selectedLevel?.id || "random");
  });

  // quit quiz
  document.getElementById("quitQuiz")?.addEventListener("click", () => {
    if (!confirm("Quit game?")) return;
    showOnly(homeScreen);
    renderHome();
  });

  // profile
  document.getElementById("openProfile")?.addEventListener("click", openProfile);
  document.getElementById("closeProfile")?.addEventListener("click", closeProfile);
  document.getElementById("saveProfile")?.addEventListener("click", saveProfile);

  document.getElementById("avatarInput")?.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) onAvatarPicked(f);
  });
}

// ===== INIT =====
(async function init() {
  wireEvents();
  // Tabs (Login/Register)
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const loginFormEl = document.getElementById("loginForm");
const registerFormEl = document.getElementById("registerForm");

tabLogin?.addEventListener("click", () => {
  tabLogin.classList.add("active");
  tabRegister.classList.remove("active");
  loginFormEl.classList.remove("hidden");
  registerFormEl.classList.add("hidden");
});

tabRegister?.addEventListener("click", () => {
  tabRegister.classList.add("active");
  tabLogin.classList.remove("active");
  registerFormEl.classList.remove("hidden");
  loginFormEl.classList.add("hidden");
});

  await loadDB();
  render();
})();
