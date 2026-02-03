// ===== FIREBASE CONFIGURATION =====
const firebaseConfig = {
  apiKey: "AIzaSyBioRAij6OlwcL1Uz1UYQnvoFtAs_g4lLw",
  authDomain: "movie-quiz-c7919.firebaseapp.com",
  databaseURL: "https://movie-quiz-c7919-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "movie-quiz-c7919",
  storageBucket: "movie-quiz-c7919.firebasestorage.app",
  messagingSenderId: "927652239463",
  appId: "1:927652239463:web:5600357409449920245cc2",
  measurementId: "G-PK1N7DPY85"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const database = firebase.database();

// ===== GLOBAL STATE =====
let currentFirebaseUser = null;
let currentUserData = null;
let chatMessagesRef = null;
let onlineUsersRef = null;
let userPresenceRef = null;

// ===== FIREBASE AUTH FUNCTIONS =====
async function registerWithFirebase(email, password, username, birthdate, country, firstName, lastName) {
  try {
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    const user = userCredential.user;
    
    // Save user data to database
    await database.ref('users/' + user.uid).set({
      username: username,
      firstName: firstName || '',
      lastName: lastName || '',
      email: email,
      birthdate: birthdate,
      country: country || '',
      createdAt: Date.now(),
      nickname: username,
      bestStreak: 0,
      totalScore: 0,
      gamesPlayed: 0,
      avatarUrl: null
    });
    
    return user;
  } catch (error) {
    throw new Error(error.message);
  }
}

async function loginWithFirebase(email, password) {
  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    return userCredential.user;
  } catch (error) {
    throw new Error(error.message);
  }
}

async function logoutFromFirebase() {
  try {
    // Remove presence
    if (userPresenceRef) {
      await userPresenceRef.remove();
    }
    await auth.signOut();
  } catch (error) {
    console.error('Logout error:', error);
  }
}

// Listen for auth state changes
auth.onAuthStateChanged(async (user) => {
  console.log('Auth state changed. User:', user);
  if (user) {
    currentFirebaseUser = user;
    
    // Load user data
    try {
      const snapshot = await database.ref('users/' + user.uid).once('value');
      currentUserData = snapshot.val();
      console.log('User data loaded:', currentUserData);
      
      // Setup presence
      setupUserPresence(user.uid);
      
      // Setup chat listeners
      setupChatListeners();
      
      // Render home screen
      showOnly(homeScreen);
      renderHome();
    } catch (error) {
      console.error('Error loading user data:', error);
      alert('Failed to load user data: ' + error.message);
    }
  } else {
    console.log('User not authenticated, showing auth screen');
    currentFirebaseUser = null;
    currentUserData = null;
    showOnly(authScreen);
  }
});

// ===== PRESENCE SYSTEM =====
function setupUserPresence(userId) {
  // Reference to this user's presence
  userPresenceRef = database.ref('presence/' + userId);
  
  // Set up connection monitoring
  const connectedRef = database.ref('.info/connected');
  connectedRef.on('value', (snapshot) => {
    if (snapshot.val() === true) {
      // When connected, set user as online
      userPresenceRef.set({
        online: true,
        username: currentUserData?.username || 'Anonymous',
        lastSeen: Date.now()
      });
      
      // Remove presence when disconnected
      userPresenceRef.onDisconnect().remove();
    }
  });
}

// ===== CHAT FUNCTIONS =====
let chatListenersActive = false;

function setupChatListeners() {
  if (chatListenersActive) return; // Avoid duplicate listeners
  
  chatMessagesRef = database.ref('chat/messages').limitToLast(50);
  onlineUsersRef = database.ref('presence');
  
  // Update online count
  onlineUsersRef.on('value', (snapshot) => {
    const count = snapshot.numChildren();
    const countEl = document.getElementById('onlineCount');
    if (countEl) {
      countEl.textContent = count + ' online';
    }
  });
  
  chatListenersActive = true;
}

function startChatMessageListener() {
  if (!chatMessagesRef) return;
  
  // Remove old listener
  chatMessagesRef.off('child_added');
  
  // Track last timestamp to only show new messages
  let initialLoad = true;
  let lastTimestamp = Date.now();
  
  chatMessagesRef.on('child_added', (snapshot) => {
    const message = snapshot.val();
    
    // On initial load, don't auto-display (we'll load them manually)
    if (initialLoad) {
      return;
    }
    
    // Only display new messages after initial load
    if (message.timestamp > lastTimestamp) {
      displayChatMessage(message);
      
      // Show badge if chat is not open
      const isChatOpen = !chatScreen.classList.contains('hidden');
      if (!isChatOpen && message.userId !== currentFirebaseUser?.uid) {
        showChatBadge();
      }
    }
  });
  
  // After a short delay, start showing new messages
  setTimeout(() => {
    initialLoad = false;
    lastTimestamp = Date.now();
  }, 500);
}

// Cache for user data to avoid repeated database calls
const userDataCache = {};

async function getUserData(userId) {
  // Check cache first
  if (userDataCache[userId]) {
    return userDataCache[userId];
  }
  
  try {
    const snapshot = await database.ref('users/' + userId).once('value');
    const userData = snapshot.val();
    if (userData) {
      userDataCache[userId] = userData;
    }
    return userData;
  } catch (error) {
    console.error('Error fetching user data:', error);
    return null;
  }
}

// Clear cache for a specific user (call after profile update)
function clearUserCache(userId) {
  delete userDataCache[userId];
}

async function displayChatMessage(message) {
  const messagesContainer = document.getElementById('chatMessages');
  if (!messagesContainer) {
    console.log('No messages container found');
    return;
  }
  
  console.log('Displaying message:', message);
  
  // Remove empty state if exists
  const emptyState = messagesContainer.querySelector('.chat-empty');
  if (emptyState) {
    emptyState.remove();
  }
  
  // Check if message already exists (prevent duplicates)
  const messageId = `msg-${message.userId}-${message.timestamp}`;
  if (messagesContainer.querySelector(`[data-message-id="${messageId}"]`)) {
    console.log('Message already exists, skipping');
    return; // Message already displayed
  }
  
  // Fetch current user data for this message's author
  const userData = await getUserData(message.userId);
  const displayName = userData?.nickname || userData?.username || message.username || 'Anonymous';
  const avatarUrl = userData?.avatarUrl || message.avatarUrl;
  
  const messageDiv = document.createElement('div');
  const isOwn = message.userId === currentFirebaseUser?.uid;
  messageDiv.className = `chat-msg ${isOwn ? 'msg-own' : 'msg-other'}`;
  messageDiv.setAttribute('data-message-id', messageId);
  
  const time = new Date(message.timestamp).toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true
  });
  
  // Default avatar SVG
  const defaultAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23667eea'/%3E%3Ctext x='20' y='26' text-anchor='middle' fill='white' font-size='16' font-family='Arial'%3E👤%3C/text%3E%3C/svg%3E";
  const avatarSrc = avatarUrl || defaultAvatar;
  
  // Message status indicator (only for own messages)
  const statusIndicator = isOwn ? getStatusIndicator(message) : '';
  const senderName = escapeHtml(displayName);
  
  if (isOwn) {
    // My message - right side
    messageDiv.innerHTML = `
      <div class="msg-row">
        <div class="msg-content">
          <div class="msg-name msg-name-right">${senderName}</div>
          <div class="msg-bubble msg-bubble-own">
            <p>${escapeHtml(message.text)}</p>
          </div>
          <div class="msg-meta msg-meta-right">
            ${statusIndicator}
            <span class="msg-time">${time}</span>
          </div>
        </div>
        <img class="msg-avatar" src="${avatarSrc}" alt="" data-user-id="${message.userId}">
      </div>
    `;
  } else {
    // Other's message - left side
    messageDiv.innerHTML = `
      <div class="msg-row">
        <img class="msg-avatar" src="${avatarSrc}" alt="" data-user-id="${message.userId}">
        <div class="msg-content">
          <div class="msg-name">${senderName}</div>
          <div class="msg-bubble msg-bubble-other">
            <p>${escapeHtml(message.text)}</p>
          </div>
          <div class="msg-meta">
            <span class="msg-time">${time}</span>
          </div>
        </div>
      </div>
    `;
  }
  
  // Add click handler for avatar
  const avatar = messageDiv.querySelector('.msg-avatar');
  if (avatar) {
    avatar.style.cursor = 'pointer';
    avatar.addEventListener('click', () => openUserProfile(message.userId));
  }
  
  messagesContainer.appendChild(messageDiv);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
  
  console.log('Message displayed successfully');
}

async function sendChatMessage(text) {
  if (!text.trim() || !currentFirebaseUser) {
    console.log('Cannot send: empty text or no user');
    return;
  }
  
  try {
    // Use nickname if available, fallback to username
    const displayName = currentUserData?.nickname || currentUserData?.username || 'Anonymous';
    
    const messageData = {
      text: text.trim(),
      username: displayName,
      userId: currentFirebaseUser.uid,
      avatarUrl: currentUserData?.avatarUrl || null,
      timestamp: Date.now(),
      status: 'sent', // sent -> delivered -> read
      readBy: {}
    };
    
    console.log('Sending message:', messageData);
    
    await database.ref('chat/messages').push(messageData);
    
    console.log('Message sent successfully');
    
    // Clear input
    const chatInput = document.getElementById('chatInput');
    if (chatInput) chatInput.value = '';
    
  } catch (error) {
    console.error('Error sending message:', error);
    toast('Failed to send message: ' + error.message);
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===== MESSAGE STATUS INDICATORS =====
function getStatusIndicator(message) {
  const readBy = message.readBy || {};
  const readCount = Object.keys(readBy).filter(uid => uid !== message.userId).length;
  
  if (readCount > 0) {
    // Read - two drops (less transparent)
    return `<span class="msg-status read" title="Seen">
      <span class="status-drop"></span>
      <span class="status-drop"></span>
    </span>`;
  } else {
    // Delivered - one transparent drop
    return `<span class="msg-status delivered" title="Delivered">
      <span class="status-drop"></span>
    </span>`;
  }
}

// Mark messages as read when viewing chat
function markMessagesAsRead() {
  if (!chatMessagesRef || !currentFirebaseUser) return;
  
  chatMessagesRef.once('value', (snapshot) => {
    snapshot.forEach((child) => {
      const msg = child.val();
      // Only mark other users' messages as read
      if (msg.userId !== currentFirebaseUser.uid) {
        const readPath = `chat/messages/${child.key}/readBy/${currentFirebaseUser.uid}`;
        database.ref(readPath).set(Date.now());
      }
    });
  });
}

function showChatScreen() {
  console.log('Opening chat screen...');
  showOnly(chatScreen);
  
  // Hide badge when opening chat
  hideChatBadge();
  
  // Mark messages as read
  markMessagesAsRead();
  
  // Clear messages container first
  const messagesContainer = document.getElementById('chatMessages');
  if (messagesContainer) {
    messagesContainer.innerHTML = `
      <div class="chat-empty">
        <i class="bx bxs-message-rounded-dots"></i>
        <p>Loading messages...</p>
      </div>
    `;
  }
  
  // Load existing messages
  if (chatMessagesRef) {
    console.log('Loading existing messages...');
    chatMessagesRef.once('value', (snapshot) => {
      const container = document.getElementById('chatMessages');
      if (!container) {
        console.log('Container not found!');
        return;
      }
      
      console.log('Messages count:', snapshot.numChildren());
      
      // Clear container
      container.innerHTML = '';
      
      if (!snapshot.exists() || snapshot.numChildren() === 0) {
        console.log('No messages found');
        container.innerHTML = `
          <div class="chat-empty">
            <i class="bx bxs-message-rounded-dots"></i>
            <p>No messages yet<br>Be the first to say hi!</p>
          </div>
        `;
      } else {
        // Display all existing messages
        console.log('Displaying messages...');
        snapshot.forEach((childSnapshot) => {
          displayChatMessage(childSnapshot.val());
        });
      }
      
      // Now start listening for new messages
      console.log('Starting message listener...');
      startChatMessageListener();
    }).catch(error => {
      console.error('Error loading messages:', error);
    });
  } else {
    console.error('chatMessagesRef is not initialized!');
  }
  
  // Input field
  const chatInput = document.getElementById('chatInput');
  if (chatInput) {
    chatInput.value = '';
    setTimeout(() => chatInput.focus(), 100);
  }
}

// ===== CHAT BADGE FUNCTIONS =====
function showChatBadge() {
  const badge = document.getElementById('chatBadge');
  if (badge) {
    badge.classList.remove('hidden');
  }
}

function hideChatBadge() {
  const badge = document.getElementById('chatBadge');
  if (badge) {
    badge.classList.add('hidden');
  }
}

// ===== USER PROFILE MODAL =====
async function openUserProfile(userId) {
  if (!userId) return;
  
  const modal = document.getElementById('userProfileModal');
  if (!modal) return;
  
  try {
    // Load user data from Firebase
    const snapshot = await database.ref('users/' + userId).once('value');
    const userData = snapshot.val();
    
    if (!userData) {
      toast('User not found');
      return;
    }
    
    // Default avatar
    const defaultAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23667eea'/%3E%3Ctext x='50' y='65' text-anchor='middle' fill='white' font-size='40' font-family='Arial'%3E👤%3C/text%3E%3C/svg%3E";
    
    // Fill modal with user data
    document.getElementById('userProfileAvatar').src = userData.avatarUrl || defaultAvatar;
    document.getElementById('userProfileName').textContent = userData.nickname || userData.username || 'Anonymous';
    
    // Format join date
    const joinDate = userData.createdAt ? new Date(userData.createdAt) : new Date();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    document.getElementById('userProfileJoined').textContent = `Member since ${monthNames[joinDate.getMonth()]} ${joinDate.getFullYear()}`;
    
    // Stats
    document.getElementById('userProfileGames').textContent = userData.gamesPlayed || 0;
    document.getElementById('userProfileStreak').textContent = userData.bestStreak || 0;
    document.getElementById('userProfileScore').textContent = userData.totalScore || 0;
    
    // Online status
    const statusEl = document.getElementById('userProfileStatus');
    const presenceSnapshot = await database.ref('presence/' + userId).once('value');
    const isOnline = presenceSnapshot.exists() && presenceSnapshot.val()?.online;
    statusEl.className = 'user-profile-status ' + (isOnline ? 'online' : 'offline');
    statusEl.title = isOnline ? 'Online' : 'Offline';
    
    // Build achievements
    const achList = document.getElementById('userProfileAchList');
    achList.innerHTML = '';
    
    const userAchievements = [
      { 
        id: 'first_game', 
        name: 'First Game', 
        icon: '🎮', 
        desc: 'Played first quiz',
        unlocked: (userData.gamesPlayed || 0) >= 1 
      },
      { 
        id: 'streak_5', 
        name: 'Hot Streak', 
        icon: '🔥', 
        desc: '5 correct in a row',
        unlocked: (userData.bestStreak || 0) >= 5 
      },
      { 
        id: 'streak_10', 
        name: 'Unstoppable', 
        icon: '⚡', 
        desc: '10 correct in a row',
        unlocked: (userData.bestStreak || 0) >= 10 
      },
      { 
        id: 'games_10', 
        name: 'Dedicated', 
        icon: '🏆', 
        desc: 'Played 10 games',
        unlocked: (userData.gamesPlayed || 0) >= 10 
      },
      { 
        id: 'score_100', 
        name: 'Century', 
        icon: '💯', 
        desc: '100+ total score',
        unlocked: (userData.totalScore || 0) >= 100 
      },
      { 
        id: 'veteran', 
        name: 'Veteran', 
        icon: '👑', 
        desc: '50 games played',
        unlocked: (userData.gamesPlayed || 0) >= 50 
      }
    ];
    
    userAchievements.forEach(ach => {
      const achEl = document.createElement('div');
      achEl.className = `user-ach-item ${ach.unlocked ? 'unlocked' : 'locked'}`;
      achEl.innerHTML = `
        <span class="user-ach-icon">${ach.unlocked ? ach.icon : '🔒'}</span>
        <div class="user-ach-info">
          <span class="user-ach-name">${ach.name}</span>
          <span class="user-ach-desc">${ach.desc}</span>
        </div>
      `;
      achList.appendChild(achEl);
    });
    
    // Show modal
    modal.classList.remove('hidden');
    
  } catch (error) {
    console.error('Error loading user profile:', error);
    toast('Failed to load profile');
  }
}

function closeUserProfileModal() {
  const modal = document.getElementById('userProfileModal');
  if (modal) {
    modal.classList.add('hidden');
  }
}

async function clearChatMessages() {
  if (!currentFirebaseUser) {
    alert('Вы должны быть авторизованы');
    return;
  }
  
  const confirmed = confirm('Удалить все сообщения из чата? Это действие нельзя отменить.');
  if (!confirmed) return;
  
  try {
    await database.ref('chat/messages').remove();
    
    const messagesContainer = document.getElementById('chatMessages');
    if (messagesContainer) {
      messagesContainer.innerHTML = `
        <div class="chat-empty">
          <i class="bx bxs-message-rounded-dots"></i>
          <p>No messages yet<br>Be the first to say hi!</p>
        </div>
      `;
    }
    
    toast('Чат очищен');
  } catch (error) {
    console.error('Error clearing chat:', error);
    alert('Ошибка при очистке чата: ' + error.message);
  }
}

// ===== ORIGINAL CODE BELOW (MODIFIED FOR FIREBASE) =====

const STORE_KEY = "movieQuiz_v3";

let DB = {}; // Question database
let quiz = {
  qIndex: 0,
  timer: null,
  timeLeft: 15,
  locked: false,
  hintUsed: false,
  streak: 0,
  lives: 3
};

let quizMode = "easy";
let currentQ = null;
let currentCategory = "actors_photo";

// UI references
const authScreen = document.getElementById("authScreen");
const homeScreen = document.getElementById("homeScreen");
const levelScreen = document.getElementById("levelScreen");
const quizScreen = document.getElementById("quizScreen");
const leaderboardScreen = document.getElementById("leaderboardScreen");
const chatScreen = document.getElementById("chatScreen");
const profilePanel = document.getElementById("profileSidePanel");
const profileOverlay = document.getElementById("profileOverlay");

const LEVELS = [
  { 
    id: "actors_photo", 
    pill: "level 1", 
    name: "Actors by photo", 
    icon: "🎭", 
    grad: "linear-gradient(90deg,#ff5a7a,#ff9a5a)", 
    desc: "Guess actors by photo." 
  },
  { 
    id: "actors_films", 
    pill: "level 2", 
    name: "Actors by films", 
    icon: "🍿", 
    grad: "linear-gradient(90deg,#2f7dff,#37c6ff)", 
    desc: "Guess the actor from film titles." 
  },
  { 
    id: "directors", 
    pill: "level 3", 
    name: "Directors", 
    icon: "🎬", 
    grad: "linear-gradient(90deg,#8b5cff,#ff88d8)", 
    desc: "Guess the director by name/photo." 
  },
  { 
    id: "directors_films", 
    pill: "level 4", 
    name: "Directors by films", 
    icon: "📽️", 
    grad: "linear-gradient(90deg,#23c58b,#8be8c9)", 
    desc: "Guess the director from filmography." 
  },
  { 
    id: "random", 
    pill: "level 5", 
    name: "Random", 
    icon: "🎲", 
    grad: "linear-gradient(90deg,#ffb703,#fb8500)", 
    desc: "Mixed questions from all categories." 
  }
];

const ACHIEVEMENTS = [
  { id: "first_win", name: "First Victory", desc: "Complete your first quiz", icon: "🏆", check: u => u.gamesPlayed >= 1 },
  { id: "streak_5", name: "Hot Streak", desc: "Get 5 correct in a row", icon: "🔥", check: u => u.bestStreak >= 5 },
  { id: "streak_10", name: "Unstoppable", desc: "Get 10 correct in a row", icon: "⚡", check: u => u.bestStreak >= 10 },
  { id: "games_10", name: "Dedicated", desc: "Play 10 games", icon: "🎮", check: u => u.gamesPlayed >= 10 },
  { id: "games_50", name: "Champion", desc: "Play 50 games", icon: "👑", check: u => u.gamesPlayed >= 50 },
  { id: "score_100", name: "Century", desc: "Score 100+ points total", icon: "💯", check: u => u.totalScore >= 100 },
  { id: "perfect", name: "Perfect Game", desc: "Complete without mistakes", icon: "💎", check: u => u.perfectGames >= 1 }
];

async function loadDB() {
  try {
    const res = await fetch("data.json");
    DB = await res.json();
  } catch (err) {
    console.error("Failed to load data.json:", err);
    DB = {};
  }
}

function showOnly(section) {
  console.log('showOnly called for:', section?.id);
  [authScreen, homeScreen, levelScreen, quizScreen, leaderboardScreen, chatScreen].forEach(s => {
    if (s) s.classList.add("hidden");
  });
  if (section) {
    section.classList.remove("hidden");
    console.log('Section', section.id, 'is now visible');
    updateNavigation(section.id);
    
    // Скрыть/показать навигацию в зависимости от экрана
    const navGlass = document.querySelector('.nav-glass');
    if (navGlass) {
      if (section.id === 'authScreen') {
        navGlass.classList.add('nav-hidden');
      } else {
        navGlass.classList.remove('nav-hidden');
      }
    }
  }
}

function updateNavigation(screenId) {
  const navItems = document.querySelectorAll('.nav-item');
  
  let targetIndex = -1;
  
  // Определяем индекс кнопки для активации
  switch(screenId) {
    case 'homeScreen':
    case 'levelScreen':
    case 'quizScreen':
      targetIndex = 0; // home
      break;
    case 'leaderboardScreen':
      targetIndex = 1; // achievements
      break;
    case 'chatScreen':
      targetIndex = 2; // chat
      break;
    case 'profileSidePanel':
      targetIndex = 3; // profile
      break;
  }
  
  // Используем экспортированную функцию setActive из fluid nav
  if (targetIndex >= 0 && navSetActive) {
    navSetActive(targetIndex, false);
  }
}

function toast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.remove("hidden");
  setTimeout(() => t.classList.add("hidden"), 2000);
}

// ===== QUIZ LOGIC =====
function startQuiz() {
  const pool = DB[currentCategory] || [];
  if (!pool.length) {
    toast("No questions in this category");
    return;
  }

  quiz = {
    pool: shuffleArray([...pool]),
    qIndex: 0,
    timer: null,
    timeLeft: 15,
    locked: false,
    hintUsed: false,
    streak: 0,
    lives: 3
  };

  showOnly(quizScreen);
  nextQuestion();
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function nextQuestion() {
  if (quiz.qIndex >= quiz.pool.length) {
    endQuiz();
    return;
  }

  currentQ = quiz.pool[quiz.qIndex];
  quiz.qIndex++;
  quiz.timeLeft = 15;
  quiz.locked = false;
  quiz.hintUsed = false;

  renderQuestion();
  renderHintUI();
  placeHintRow();
  startTimer();
}

function renderQuestion() {
  const qText = document.getElementById("questionText");
  const qImg = document.getElementById("questionImage");
  const qImgCont = document.getElementById("questionImageContainer");
  const answers = document.getElementById("answers");
  const livesLabel = document.getElementById("livesLabel");

  if (qText) qText.textContent = currentQ.q || "Question";
  if (livesLabel) livesLabel.textContent = quiz.lives;

  // Image
  if (currentQ.image && qImg && qImgCont) {
    qImg.src = currentQ.image;
    qImgCont.classList.remove("hidden");
  } else if (qImgCont) {
    qImgCont.classList.add("hidden");
  }

  // Answers
  if (answers) {
    answers.innerHTML = "";
    if (currentQ.options && currentQ.options.length) {
      currentQ.options.forEach((opt, i) => {
        const btn = document.createElement("button");
        btn.className = "ans";
        btn.textContent = opt;
        btn.onclick = () => checkAnswer(i);
        answers.appendChild(btn);
      });
    }
  }
}

function startTimer() {
  clearInterval(quiz.timer);
  const circle = document.getElementById("timerCircle");

  quiz.timer = setInterval(() => {
    quiz.timeLeft--;
    if (circle) circle.textContent = quiz.timeLeft;

    if (quiz.timeLeft <= 0) {
      clearInterval(quiz.timer);
      wrongAnswer();
    }
  }, 1000);
}

function checkAnswer(index) {
  if (quiz.locked) return;
  quiz.locked = true;
  clearInterval(quiz.timer);

  const answers = document.getElementById("answers");
  const btns = answers ? Array.from(answers.querySelectorAll("button.ans")) : [];

  if (index === currentQ.correct) {
    if (btns[index]) btns[index].classList.add("correct");
    quiz.streak++;
    updateUserStats(10);
    toast("Correct! +10");

    setTimeout(() => nextQuestion(), 1200);
  } else {
    if (btns[index]) btns[index].classList.add("wrong");
    if (btns[currentQ.correct]) btns[currentQ.correct].classList.add("correct");
    wrongAnswer();
  }
}

function wrongAnswer() {
  quiz.lives--;
  quiz.streak = 0;
  
  const livesLabel = document.getElementById("livesLabel");
  if (livesLabel) livesLabel.textContent = quiz.lives;

  if (quiz.lives <= 0) {
    toast("Game Over!");
    setTimeout(() => endQuiz(), 1500);
  } else {
    toast("Wrong!");
    setTimeout(() => nextQuestion(), 1500);
  }
}

async function endQuiz() {
  clearInterval(quiz.timer);
  
  // Update Firebase user stats
  if (currentFirebaseUser && currentUserData) {
    const updates = {
      gamesPlayed: (currentUserData.gamesPlayed || 0) + 1,
      totalScore: (currentUserData.totalScore || 0) + (quiz.streak * 10),
      bestStreak: Math.max(currentUserData.bestStreak || 0, quiz.streak)
    };
    
    await database.ref('users/' + currentFirebaseUser.uid).update(updates);
    
    // Reload user data
    const snapshot = await database.ref('users/' + currentFirebaseUser.uid).once('value');
    currentUserData = snapshot.val();
  }
  
  toast(`Quiz Complete! Score: ${quiz.streak * 10}`);
  setTimeout(() => {
    showOnly(homeScreen);
    renderHome();
  }, 2000);
}

function updateUserStats(points) {
  // Stats will be saved at end of quiz
}

// ===== ACHIEVEMENTS =====
function buildAchievements() {
  const achList = document.getElementById("achList");
  const achUnlocked = document.getElementById("achUnlocked");
  const achTotal = document.getElementById("achTotal");
  
  if (!achList || !currentUserData) return;
  
  achList.innerHTML = "";
  let unlocked = 0;
  
  ACHIEVEMENTS.forEach(ach => {
    const earned = ach.check(currentUserData);
    if (earned) unlocked++;
    
    const div = document.createElement("div");
    div.className = `ach-item ${earned ? 'unlocked' : 'locked'}`;
    div.innerHTML = `
      <div class="ach-ico">
        <i class="bx ${earned ? 'bxs-star' : 'bx-lock-alt'}"></i>
      </div>
      <div class="ach-main">
        <div class="ach-name">${ach.name}</div>
        <div class="ach-desc">${ach.desc}</div>
      </div>
    `;
    achList.appendChild(div);
  });
  
  if (achUnlocked) achUnlocked.textContent = unlocked;
  if (achTotal) achTotal.textContent = ACHIEVEMENTS.length;
}

// ===== COUNTRY FLAGS =====
const countryNames = {
  'US': 'United States', 'GB': 'United Kingdom', 'DE': 'Germany', 'FR': 'France',
  'IT': 'Italy', 'ES': 'Spain', 'JP': 'Japan', 'KR': 'South Korea', 'CN': 'China',
  'BR': 'Brazil', 'IN': 'India', 'AU': 'Australia', 'CA': 'Canada', 'UA': 'Ukraine',
  'PL': 'Poland', 'TR': 'Turkey', 'KZ': 'Kazakhstan', 'BY': 'Belarus', 'UZ': 'Uzbekistan', 'KG': 'Kyrgyzstan'
};

function getCountryFlag(countryCode) {
  if (!countryCode) return '';
  // Use flagcdn.com for real flag images
  return `<img src="https://flagcdn.com/w40/${countryCode.toLowerCase()}.png" alt="${countryCode}" class="country-flag-img">`;
}

function getCountryName(countryCode) {
  return countryNames[countryCode] || countryCode;
}

function formatBirthday(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ===== PROFILE =====
function openProfile() {
  if (!currentUserData) return;
  
  // Get elements
  const fullName = document.getElementById("displayFullName");
  const nickname = document.getElementById("displayNickname");
  const countryFlag = document.getElementById("displayCountryFlag");
  const countryName = document.getElementById("displayCountryName");
  const birthday = document.getElementById("displayBirthday");
  const streak = document.getElementById("displayBestStreak");
  const totalScore = document.getElementById("displayTotalScore");
  const gamesPlayed = document.getElementById("displayGamesPlayed");
  const nicknameInput = document.getElementById("nicknameInput");
  const avatar = document.getElementById("profileAvatar");
  const achievementsCount = document.getElementById("displayAchievementsCount");
  const achievementsList = document.getElementById("profileAchievementsList");
  
  // Set values
  const firstName = currentUserData.firstName || '';
  const lastName = currentUserData.lastName || '';
  if (fullName) fullName.textContent = `${firstName} ${lastName}`.trim() || currentUserData.nickname || 'Guest';
  if (nickname) nickname.textContent = currentUserData.nickname || currentUserData.username || 'guest';
  if (countryFlag) countryFlag.innerHTML = getCountryFlag(currentUserData.country);
  if (countryName) countryName.textContent = getCountryName(currentUserData.country);
  if (birthday) birthday.textContent = formatBirthday(currentUserData.birthdate);
  if (streak) streak.textContent = currentUserData.bestStreak || 0;
  if (totalScore) totalScore.textContent = currentUserData.totalScore || 0;
  if (gamesPlayed) gamesPlayed.textContent = currentUserData.gamesPlayed || 0;
  if (nicknameInput) nicknameInput.value = currentUserData.nickname || currentUserData.username || '';
  if (avatar && currentUserData.avatarUrl) avatar.src = currentUserData.avatarUrl;
  
  // Build achievements list
  if (achievementsList && typeof ACHIEVEMENTS !== 'undefined') {
    achievementsList.innerHTML = '';
    let unlocked = 0;
    ACHIEVEMENTS.forEach(ach => {
      const isUnlocked = ach.check(currentUserData);
      if (isUnlocked) unlocked++;
      const badge = document.createElement('div');
      badge.className = `achievement-badge ${isUnlocked ? 'unlocked' : ''}`;
      badge.title = ach.name;
      badge.textContent = ach.icon;
      achievementsList.appendChild(badge);
    });
    if (achievementsCount) achievementsCount.textContent = `${unlocked}/${ACHIEVEMENTS.length}`;
  }
  
  if (profileOverlay) profileOverlay.classList.remove("hidden");
  setTimeout(() => {
    if (profilePanel) profilePanel.classList.add("active");
  }, 10);
}

function closeProfile() {
  if (profilePanel) profilePanel.classList.remove("active");
  setTimeout(() => {
    if (profileOverlay) profileOverlay.classList.add("hidden");
  }, 400);
  
  // Update navigation back to home
  updateNavigation('homeScreen');
}

async function saveProfile() {
  if (!currentFirebaseUser || !currentUserData) {
    toast("Please login first");
    return;
  }
  
  const firstName = document.getElementById("editFirstName")?.value.trim();
  const lastName = document.getElementById("editLastName")?.value.trim();
  const nickname = document.getElementById("editNickname")?.value.trim();
  const country = document.getElementById("editCountry")?.value;
  
  if (!nickname) {
    toast("Please enter a nickname");
    return;
  }
  
  try {
    await database.ref('users/' + currentFirebaseUser.uid).update({
      firstName: firstName || '',
      lastName: lastName || '',
      nickname: nickname,
      country: country || currentUserData.country
    });
    
    const snapshot = await database.ref('users/' + currentFirebaseUser.uid).once('value');
    currentUserData = snapshot.val();
    
    // Clear user cache so chat shows updated data
    clearUserCache(currentFirebaseUser.uid);
    
    toast("Profile Saved!");
    closeEditProfileModal();
    openProfile(); // Refresh profile view
  } catch (error) {
    toast("Error saving profile");
    console.error(error);
  }
}

function openEditProfileModal() {
  const modal = document.getElementById("editProfileModal");
  if (!modal || !currentUserData) return;
  
  // Fill form with current data
  const firstName = document.getElementById("editFirstName");
  const lastName = document.getElementById("editLastName");
  const nickname = document.getElementById("editNickname");
  const country = document.getElementById("editCountry");
  
  if (firstName) firstName.value = currentUserData.firstName || '';
  if (lastName) lastName.value = currentUserData.lastName || '';
  if (nickname) nickname.value = currentUserData.nickname || currentUserData.username || '';
  if (country) country.value = currentUserData.country || '';
  
  modal.classList.remove("hidden");
}

function closeEditProfileModal() {
  const modal = document.getElementById("editProfileModal");
  if (modal) modal.classList.add("hidden");
}

async function onAvatarPicked(file) {
  if (!file || !currentFirebaseUser) return;
  
  const reader = new FileReader();
  reader.onload = async (e) => {
    const result = e.target.result;
    
    const imgAvatar = document.getElementById("profileAvatar");
    if (imgAvatar) imgAvatar.src = result;
    
    await database.ref('users/' + currentFirebaseUser.uid).update({
      avatarUrl: result
    });
    
    const snapshot = await database.ref('users/' + currentFirebaseUser.uid).once('value');
    currentUserData = snapshot.val();
    
    // Clear user cache so chat shows updated avatar
    clearUserCache(currentFirebaseUser.uid);
  };
  reader.readAsDataURL(file);
}

// ===== RENDER & NAVIGATION =====
function renderHome() {
  console.log('renderHome called. currentUserData:', currentUserData);
  if (!currentUserData) {
    console.log('No user data, skipping render');
    return;
  }
  
  const cards = document.getElementById("levelCards");
  if (!cards) {
    console.log('levelCards element not found!');
    return;
  }
  
  console.log('Rendering', LEVELS.length, 'level cards');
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
      document.getElementById("levelIllus").textContent = lv.icon;
      document.getElementById("levelPill").textContent = lv.pill;
      document.getElementById("levelTitle").textContent = lv.name;
      document.getElementById("levelDesc").textContent = lv.desc;
      
      showOnly(levelScreen);
    };
    
    cards.appendChild(el);
  });
  
  console.log('Cards rendered successfully');
}

// ===== EVENT WIRING =====
function wireEvents() {
  // Auth Forms
  document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    
    try {
      await loginWithFirebase(email, password);
    } catch (err) {
      alert(err.message);
    }
  });
  
  document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const firstName = document.getElementById("regFirstName").value;
    const lastName = document.getElementById("regLastName").value;
    const username = document.getElementById("regUsername").value;
    const email = document.getElementById("regEmail").value;
    const birth = document.getElementById("regBirth").value;
    const country = document.getElementById("regCountry").value;
    const password = document.getElementById("regPassword").value;
    
    try {
      await registerWithFirebase(email, password, username, birth, country, firstName, lastName);
    } catch (err) {
      alert(err.message);
    }
  });
  
  // Auth Tabs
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
  
  // Navigation
  document.getElementById("startGame")?.addEventListener("click", () => {
    if (selectedLevel) {
      currentCategory = selectedLevel.id;
      startQuiz();
    }
  });
  
  document.getElementById("backToHome")?.addEventListener("click", () => {
    showOnly(homeScreen);
    renderHome();
  });
  
  document.getElementById("backFromLeaderboard")?.addEventListener("click", () => {
    showOnly(homeScreen);
  });
  
  document.getElementById("backFromChat")?.addEventListener("click", () => {
    showOnly(homeScreen);
  });
  
  document.getElementById("clearChat")?.addEventListener("click", clearChatMessages);
  
  // User Profile Modal
  document.getElementById("closeUserProfile")?.addEventListener("click", closeUserProfileModal);
  document.getElementById("userProfileModal")?.addEventListener("click", (e) => {
    if (e.target.id === 'userProfileModal') closeUserProfileModal();
  });
  
  document.getElementById("quitQuiz")?.addEventListener("click", () => {
    if (confirm("Quit this game?")) {
      showOnly(homeScreen);
      renderHome();
    }
  });
  
  // Mode Buttons
  document.getElementById("modeEasy")?.addEventListener("click", () => setMode('easy'));
  document.getElementById("modeHard")?.addEventListener("click", () => setMode('hard'));
  
  // Profile
  document.getElementById("closeProfile")?.addEventListener("click", closeProfile);
  if (profileOverlay) profileOverlay.addEventListener("click", closeProfile);
  
  // Edit Profile Modal
  document.getElementById("openEditProfile")?.addEventListener("click", openEditProfileModal);
  document.getElementById("closeEditProfile")?.addEventListener("click", closeEditProfileModal);
  document.getElementById("cancelEditProfile")?.addEventListener("click", closeEditProfileModal);
  document.getElementById("saveEditProfile")?.addEventListener("click", saveProfile);
  document.getElementById("editProfileModal")?.addEventListener("click", (e) => {
    if (e.target.id === 'editProfileModal') closeEditProfileModal();
  });
  
  const avatarInp = document.getElementById("avatarInput");
  if (avatarInp) {
    avatarInp.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        onAvatarPicked(e.target.files[0]);
      }
    });
  }
  
  // Chat
  document.getElementById("sendMessage")?.addEventListener("click", () => {
    const input = document.getElementById("chatInput");
    if (input && input.value.trim()) {
      sendChatMessage(input.value);
      input.value = '';
    }
  });
  
  document.getElementById("chatInput")?.addEventListener("keypress", (e) => {
    if (e.key === 'Enter') {
      const input = document.getElementById("chatInput");
      if (input && input.value.trim()) {
        sendChatMessage(input.value);
        input.value = '';
      }
    }
  });
}

function setMode(mode) {
  quizMode = mode;
  document.getElementById("modeEasy")?.classList.toggle("active", mode === 'easy');
  document.getElementById("modeHard")?.classList.toggle("active", mode === 'hard');
}

// ===== NAVIGATION HANDLERS =====
function runNavAction(to) {
  // Check if user is authenticated for protected actions
  if (!currentFirebaseUser && to !== "logout") {
    toast("Please login or register first");
    return;
  }
  
  switch (to) {
    case "home":
      showOnly(homeScreen);
      renderHome();
      break;
    case "achievements":
      buildAchievements();
      showOnly(leaderboardScreen);
      break;
    case "chat":
      showChatScreen();
      break;
    case "profile":
      openProfile();
      break;
    case "logout":
      if (confirm("Log out?")) {
        logoutFromFirebase();
      }
      break;
  }
}

// ===== HINT & FACT LOGIC =====
function renderHintUI() {
  const btn = document.getElementById("hintBtn");
  const text = document.getElementById("hintText");
  if (!btn || !text) return;
  
  btn.disabled = quiz.hintUsed || quiz.locked;
  text.textContent = "";
  text.classList.add("hidden");
}

function placeHintRow() {
  const row = document.getElementById("hintRow");
  const imgCont = document.getElementById("questionImageContainer");
  const qText = document.getElementById("questionText");
  if (!row || !imgCont || !qText) return;
  
  const hasImage = !imgCont.classList.contains("hidden");
  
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
  
  if (quizMode === "easy") {
    const answersDiv = document.getElementById("answers");
    if (!answersDiv) return;
    
    const btns = Array.from(answersDiv.querySelectorAll("button.ans"));
    const wrongBtns = btns.filter((b, i) => i !== currentQ.correct && !b.classList.contains("hinted"));
    
    if (!wrongBtns.length) return;
    
    const pick = wrongBtns[Math.floor(Math.random() * wrongBtns.length)];
    pick.classList.add("hinted");
    pick.disabled = true;
    
    toast("One wrong answer removed");
    return;
  }
  
  const correct = (currentQ.options[currentQ.correct] || "").trim();
  const first = correct ? correct[0].toUpperCase() : "?";
  
  if (hintTextEl) {
    hintTextEl.textContent = `First letter: ${first}`;
    hintTextEl.classList.remove("hidden");
  }
}

function getFactForCurrentQuestion() {
  if (currentQ && currentQ.fact) {
    return {
      title: "Did you know?",
      body: String(currentQ.fact)
    };
  }
  
  return {
    title: "Did you know?",
    body: "In development"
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

document.getElementById("factModal")?.addEventListener("click", (e) => {
  if (e.target && e.target.id === "factModal") closeFactModal();
});

// ===== FLUID NAV =====
let navSetActive = null; // Export setActive function

(function initFluidNav(){
  const nav = document.getElementById("navGlass") || document.querySelector(".nav-glass");
  const indicator = document.getElementById("navIndicator");
  const items = nav ? Array.from(nav.querySelectorAll(".nav-item")) : [];
  if (!nav || !indicator || items.length === 0) return;

  let isDown = false;
  let targetX = 0;
  let currentX = 0;
  let vel = 0;
  let activeIndex = 0;

  function itemCenterX(el){
    const navRect = nav.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return (r.left + r.width/2) - navRect.left;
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
  
  // Export setActive for external use
  navSetActive = setActive;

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

  function tick(){
    // Telegram-style: smooth ease without bouncing
    const ease = 0.12;  // smooth interpolation speed
    
    const dx = targetX - currentX;
    currentX += dx * ease;

    // Keep shape as perfect circle
    indicator.style.borderRadius = '50%';
    indicator.style.transform = `translate3d(${currentX}px, -50%, 0)`;

    requestAnimationFrame(tick);
  }

  activeIndex = Math.max(0, items.findIndex(x => x.classList.contains("active")));
  if (activeIndex < 0) activeIndex = 0;
  targetX = itemCenterX(items[activeIndex]) - indicator.offsetWidth/2;
  currentX = targetX;
  indicator.style.transform = `translate3d(${currentX}px, -50%, 0)`;

  requestAnimationFrame(tick);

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

    const navRect = nav.getBoundingClientRect();
    const localX = e.clientX - navRect.left;
    const follow = localX - indicator.offsetWidth/2;
    targetX = targetX*0.7 + follow*0.3;
  });

  function endDrag(e){
    if (!isDown) return;
    isDown = false;
    nav.classList.remove("dragging");

    setActive(activeIndex, true);
  }

  nav.addEventListener("pointerup", endDrag);
  nav.addEventListener("pointercancel", endDrag);

  items.forEach((btn, idx) => {
    btn.addEventListener("click", () => setActive(idx, true));
  });
})();

// ===== CARD RIPPLE =====
document.addEventListener("click", (e) => {
  const card = e.target.closest(".level-card");
  if (!card) return;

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

// ===== INITIALIZATION =====
let selectedLevel = null;

document.addEventListener('DOMContentLoaded', async () => {
  await loadDB();
  wireEvents();
});
