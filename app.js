// ==========================================
// 1. PWA SERVICE WORKER & CONFIG
// ==========================================



if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(err => console.log("SW Fail", err));
}

const STORE_KEY = "movieQuizState_v3_final";
const MAX_USERS = 3;
const QUIZ_QUESTIONS_PER_RUN = 10;
const QUIZ_TIME_SEC = 15;
const QUIZ_LIVES = 3;
let quizMode = 'easy'; // 'easy' or 'hard'
// Категории (должны совпадать с ключами в data.json)
const LEVELS = [
  { id: "actors_photo", pill: "level 1", name: "Actors by photo", icon: "🎭", grad: "linear-gradient(90deg,#ff5a7a,#ff9a5a)", desc: "Guess actors by photo." },
  { id: "actors_films", pill: "level 2", name: "Actors by films", icon: "🍿", grad: "linear-gradient(90deg,#2f7dff,#37c6ff)", desc: "Guess the actor from film titles." },
  { id: "directors", pill: "level 3", name: "Directors", icon: "🎬", grad: "linear-gradient(90deg,#8b5cff,#ff88d8)", desc: "Guess the director by name/photo." },
  { id: "directors_films", pill: "level 4", name: "Directors by films", icon: "📽️", grad: "linear-gradient(90deg,#23c58b,#8be8c9)", desc: "Guess the director from filmography." },
  { id: "random", pill: "level 5", name: "Random", icon: "🎲", grad: "linear-gradient(90deg,#ffb703,#fb8500)", desc: "Mixed questions from all categories." },
];

// ==========================================
// 2. DOM ELEMENTS
// ==========================================
// Экраны
const authScreen = document.getElementById("authScreen");
const homeScreen = document.getElementById("homeScreen");
const levelScreen = document.getElementById("levelScreen");
const quizScreen = document.getElementById("quizScreen");
const modeEasyBtn = document.getElementById("modeEasy");
const modeHardBtn = document.getElementById("modeHard");
const inputAnswerBlock = document.getElementById("inputAnswerBlock");
const manualAnswerInput = document.getElementById("manualAnswer");
const submitManualBtn = document.getElementById("submitManual");

// Профиль (Боковая панель)
const profilePanel = document.getElementById("profileSidePanel");
const profileOverlay = document.getElementById("profileOverlay");

// ==========================================
// 3. UTILITIES
// ==========================================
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
  // Скрываем все основные экраны
  [authScreen, homeScreen, levelScreen, quizScreen].forEach(s => s?.classList.add("hidden"));
  
  // Показываем нужный
  screen?.classList.remove("hidden");
  
  // При смене экрана всегда закрываем профиль, если он открыт
  if (profilePanel) profilePanel.classList.remove("active");
  if (profileOverlay) profileOverlay.classList.add("hidden");
}

// ==========================================
// 4. STATE MANAGEMENT
// ==========================================
function loadState() {
  const raw = localStorage.getItem(STORE_KEY);
  return raw ? JSON.parse(raw) : { currentUserId: null, users: [] };
}

function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

function currentUser(state) {
  return state.users.find(u => u.id === state.currentUserId) || null;
}

function ensureUserFields(u) {
  if (!u.nickname) u.nickname = "";
  if (!u.avatarDataUrl) u.avatarDataUrl = "";
  if (!u.bestStreak) u.bestStreak = 0;
}

// ==========================================
// 5. AUTH LOGIC
// ==========================================
function registerUser(username, birth, password) {
  const state = loadState();
  username = (username || "").trim().toLowerCase();
  
  if (!username || password.length < 4) throw new Error("Username empty or password too short (<4)");
  if (state.users.length >= MAX_USERS) throw new Error("Max users reached on this device");
  if (state.users.some(u => u.username === username)) throw new Error("User already exists");

  const id = "u_" + Math.random().toString(16).slice(2, 10);
  const user = { 
    id, 
    username, 
    birth, 
    passHash: weakHash(password), 
    nickname: "", 
    avatarDataUrl: "", 
    bestStreak: 0 
  };
  
  state.users.push(user);
  state.currentUserId = id;
  saveState(state);
}

function loginUser(username, password) {
  const state = loadState();
  const u = state.users.find(x => x.username === username.toLowerCase() && x.passHash === weakHash(password));
  if (!u) return false;
  
  state.currentUserId = u.id;
  saveState(state);
  return true;
}

function renderAuthList() {
  const state = loadState();
  const list = document.getElementById("userList");
  if (!list) return;
  
  list.innerHTML = state.users.length ? "" : "<p style='opacity:0.6; text-align:center;'>No users yet</p>";
  
  state.users.forEach(u => {
    const div = document.createElement("div");
    div.className = "userItem";
    div.style.display = "flex";
    div.style.justifyContent = "space-between";
    div.style.padding = "8px 0";
    div.style.borderBottom = "1px solid rgba(0,0,0,0.05)";
    div.innerHTML = `<span><b>${u.username}</b></span> <span style="font-size:0.9em; opacity:0.7;">${u.birth}</span>`;
    list.appendChild(div);
  });
}

// ==========================================
// 6. QUIZ ENGINE
// ==========================================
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
let currentQ = null;
let DB = null;

async function loadDB() {
  try {
    const res = await fetch("./data.json");
    DB = await res.json();
  } catch (e) { 
    console.error("DB error", e); 
    alert("Error loading data.json");
  }
}

function startQuiz(catId) {
  quiz.catId = catId;
  
  // Берем вопросы из выбранной категории
  let questions = (catId === "random") ? 
    Object.values(DB).flat() : (DB[catId] || []);

  // ПЕРЕМЕШИВАЕМ ВОПРОСЫ, чтобы каждый раз был разный порядок
  quiz.pool = [...questions].sort(() => Math.random() - 0.5);
  
  quiz.qIndex = 0;
  quiz.lives = QUIZ_LIVES;
  quiz.streak = 0;

  if (!quiz.pool.length) return alert("Category is empty!");
  showOnly(quizScreen);
  nextQuizQuestion();
}

function nextQuizQuestion() {
  // Проверка на конец игры
  if (quiz.qIndex >= Math.min(quiz.total, quiz.pool.length) || quiz.lives <= 0) {
    return finishQuiz();
  }

  // Берем следующий вопрос
  currentQ = quiz.pool[quiz.qIndex]; // Т.к. мы их уже перемешали в начале
  
  // Обновляем UI
  document.getElementById("livesLabel").textContent = quiz.lives;
  document.getElementById("qMeta").textContent = `Question ${quiz.qIndex + 1} of ${quiz.total}`;
  document.getElementById("questionText").textContent = currentQ.q;

  // --- ЛОГИКА КАРТИНОК ---
  const imgCont = document.getElementById("questionImageContainer");
  const imgEl = document.getElementById("questionImage");
  
  if (currentQ.image && imgEl) {
    imgEl.src = currentQ.image;
    if (imgCont) imgCont.classList.remove("hidden");
  } else {
    if (imgCont) imgCont.classList.add("hidden");
  }
  // -----------------------

  // Генерируем кнопки ответов
 // --- ЛОГИКА ОТОБРАЖЕНИЯ ОТВЕТОВ ---
  const answersDiv = document.getElementById("answers");
  const inputBlock = document.getElementById("inputAnswerBlock");

  if (quizMode === 'easy') {
    // 1. Если режим "Простой" — показываем кнопки
    inputBlock.classList.add("hidden");
    answersDiv.classList.remove("hidden");
    answersDiv.innerHTML = ""; // Очищаем старые кнопки

    currentQ.options.forEach((opt, idx) => {
      const b = document.createElement("button");
      b.className = "ans";
      b.textContent = opt;
      b.onclick = () => handleAnswer(idx); // Проверяем по индексу
      answersDiv.appendChild(b);
    });
  } else {
    // 2. Если режим "Продвинутый" — показываем поле ввода
    answersDiv.classList.add("hidden");
    inputBlock.classList.remove("hidden");
    
    const inp = document.getElementById("manualAnswer");
    inp.value = ""; // Сбрасываем текст от прошлого вопроса
    inp.focus();    // Сразу ставим курсор, чтобы игрок мог печатать

    // Настраиваем кнопку "ОТВЕТИТЬ"
    document.getElementById("submitManual").onclick = () => {
      const userText = inp.value.trim().toLowerCase();
      const correctText = currentQ.options[currentQ.correct].toLowerCase();
      
      // Сравниваем текст. Если совпал — передаем индекс правильного ответа, если нет — -1
      if (userText === correctText) {
        handleAnswer(currentQ.correct);
      } else {
        handleAnswer(-1); 
      }
    };
  }
 // Вот тут закрывается функция nextQuizQuestion

  setTimer(); // Запускаем таймер для каждого вопроса
}

function setTimer() {
  quiz.timeLeft = QUIZ_TIME_SEC;
  const circle = document.getElementById("timerCircle");
  if(circle) circle.textContent = quiz.timeLeft;
  
  clearInterval(quiz.timer);
  quiz.timer = setInterval(() => {
    quiz.timeLeft--;
    if(circle) circle.textContent = quiz.timeLeft;
    
    if (quiz.timeLeft <= 0) {
      handleAnswer(null); // Время вышло
    }
  }, 1000);
}

function handleAnswer(chosen) {
  clearInterval(quiz.timer);
  const isCorrect = (chosen === currentQ.correct);
  
  if (isCorrect) {
    quiz.streak++;
    toast("✅ Correct!");
  } else {
    quiz.streak = 0;
    quiz.lives--;
    toast(chosen === null ? "⏱ Timeout" : "❌ Wrong");
  }

  // Сохраняем рекорд сразу, если побили его
  const state = loadState();
  const u = currentUser(state);
  if (u) {
    ensureUserFields(u);
    if (quiz.streak > u.bestStreak) {
      u.bestStreak = quiz.streak;
      saveState(state);
    }
  }

  // Задержка перед следующим вопросом
  setTimeout(() => {
    quiz.qIndex++;
    nextQuizQuestion();
  }, 1000);
}

function finishQuiz() {
  clearInterval(quiz.timer);
  alert(`Game Over!\nCurrent Streak: ${quiz.streak}`);
  render();
}

// ==========================================
// 7. PROFILE SIDE PANEL LOGIC
// ==========================================
function openProfile() {
  const state = loadState();
  const u = currentUser(state);
  if (!u) return; // Не открываем, если не залогинен
  ensureUserFields(u);

  // 1. Заполняем данными
  const dispNick = document.getElementById("displayNickname");
  const dispStreak = document.getElementById("displayBestStreak");
  const inpNick = document.getElementById("nicknameInput");
  const imgAvatar = document.getElementById("profileAvatar");

  if(dispNick) dispNick.textContent = u.nickname || u.username;
  if(dispStreak) dispStreak.textContent = u.bestStreak;
  if(inpNick) inpNick.value = u.nickname || "";
  
  if (u.avatarDataUrl && imgAvatar) {
    imgAvatar.src = u.avatarDataUrl;
  } else if (imgAvatar) {
    imgAvatar.src = "https://via.placeholder.com/100?text=User";
  }

  // 2. Анимация открытия
  if (profileOverlay) profileOverlay.classList.remove("hidden");
  // Небольшая задержка, чтобы CSS transition сработал
  setTimeout(() => {
    if (profilePanel) profilePanel.classList.add("active");
  }, 10);
}

function closeProfile() {
  if (profilePanel) profilePanel.classList.remove("active");
  // Ждем окончания анимации (0.4s в CSS) перед скрытием фона
  setTimeout(() => {
    if (profileOverlay) profileOverlay.classList.add("hidden");
  }, 400);
}

function saveProfile() {
  const state = loadState();
  const u = currentUser(state);
  if (!u) return;

  const inp = document.getElementById("nicknameInput");
  if (inp) {
    u.nickname = inp.value.trim();
  }
  
  saveState(state);
  toast("Profile Saved!");
  closeProfile();
  
  // Обновляем главный экран (если там отображается имя)
  render(); 
}

function onAvatarPicked(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const result = e.target.result;
    
    // Обновляем картинку сразу в UI
    const imgAvatar = document.getElementById("profileAvatar");
    if (imgAvatar) imgAvatar.src = result;

    // Сохраняем в State
    const state = loadState();
    const u = currentUser(state);
    if (u) {
      u.avatarDataUrl = result;
      saveState(state);
    }
  };
  reader.readAsDataURL(file);
}

// ==========================================
// 8. RENDER & NAVIGATION
// ==========================================
function renderHome() {
  const state = loadState();
  const u = currentUser(state);
  
  // Приветствие на главном экране
  const welcome = document.getElementById("homeWelcome");
  if (welcome && u) {
    welcome.textContent = `Hi, ${u.nickname || u.username}!`;
  }
  
  // Аватар на главном экране (кнопка открытия профиля)
  const homeAvatar = document.querySelector("#openProfile img"); // Если там img
  if (homeAvatar && u && u.avatarDataUrl) {
    homeAvatar.src = u.avatarDataUrl;
  }

  // Рендер карточек уровней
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
    
    el.onclick = () => {
        selectedLevel = lv;
        // Заполняем экран "Start Level"
        document.getElementById("levelIllus").textContent = lv.icon;
        document.getElementById("levelPill").textContent = lv.pill;
        document.getElementById("levelTitle").textContent = lv.name;
        document.getElementById("levelDesc").textContent = lv.desc;
        
        showOnly(levelScreen);
    };
    
    cards.appendChild(el);
  });
}

function render() {
  const state = loadState();
  if (!currentUser(state)) {
    showOnly(authScreen);
    renderAuthList();
  } else {
    showOnly(homeScreen);
    renderHome();
  }
}

// ==========================================
// 9. EVENT WIRING (LISTENERS)
// ==========================================
function wireEvents() {
  // --- Auth Forms ---
  document.getElementById("loginForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const u = document.getElementById("loginUsername").value;
    const p = document.getElementById("loginPassword").value;
    if (loginUser(u, p)) render();
    else alert("Wrong username or password");
  });

  document.getElementById("registerForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const u = document.getElementById("regUsername").value;
    const b = document.getElementById("regBirth").value;
    const p = document.getElementById("regPassword").value;
    try {
      registerUser(u, b, p);
      render();
    } catch (err) { alert(err.message); }
  });

  // --- Auth Tabs (Login/Register) ---
  const tLogin = document.getElementById("tabLogin");
  const tReg = document.getElementById("tabRegister");
  const fLogin = document.getElementById("loginForm");
  const fReg = document.getElementById("registerForm");

  if (tLogin && tReg && fLogin && fReg) {
    tLogin.onclick = () => {
      tLogin.classList.add("active");
      tReg.classList.remove("active");
      fLogin.classList.remove("hidden");
      fReg.classList.add("hidden");
    };
    tReg.onclick = () => {
      tReg.classList.add("active");
      tLogin.classList.remove("active");
      fReg.classList.remove("hidden");
      fLogin.classList.add("hidden");
    };
  }

  // --- Main Buttons ---
  document.getElementById("logoutBtn")?.addEventListener("click", () => {
    const s = loadState();
    s.currentUserId = null;
    saveState(s);
    render();
  });

  document.getElementById("startGame")?.addEventListener("click", () => {
    startQuiz(selectedLevel?.id);
  });

  document.getElementById("backToHome")?.addEventListener("click", () => {
    render();
  });

  document.getElementById("quitQuiz")?.addEventListener("click", () => {
    if (confirm("Quit this game?")) render();
  });

  // --- Mode Buttons ---
  document.getElementById("modeEasy")?.addEventListener("click", () => setMode('easy'));
  document.getElementById("modeHard")?.addEventListener("click", () => setMode('hard'));

  // --- Profile Events ---
  document.getElementById("openProfile")?.addEventListener("click", openProfile);
  document.getElementById("closeProfile")?.addEventListener("click", closeProfile);
  if (profileOverlay) profileOverlay.addEventListener("click", closeProfile);
  
  document.getElementById("saveProfile")?.addEventListener("click", saveProfile);

  const avatarInp = document.getElementById("avatarInput");
  if (avatarInp) {
    avatarInp.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        onAvatarPicked(e.target.files[0]);
      }
    });
  }
}

// ==========================================
// 10. INITIALIZATION
// ==========================================
let selectedLevel = null;

(async () => {
  await loadDB(); // Ждем загрузки JSON
  wireEvents();   // Навешиваем обработчики
  render();       // Рисуем текущий экран
})();
function setMode(mode) {
  quizMode = mode;
  // Меняем визуальный стиль кнопок
  document.getElementById("modeEasy").classList.toggle("active", mode === 'easy');
  document.getElementById("modeHard").classList.toggle("active", mode === 'hard');
}