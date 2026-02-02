<<<<<<< HEAD
// Render Home Avatar (user avatar in top right of Home screen)
function renderHomeAvatar() {
  const img = document.getElementById("homeAvatarImg");
  const btn = document.getElementById("homeAvatarBtn");
  if (!img || !btn) return;

  const state = loadState();
  const u = currentUser(state);
  if (!u) return;

  // если есть аватар — показываем
  if (u.avatarDataUrl) {
    img.src = u.avatarDataUrl;
  } else {
    // fallback — буква имени
    const letter = (u.nickname || u.username || "U")
      .charAt(0)
      .toUpperCase();

    img.src =
      `https://via.placeholder.com/100/3f75ff/ffffff?text=${letter}`;
  }

  // клик → профиль
  btn.onclick = openProfile;
}
=======
>>>>>>> beb51da58f73a3ecb8f80006e5138e21195a80cf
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

let quizMode = 'easy';       // Режим игры
let currentCategory = '';    // Текущая тема
let quizQuestions = [];      // Список вопросов
let currentQ = {};           // Текущий вопрос
let score = 0;               // Текущий счет

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach(s =>
    s.classList.add("hidden")
  );
  document.getElementById(screenId)?.classList.remove("hidden");
}

// 4️⃣ ниже — навешивание событий


// Категории (должны совпадать с ключами в data.json)
const LEVELS = [
  { id: "actors_photo", pill: "level 1", name: "Actors by photo", icon: "🎭", grad: "linear-gradient(90deg,#ff5a7a,#ff9a5a)", desc: "Guess actors by photo." },
  { id: "actors_films", pill: "level 2", name: "Actors by films", icon: "🍿", grad: "linear-gradient(90deg,#2f7dff,#37c6ff)", desc: "Guess the actor from film titles." },
  { id: "directors", pill: "level 3", name: "Directors", icon: "🎬", grad: "linear-gradient(90deg,#8b5cff,#ff88d8)", desc: "Guess the director by name/photo." },
  { id: "directors_films", pill: "level 4", name: "Directors by films", icon: "📽️", grad: "linear-gradient(90deg,#23c58b,#8be8c9)", desc: "Guess the director from filmography." },
  { id: "random", pill: "level 5", name: "Random", icon: "🎲", grad: "linear-gradient(90deg,#ffb703,#fb8500)", desc: "Mixed questions from all categories." },
];


// --- НОВЫЕ ПЕРЕМЕННЫЕ ДЛЯ РЕЖИМА ВЫЖИВАНИЯ ---
score = 0;                // Счет игрока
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
const leaderboardScreen = document.getElementById("leaderboardScreen");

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

function showOnly(screen){
<<<<<<< HEAD

=======
>>>>>>> beb51da58f73a3ecb8f80006e5138e21195a80cf
  [authScreen, homeScreen, levelScreen, quizScreen, leaderboardScreen]
    .forEach(s => s?.classList.add("hidden"));
  screen?.classList.remove("hidden");
}

/* =========================
<<<<<<< HEAD
   ACHIEVEMENTS RENDER
   ========================= */
const ACHIEVEMENTS = [
  {
    id: "first_game",
    name: "Play your first game",
    desc: "Finish any quiz run once.",
    icon: "bxs-flag-alt",
    get: (u) => ({
      current: Math.min(u.gamesPlayed, 1),
      target: 1
    })
  },
  {
    id: "streak_5",
    name: "Answer 5 in a row",
    desc: "Reach a 5 correct answers streak.",
    icon: "bxs-bolt-circle",
    get: (u) => ({
      current: Math.min(u.bestStreak, 5),
      target: 5
    })
  },
  {
    id: "streak_10",
    name: "Answer 10 in a row",
    desc: "Reach a 10 correct answers streak.",
    icon: "bxs-trophy",
    get: (u) => ({
      current: Math.min(u.bestStreak, 10),
      target: 10
    })
  },
  {
    id: "streak_15",
    name: "Answer 15 in a row",
    desc: "Reach a 15 correct answers streak.",
    icon: "bxs-crown",
    get: (u) => ({
      current: Math.min(u.bestStreak, 15),
      target: 15
    })
  },
  {
    id: "streak_20",
    name: "Answer 20 in a row",
    desc: "Reach a 20 correct answers streak.",
    icon: "bxs-medal",
    get: (u) => ({ current: Math.min(u.bestStreak, 20), target: 20 })
  }
];

function buildAchievements() {
  const state = loadState();
  const u = currentUser(state);
  if (!u) return;

  ensureUserFields(u);

  const listEl = document.getElementById("achList");
  const unlockedEl = document.getElementById("achUnlocked");
  const totalEl = document.getElementById("achTotal");
  if (!listEl || !unlockedEl || !totalEl) return;

  const rows = ACHIEVEMENTS.map(a => {
    const p = a.get(u);
    const target = Math.max(1, Number(p.target || 1));
    const current = Math.max(0, Number(p.current || 0));
    const pct = Math.round(Math.min(1, current / target) * 100);
    const unlocked = current >= target;

    return {
      ...a,
      current,
      target,
      pct,
      unlocked
    };
  });

  const unlockedCount = rows.filter(r => r.unlocked).length;
  unlockedEl.textContent = String(unlockedCount);
  totalEl.textContent = String(rows.length);

  listEl.innerHTML = rows.map(r => `
    <div class="ach-item ${r.unlocked ? "unlocked" : "locked"}">
      <div class="ach-ico">
        <i class="bx ${r.unlocked ? r.icon : "bx-lock-alt"}"></i>
      </div>

      <div class="ach-main">
        <div class="ach-name">${r.name}</div>
        <div class="ach-desc">${r.desc}</div>

        <div class="ach-progress">
          <div class="ach-bar">
            <div class="ach-fill" style="width:${r.pct}%"></div>
          </div>
          <div class="ach-pct">${r.pct}%</div>
        </div>
      </div>
=======
   LEADERBOARD RENDER
   ========================= */
function buildLeaderboard(mode) {
  const state = loadState();
  const users = (state?.users || []).map(u => ({
    username: u.username || "Player",
    bestStreak: Number(u.bestStreak || 0),
    avatar: u.avatarDataUrl || ""
  }));

  const sorted = users.sort((a,b) => b.bestStreak - a.bestStreak);

  const top3 = sorted.slice(0,3);
  const podiumOrder = [top3[1], top3[0], top3[2]]; // 2–1–3

  const podium = document.getElementById("lbPodium");
  const list = document.getElementById("lbList");
  if (!podium || !list) return;

  podium.innerHTML = podiumOrder.map((u, idx) => {
    const place = idx === 1 ? 1 : (idx === 0 ? 2 : 3);
    const cls = place === 1 ? "p1" : (place === 2 ? "p2" : "p3");
    return `
      <div class="podium ${cls}">
        <img class="podium-avatar" src="${u?.avatar || ""}" onerror="this.style.display='none'">
        <div class="podium-name">${u?.username || "—"}</div>
        <div class="podium-score">${u?.bestStreak || 0} QP</div>
        <div class="podium-place">${place}</div>
      </div>
    `;
  }).join("");

  list.innerHTML = sorted.slice(0,20).map((u, i) => `
    <div class="lb-row">
      <div class="lb-left">
        <div class="lb-pos">${i+1}</div>
        <div class="lb-user">${u.username}</div>
      </div>
      <div class="lb-right">${u.bestStreak} QP</div>
>>>>>>> beb51da58f73a3ecb8f80006e5138e21195a80cf
    </div>
  `).join("");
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
<<<<<<< HEAD
  if (!u.gamesPlayed) u.gamesPlayed = 0;
=======
>>>>>>> beb51da58f73a3ecb8f80006e5138e21195a80cf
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
currentQ = null;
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

function startQuiz() {
  showOnly(quizScreen);

  // СБРОС СОСТОЯНИЯ
  quiz.lives = QUIZ_LIVES; // Устанавливаем 3 жизни [cite: 8, 14]
  score = 0;               // Обнуляем очки
  quiz.qIndex = 0;         // Начинаем с первого вопроса
  quiz.streak = 0;
  quiz.maxStreak = 0;

  const categoryData = DB[currentCategory];
  if (!categoryData) return render();

  // Перемешиваем вопросы
  quiz.pool = [...categoryData].sort(() => 0.5 - Math.random());
  quiz.pool = quiz.pool.slice(0, QUIZ_QUESTIONS_PER_RUN);
  
  nextQuizQuestion();
}

function nextQuizQuestion() {
<<<<<<< HEAD
    // Сброс 50/50
    window.fiftyUsed = false;
    const fiftyBtn = document.getElementById("fiftyFiftyBtn");
    if (fiftyBtn) {
      fiftyBtn.disabled = false;
      fiftyBtn.onclick = function() {
        if (window.fiftyUsed) return;
        window.fiftyUsed = true;
        this.disabled = true;
        // Оставляем правильный и случайный один неверный
        const correct = currentQ.correct;
        const btns = Array.from(document.querySelectorAll("#answers .ans"));
        const wrong = btns.map((b,i) => i).filter(i => i !== correct);
        // Случайно выбрать один неверный, который останется
        const keepWrong = wrong[Math.floor(Math.random()*wrong.length)];
        btns.forEach((b,i) => {
          if (i !== correct && i !== keepWrong) {
            b.style.visibility = "hidden";
          }
        });
      };
    }
=======
>>>>>>> beb51da58f73a3ecb8f80006e5138e21195a80cf
  quiz.locked = false;
  if (quiz.qIndex >= quiz.pool.length || quiz.lives <= 0) {
    return finishQuiz();
  }

  currentQ = quiz.pool[quiz.qIndex];
  const qMeta = document.getElementById("qMeta");
if (qMeta) {
  const hearts = "❤️".repeat(quiz.lives);
<<<<<<< HEAD
  qMeta.innerText = '';
=======
  qMeta.innerText = `Score: ${score} | Streak: ${quiz.streak} | ${hearts}`;
>>>>>>> beb51da58f73a3ecb8f80006e5138e21195a80cf
}
  // --- ОБНОВЛЯЕМ ВЕРХНЮЮ ПАНЕЛЬ ---
  const hearts = "❤️".repeat(quiz.lives);
  const livesLabel = document.getElementById("livesLabel");
if (livesLabel) livesLabel.textContent = String(quiz.lives);

  // Скрываем старую надпись "Question X of 10" если она в другом элементе
  // Или просто убедись, что qMeta — это тот самый ID, который на скриншоте внизу.
  document.getElementById("questionText").textContent = currentQ.q;

  const imgCont = document.getElementById("questionImageContainer");
const imgEl = document.getElementById("questionImage");

if (currentQ.image && imgEl) {
  imgEl.src = currentQ.image;
  imgCont?.classList.remove("hidden");
} else {
  if (imgEl) imgEl.src = "";
  imgCont?.classList.add("hidden");
}


  // --- ЛОГИКА ОТВЕТОВ (Easy/Hard) ---
  const answersDiv = document.getElementById("answers");
  const inputBlock = document.getElementById("inputAnswerBlock");

  if (quizMode === 'easy') {
    inputBlock.classList.add("hidden");
    answersDiv.classList.remove("hidden");
    answersDiv.innerHTML = "";

    currentQ.options.forEach((opt, idx) => {
      const b = document.createElement("button");
      b.className = "ans";
      b.textContent = opt;
      b.onclick = () => handleAnswer(idx, b);
      answersDiv.appendChild(b);
    });
  } else {
    answersDiv.classList.add("hidden");
    inputBlock.classList.remove("hidden");
    manualAnswerInput.value = "";
    manualAnswerInput.focus();

    submitManualBtn.onclick = () => {
      const userText = manualAnswerInput.value.trim().toLowerCase();
      const correctText = currentQ.options[currentQ.correct].toLowerCase();
      handleAnswer(userText === correctText ? currentQ.correct : -1);
    };
  }

  setTimer();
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

function handleAnswer(selectedIndex, clickedBtn = null) {
  if (quiz.locked) return;
  quiz.locked = true;

  clearInterval(quiz.timer);

  const buttons = Array.from(document.querySelectorAll("#answers .ans"));
  const correctIndex = currentQ.correct;

  // если нажали кнопку — маленький "tap" эффект
  if (clickedBtn) clickedBtn.classList.add("picked");

  // блокируем все кнопки
  buttons.forEach(b => b.disabled = true);

  // подсветка правильного
  if (buttons[correctIndex]) buttons[correctIndex].classList.add("correct");

  // если ответ неверный (или время вышло / null)
  if (selectedIndex !== correctIndex) {
    if (clickedBtn) clickedBtn.classList.add("wrong");
    buttons.forEach((b, i) => {
      if (i !== correctIndex) b.classList.add("dim");
    });
  } else {
    // правильный — остальные чуть приглушим
    buttons.forEach((b, i) => {
      if (i !== correctIndex) b.classList.add("dim");
    });
  }

  const isCorrect = (selectedIndex === correctIndex);

  if (isCorrect) {
    score++;
    quiz.streak = (quiz.streak || 0) + 1;
    quiz.maxStreak = Math.max(quiz.maxStreak || 0, quiz.streak);
  } else {
    quiz.streak = 0;
    quiz.lives--;
    if (navigator.vibrate) navigator.vibrate(200);

    if (quiz.lives <= 0) {
      setTimeout(() => finishQuiz(), 650);
      return;
    }
  }

  quiz.qIndex++;

  // даём анимации проиграться
  setTimeout(() => {
    nextQuizQuestion();
  }, 650);
}

function finishQuiz() {
  clearInterval(quiz.timer);

  // ✅ roundBest должен существовать всегда
  const roundBest = Math.max(quiz.maxStreak || 0, quiz.streak || 0);

  const state = loadState();
  const u = currentUser(state);

  if (u) {
    ensureUserFields(u);
<<<<<<< HEAD
    // NEW: счетчик сыгранных игр
    u.gamesPlayed += 1;
    if (roundBest > u.bestStreak) {
      u.bestStreak = roundBest;
    }
    saveState(state);
=======
    if (roundBest > u.bestStreak) {
      u.bestStreak = roundBest;
      saveState(state);
    }
>>>>>>> beb51da58f73a3ecb8f80006e5138e21195a80cf
  }

  alert(`Game Over!\nBest streak this round: ${roundBest}\nCurrent streak: ${quiz.streak}`);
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
<<<<<<< HEAD
    renderHomeAvatar();
=======
>>>>>>> beb51da58f73a3ecb8f80006e5138e21195a80cf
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
document.getElementById("openLeaderboardHome")?.addEventListener("click", () => {
<<<<<<< HEAD
  buildAchievements();
  showOnly(leaderboardScreen);
=======
  buildLeaderboard("all");        // если функция у тебя уже добавлена
  showOnly(leaderboardScreen);    // или showScreen("leaderboardScreen"), если хочешь
>>>>>>> beb51da58f73a3ecb8f80006e5138e21195a80cf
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
    if (selectedLevel) {
      currentCategory = selectedLevel.id;
      startQuiz();
    }
  });

  document.getElementById("backToHome")?.addEventListener("click", () => {
    render();
  });

  document.getElementById("goHome")?.addEventListener("click", () => {
    render();
  });

  document.getElementById("backFromLeaderboard")?.addEventListener("click", () => {
    showOnly(homeScreen);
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
// Click animation for category cards (no onclick needed)
document.addEventListener("click", (e) => {
  const card = e.target.closest(".level-card");
  if (!card) return;

  // ripple
  const rect = card.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "ripple";

  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = size + "px";
  ripple.style.left = (e.clientX - rect.left - size / 2) + "px";
  ripple.style.top  = (e.clientY - rect.top  - size / 2) + "px";

  card.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove());
});
// Tap animation for top icons
document.querySelectorAll(".top-icons .icon-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    btn.classList.remove("tap-jump");
    // перезапуск анимации
    void btn.offsetWidth;
    btn.classList.add("tap-jump");
    setTimeout(() => btn.classList.remove("tap-jump"), 450);
  });
});

