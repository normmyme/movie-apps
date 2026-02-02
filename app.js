// ===== Fluid draggable bottom nav =====
(function initFluidNav(){
  const nav = document.getElementById("navGlass") || document.querySelector(".nav-glass");
  const indicator = document.getElementById("navIndicator");
  const items = nav ? Array.from(nav.querySelectorAll(".nav-item")) : [];
  if (!nav || !indicator || items.length === 0) return;

  let isDown = false;
  let targetX = 0;  // where bubble should go
  let currentX = 0; // animated position
  let vel = 0;      // spring velocity
  let activeIndex = 0;

  function itemCenterX(el){
    const navRect = nav.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return (r.left + r.width/2) - navRect.left; // local X
  }

  function setActive(idx, commit=false){
    activeIndex = idx;
    items.forEach((b,i)=> b.classList.toggle("active", i===idx));
    targetX = itemCenterX(items[idx]) - indicator.offsetWidth/2;

    if (commit) {
      const to = items[idx].dataset.nav;
      runNavAction(to);
    }
  }

  function nearestIndexFromClientX(clientX){
    const navRect = nav.getBoundingClientRect();
    const localX = clientX - navRect.left;
    let bestI = 0, bestD = Infinity;
    for (let i=0;i<items.length;i++){
      const c = itemCenterX(items[i]);
      const d = Math.abs(c - localX);
      if (d < bestD){ bestD = d; bestI = i; }
    }
    return bestI;
  }

  // nice “spring” animation (like iOS)
  function tick(){
    // spring constants (more fluid)
    const k = 0.11;      // stiffness (less = smoother)
    const damping = 0.82; // damping (more = smoother)

    const dx = targetX - currentX;
    vel = vel * damping + dx * k;
    currentX += vel;

    // Усиленный эффект "капли": асимметричное растяжение по направлению движения
    const maxStretch = 32;
    const stretch = Math.max(-maxStretch, Math.min(vel*2.2, maxStretch));
    // Базовые значения border-radius
    const base = [55,45,52,48,60,45,55,40];
    // Если движется вправо — тянем правую часть, влево — левую
    const dynamic = [
      base[0] - stretch*0.7, // top-left
      base[1] + stretch*0.2, // top-right
      base[2] + stretch*1.1, // bottom-right
      base[3] - stretch*0.6, // bottom-left
      base[4] - stretch*0.5, // top-left (vertical)
      base[5] + stretch*0.7, // top-right (vertical)
      base[6] + stretch*0.9, // bottom-right (vertical)
      base[7] - stretch*0.3  // bottom-left (vertical)
    ];
    indicator.style.borderRadius = `${dynamic[0]}% ${dynamic[1]}% ${dynamic[2]}% ${dynamic[3]}% / ${dynamic[4]}% ${dynamic[5]}% ${dynamic[6]}% ${dynamic[7]}%`;

    indicator.style.transform = `translate3d(${currentX}px, -50%, 0)`;

    requestAnimationFrame(tick);
  }

  // init position to currently active item
  activeIndex = Math.max(0, items.findIndex(x => x.classList.contains("active")));
  if (activeIndex < 0) activeIndex = 0;
  targetX = itemCenterX(items[activeIndex]) - indicator.offsetWidth/2;
  currentX = targetX;
  indicator.style.transform = `translate3d(${currentX}px, -50%, 0)`;

  requestAnimationFrame(tick);

  // Pointer drag
  nav.addEventListener("pointerdown", (e) => {
    isDown = true;
    nav.classList.add("dragging");
    nav.setPointerCapture?.(e.pointerId);

    const idx = nearestIndexFromClientX(e.clientX);
    setActive(idx, false);
  });

  nav.addEventListener("pointermove", (e) => {
    if (!isDown) return;
    const idx = nearestIndexFromClientX(e.clientX);
    if (idx !== activeIndex) setActive(idx, false);

    // also let the bubble follow finger a bit (more fluid)
    const navRect = nav.getBoundingClientRect();
    const localX = e.clientX - navRect.left;
    const follow = localX - indicator.offsetWidth/2;
    // blend: 70% snap-to-item, 30% finger-follow
    targetX = targetX*0.7 + follow*0.3;
  });

  function endDrag(e){
    if (!isDown) return;
    isDown = false;
    nav.classList.remove("dragging");

    // snap + commit action
    setActive(activeIndex, true);
  }

  nav.addEventListener("pointerup", endDrag);
  nav.addEventListener("pointercancel", endDrag);

  // Click still works
  items.forEach((btn, idx) => {
    btn.addEventListener("click", () => setActive(idx, true));
  });

  function runNavAction(to){
    switch (to) {
      case "home":
        render?.();
        break;
      case "achievements":
        buildAchievements?.();
        showOnly?.(leaderboardScreen);
        break;
      case "profile":
        openProfile?.();
        break;
      case "logout":
        if (confirm("Log out?")) {
          localStorage.removeItem(STORE_KEY);
          location.reload();
        }
        break;
    }
  }
})();
// ===== Fact Modal Logic =====
function resetFactUI() {
  // пока ничего не делаем, но удобно иметь хук на будущее
}

function getFactForCurrentQuestion() {
  // Будущее расширение: ты добавишь поле в data.json:
  // fact: "..." или facts: ["...", "..."]
  // Пока показываем заглушку

  if (currentQ && currentQ.fact) {
    return {
      title: "Did you know?",
      body: String(currentQ.fact)
    };
  }

  return {
    title: "Did you know?",
    body: "В разработке"
  };
}

function openFactModal() {
  const modal = document.getElementById("factModal");
  const titleEl = document.getElementById("factTitle");
  const bodyEl = document.getElementById("factBody");
  if (!modal || !titleEl || !bodyEl) return;

  const fact = getFactForCurrentQuestion();
  titleEl.textContent = fact.title;
  bodyEl.textContent = fact.body;

  modal.classList.remove("hidden");
}

function closeFactModal() {
  const modal = document.getElementById("factModal");
  if (!modal) return;
  modal.classList.add("hidden");
}

document.getElementById("factBtn")?.addEventListener("click", () => {
  openFactModal();
});

document.getElementById("closeFact")?.addEventListener("click", closeFactModal);

// закрытие по клику по фону
document.getElementById("factModal")?.addEventListener("click", (e) => {
  if (e.target && e.target.id === "factModal") closeFactModal();
});
// ===== Hint UI & Logic =====
function renderHintUI() {
  const btn = document.getElementById("hintBtn");
  const text = document.getElementById("hintText");
  if (!btn || !text) return;

  btn.disabled = quiz.hintUsed || quiz.locked;

  // сбрасываем текст подсказки на каждый новый вопрос
  text.textContent = "";
  text.classList.add("hidden");
}

function placeHintRow() {
  const row = document.getElementById("hintRow");
  const imgCont = document.getElementById("questionImageContainer");
  const qText = document.getElementById("questionText");
  const answers = document.getElementById("answers");
  if (!row || !imgCont || !qText || !answers) return;

  const hasImage = !imgCont.classList.contains("hidden");

  // Если есть фото → подсказка сразу под фото
  // Если фото нет → подсказка под вопросом
  if (hasImage) {
    imgCont.insertAdjacentElement("afterend", row);
  } else {
    qText.insertAdjacentElement("afterend", row);
  }
}

document.getElementById("hintBtn")?.addEventListener("click", () => {
  if (quiz.hintUsed || quiz.locked) return;
  applyHint();
});

function applyHint() {
  quiz.hintUsed = true;
  renderHintUI();

  const hintTextEl = document.getElementById("hintText");

  // EASY: убираем один неправильный вариант
  if (quizMode === "easy") {
    const answersDiv = document.getElementById("answers");
    if (!answersDiv) return;

    const btns = Array.from(answersDiv.querySelectorAll("button.ans"));
    const wrongBtns = btns.filter((b, i) => i !== currentQ.correct && !b.classList.contains("hinted"));

    if (!wrongBtns.length) return;

    // случайный неправильный
    const pick = wrongBtns[Math.floor(Math.random() * wrongBtns.length)];
    pick.classList.add("hinted");
    pick.disabled = true;

    toast("One wrong answer removed");
    return;
  }

  // HARD: показываем первую букву правильного ответа
  const correct = (currentQ.options[currentQ.correct] || "").trim();
  const first = correct ? correct[0].toUpperCase() : "?";

  if (hintTextEl) {
    hintTextEl.textContent = `First letter: ${first}`;
    hintTextEl.classList.remove("hidden");
  }
}
// ===== Bottom Nav Logic =====
document.querySelectorAll(".nav-item").forEach(btn => {
  btn.addEventListener("click", () => {
    // active state
    document.querySelectorAll(".nav-item").forEach(b => {
      b.classList.remove("active");
      // Удаляем nav-bubble у всех
      const bubble = b.querySelector('.nav-bubble');
      if (bubble) {
        const icon = bubble.querySelector('i');
        if (icon) b.appendChild(icon);
        bubble.remove();
      }
    });
    btn.classList.add("active");
    // Добавляем nav-bubble только к активной
    const icon = btn.querySelector('i');
    if (icon) {
      const bubble = document.createElement('span');
      bubble.className = 'nav-bubble';
      bubble.appendChild(icon);
      btn.appendChild(bubble);
    }

    const to = btn.dataset.nav;

    switch (to) {
      case "home":
        render();
        break;

      case "achievements":
        buildAchievements();
        showOnly(leaderboardScreen);
        break;

      case "profile":
        openProfile();
        break;

      case "logout":
        if (confirm("Log out?")) {
          localStorage.removeItem(STORE_KEY);
          location.reload();
        }
        break;
    }
  });
});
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

function getTimeForCategory() {
  return currentCategory === "random" ? 20 : QUIZ_TIME_SEC;
}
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
// achievementsScreen удалён, используем только leaderboardScreen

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
  [authScreen, homeScreen, levelScreen, quizScreen, leaderboardScreen]
    .forEach(s => s?.classList.add("hidden"));
  screen?.classList.remove("hidden");
}

/* =========================
   LEADERBOARD RENDER
   ========================= */


/* =========================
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
  }
  // Add more achievements as needed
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
  if (!u.gamesPlayed) u.gamesPlayed = 0;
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
  streak: 0,
  hintUsed: false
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
  quiz.locked = false;
  if (quiz.qIndex >= quiz.pool.length || quiz.lives <= 0) {
    return finishQuiz();
  }

  currentQ = quiz.pool[quiz.qIndex];
  quiz.hintUsed = false;
  renderHintUI();
  placeHintRow();
  resetFactUI();
  // Перемешиваем варианты только для категории 'directors'
  if (currentCategory === 'directors' && Array.isArray(currentQ.options)) {
    // Сохраняем правильный ответ
    const correctValue = currentQ.options[currentQ.correct];
    // Перемешиваем копию массива
    const shuffled = [...currentQ.options].sort(() => Math.random() - 0.5);
    // Находим новый индекс правильного ответа
    const newCorrect = shuffled.findIndex(opt => opt === correctValue);
    currentQ.options = shuffled;
    currentQ.correct = newCorrect;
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

  placeHintRow();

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
  quiz.timeLeft = getTimeForCategory();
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
    // NEW: счетчик сыгранных игр
    u.gamesPlayed += 1;
    if (roundBest > u.bestStreak) {
      u.bestStreak = roundBest;
    }
    saveState(state);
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
  buildAchievements();
  showOnly(leaderboardScreen);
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

