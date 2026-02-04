// ===== MAIN APPLICATION ENTRY POINT =====

// Import all modules
import {
  // Config
  auth, database,

  // Stores
  currentFirebaseUser, currentUserData, chatMessagesRef, onlineUsersRef, userPresenceRef,
  notificationsEnabled, messaging, mpState, MP_QUESTIONS_COUNT, MP_TIME_PER_QUESTION,

  // Services
  showLoader, hideLoader,

  // Auth
  registerWithFirebase, loginWithFirebase, logoutUser, setupAuthListeners,

  // Presence
  setupUserPresence,

  // Chat
  setupChatListeners, startChatMessageListener, sendChatMessage, displayChatMessage,
  markMessagesAsRead, loadChatHistory, showChatBadge,

  // Multiplayer
  createRoom, joinRoom, leaveMp, start1v1, setMultiplayerGlobals,

  // Quiz
  startQuiz, setQuizGlobals, setQuizUIElements,

  // Profile
  showProfile, updateProfile, setProfileUIElements, loadFriendsTabs, setupFriendsListeners,
  acceptFriendRequestFromProfile, declineFriendRequestFromProfile,

  // Utils
  shuffleArray, toast, showOnly, formatTimeAgo
} from './index.js';

// ===== DOM ELEMENTS =====
const authScreen = document.getElementById('authScreen');
const homeScreen = document.getElementById('homeScreen');
const levelScreen = document.getElementById('levelScreen');
const quizScreen = document.getElementById('quizScreen');
const resultScreen = document.getElementById('resultScreen');
const leaderboardScreen = document.getElementById('leaderboardScreen');
const chatScreen = document.getElementById('chatScreen');
const profileScreen = document.getElementById('profileScreen');

// ===== GLOBAL VARIABLES =====
let DB = {}; // Question database
let currentCategory = null;
let quiz = {
  timer: null,
  questions: [],
  currentQuestion: 0,
  score: 0,
  correctAnswers: 0,
  totalQuestions: 0,
  timeLeft: 15,
  answered: false
};

// ===== EVENT HANDLERS =====
function wireEvents() {
  // Auth events
  document.getElementById('registerBtn')?.addEventListener('click', registerWithFirebase);
  document.getElementById('loginBtn')?.addEventListener('click', loginWithFirebase);
  document.getElementById('logoutBtn')?.addEventListener('click', logoutUser);

  // Navigation events
  document.getElementById('homeBtn')?.addEventListener('click', () => showOnly(homeScreen));
  document.getElementById('levelsBtn')?.addEventListener('click', () => showOnly(levelScreen));
  document.getElementById('leaderboardBtn')?.addEventListener('click', () => showOnly(leaderboardScreen));
  document.getElementById('chatBtn')?.addEventListener('click', () => showOnly(chatScreen));
  document.getElementById('profileBtn')?.addEventListener('click', showProfile);

  // Quiz events
  document.getElementById('startQuizBtn')?.addEventListener('click', startQuiz);
  document.getElementById('playAgainBtn')?.addEventListener('click', () => showOnly(levelScreen));

  // Multiplayer events
  document.getElementById('multiplayerBtn')?.addEventListener('click', start1v1);
  document.getElementById('leaveMpBtn')?.addEventListener('click', leaveMp);

  // Chat events
  document.getElementById('sendMessageBtn')?.addEventListener('click', sendChatMessage);
  document.getElementById('chatInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendChatMessage();
  });

  // Profile events
  document.getElementById('updateProfileBtn')?.addEventListener('click', updateProfileData);

  // Level selection
  document.querySelectorAll('.level-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      selectedLevel = e.target.dataset.level;
      currentCategory = selectedLevel;
      showOnly(quizScreen);
    });
  });

  // Ripple effect for buttons
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('btn') || e.target.classList.contains('ans')) {
      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      const rect = e.target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = e.clientX - rect.left - size / 2 + 'px';
      ripple.style.top = e.clientY - rect.top - size / 2 + 'px';
      e.target.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove());
    }
  });
}

// ===== DATA LOADING =====
async function loadDB() {
  try {
    console.log('Loading database...');
    const response = await fetch('./data.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    DB = await response.json();
    console.log('Database loaded successfully, categories:', Object.keys(DB));
  } catch (error) {
    console.error('Error loading database:', error);
    toast('Error loading questions database');
  }
}

// ===== PROFILE FUNCTIONS =====
async function updateProfileData() {
  const nickname = document.getElementById('nicknameInput')?.value?.trim();
  if (!nickname) {
    toast('Please enter a nickname');
    return;
  }

  await updateProfile({ nickname });
}

// ===== INITIALIZATION =====
let selectedLevel = null;

document.addEventListener('DOMContentLoaded', async () => {
  // Show loader immediately
  showLoader();

  // Animate loader text
  const loaderText = document.getElementById('loaderText');
  const messages = [
    'Movie Quiz загружается...',
    'Готовим киноцитаты...',
    'Загружаем вопросы...',
    'Проверяем ваши знания...',
    'Почти готово!'
  ];
  let messageIndex = 0;

  const textInterval = setInterval(() => {
    messageIndex = (messageIndex + 1) % messages.length;
    if (loaderText) {
      loaderText.textContent = messages[messageIndex];
    }
  }, 1500);

  // Load database
  await loadDB();

  // Setup event handlers
  wireEvents();

  // Initialize modules
  setMultiplayerGlobals(DB, homeScreen);
  setQuizGlobals(DB, currentCategory);
  setQuizUIElements(quizScreen, resultScreen);
  setProfileUIElements(profileScreen);

  // Setup auth listeners
  setupAuthListeners();

  // Setup presence
  setupUserPresence();

  // Setup chat
  setupChatListeners();
  startChatMessageListener();

  // Stop loader animation
  clearInterval(textInterval);
  hideLoader();

  // Fallback: hide loader after 10 seconds if Firebase doesn't respond
  setTimeout(() => {
    if (document.getElementById('loaderScreen').style.display !== 'none') {
      console.warn('Firebase not responding, hiding loader');
      clearInterval(textInterval);
      hideLoader();
      showOnly(authScreen);
    }
  }, 10000);
});

  await roomRef.set({
    host: {
      id: currentFirebaseUser.uid,
      name: currentUserData?.nickname || currentUserData?.username || 'Player 1',
      avatar: currentUserData?.avatarUrl || null,
      score: 0,
      answered: false
    },
    guest: null,
    status: 'waiting',
    questions: questions,
    currentQuestion: 0,
    createdAt: Date.now()
  });

  mpState.questions = questions;

  // Listen for guest joining
  setupRoomListeners();
}

// Join existing room
async function joinRoom(roomId) {
  mpState.roomId = roomId;
  mpState.isHost = false;
  mpState.roomRef = database.ref('multiplayer/rooms/' + roomId);

  // Get room data
  const snapshot = await mpState.roomRef.once('value');
  const room = snapshot.val();

  if (!room || room.status !== 'waiting') {
    toast('Room no longer available');
    start1v1(); // Try again
    return;
  }

  // Join as guest
  await mpState.roomRef.child('guest').set({
    id: currentFirebaseUser.uid,
    name: currentUserData?.nickname || currentUserData?.username || 'Player 2',
    avatar: currentUserData?.avatarUrl || null,
    score: 0,
    answered: false
  });

  await mpState.roomRef.child('status').set('matched');

  mpState.questions = room.questions;
  mpState.opponent = room.host;

  setupRoomListeners();
}

// Prepare questions for multiplayer
function prepareMultiplayerQuestions() {
  const allQuestions = [];
  
  // Collect questions from all categories
  Object.keys(DB).forEach(category => {
    if (DB[category] && Array.isArray(DB[category])) {
      DB[category].forEach(q => {
        if (q.options && q.options.length >= 2) {
          allQuestions.push({
            ...q,
            category: category
          });
        }
      });
    }
  });

  // Shuffle and pick
  const shuffled = shuffleArray([...allQuestions]);
  return shuffled.slice(0, MP_QUESTIONS_COUNT);
}

// Setup Firebase listeners for room
function setupRoomListeners() {
  if (!mpState.roomRef) return;

  // Listen for room changes
  const roomListener = mpState.roomRef.on('value', (snapshot) => {
    const room = snapshot.val();
    if (!room) {
      handleRoomDeleted();
      return;
    }

    handleRoomUpdate(room);
  });

  mpState.listeners.push({ ref: mpState.roomRef, event: 'value', callback: roomListener });

  // Clean up on disconnect
  mpState.roomRef.onDisconnect().update({
    status: 'abandoned'
  });
}

// Handle room updates
async function handleRoomUpdate(room) {
  switch (room.status) {
    case 'waiting':
      updateLobbyUI('searching');
      break;

    case 'matched':
      // Set opponent data
      mpState.opponent = mpState.isHost ? room.guest : room.host;
      updateLobbyUI('matched');

      // Host starts countdown
      if (mpState.isHost) {
        setTimeout(() => startCountdown(), 500);
      }
      break;

    case 'countdown':
      updateLobbyUI('countdown', room.countdown);
      break;

    case 'playing':
      mpState.currentQ = room.currentQuestion;
      
      // Update opponent's answer status
      const opponentData = mpState.isHost ? room.guest : room.host;
      const wasOpponentAnswered = mpState.opponentAnswered;
      mpState.opponentAnswered = opponentData?.answered || false;
      updateOpponentStatus();
      
      // Save opponent's answer if they answered
      if (opponentData?.lastAnswer && opponentData.lastAnswer.questionIndex !== undefined) {
        const qIdx = opponentData.lastAnswer.questionIndex;
        if (!mpState.opponentAnswers[qIdx]) {
          mpState.opponentAnswers[qIdx] = {
            answerText: opponentData.lastAnswer.answerText,
            correct: opponentData.lastAnswer.correct
          };
        }
      }

      // Update scores
      mpState.myScore = mpState.isHost ? room.host.score : room.guest.score;
      mpState.opponentScore = mpState.isHost ? room.guest.score : room.host.score;
      updateScoreDisplay();

      // Show game if not already shown
      if (multiplayerGame?.classList.contains('hidden')) {
        showOnly(multiplayerGame);
        renderMpQuestion();
      }
      
      // Check if both answered - opponent just answered while we already answered
      if (!wasOpponentAnswered && mpState.opponentAnswered && mpState.answered) {
        console.log('Both players answered, moving to next question');
        checkBothAnswered();
      }
      break;

    case 'nextQuestion':
      // Save opponent's previous answer before moving to next question
      const opponentPrevData = mpState.isHost ? room.guest : room.host;
      if (opponentPrevData?.lastAnswer && opponentPrevData.lastAnswer.questionIndex !== undefined) {
        const prevIdx = opponentPrevData.lastAnswer.questionIndex;
        if (!mpState.opponentAnswers[prevIdx]) {
          mpState.opponentAnswers[prevIdx] = {
            answerText: opponentPrevData.lastAnswer.answerText,
            correct: opponentPrevData.lastAnswer.correct
          };
        }
      }
      
      mpState.currentQ = room.currentQuestion;
      mpState.answered = false;
      mpState.opponentAnswered = false;
      
      console.log('Next question:', mpState.currentQ, 'answered reset to:', mpState.answered);
      
      // Reset answer status in DB and switch back to playing
      const myRole = mpState.isHost ? 'host' : 'guest';
      await mpState.roomRef.child(myRole + '/answered').set(false);
      
      // Host switches status back to playing
      if (mpState.isHost) {
        await mpState.roomRef.update({ status: 'playing' });
      }
      
      renderMpQuestion();
      startMpTimer();
      break;

    case 'finished':
      // Capture final opponent answer before showing result
      const opponentFinalData = mpState.isHost ? room.guest : room.host;
      if (opponentFinalData?.lastAnswer && opponentFinalData.lastAnswer.questionIndex !== undefined) {
        const qIdx = opponentFinalData.lastAnswer.questionIndex;
        if (!mpState.opponentAnswers[qIdx]) {
          mpState.opponentAnswers[qIdx] = {
            answerText: opponentFinalData.lastAnswer.answerText,
            correct: opponentFinalData.lastAnswer.correct
          };
        }
      }
      showMpResult(room);
      break;

    case 'abandoned':
      toast('Opponent left the game');
      cleanupMultiplayer();
      showOnly(homeScreen);
      break;
  }
}

// Start countdown
async function startCountdown() {
  for (let i = 3; i >= 1; i--) {
    await mpState.roomRef.update({
      status: 'countdown',
      countdown: i
    });
    await new Promise(r => setTimeout(r, 1000));
  }

  // Start game
  await mpState.roomRef.update({
    status: 'playing',
    currentQuestion: 0
  });

  // Reset answered flags
  await mpState.roomRef.child('host/answered').set(false);
  await mpState.roomRef.child('guest/answered').set(false);
}

// Update lobby UI
function updateLobbyUI(state, data) {
  const statusDiv = document.getElementById('mpStatus');
  const playersDiv = document.getElementById('mpPlayers');
  const countdownDiv = document.getElementById('mpCountdown');

  switch (state) {
    case 'searching':
      statusDiv?.classList.remove('hidden');
      playersDiv?.classList.add('hidden');
      countdownDiv?.classList.add('hidden');
      break;

    case 'matched':
      statusDiv?.classList.add('hidden');
      playersDiv?.classList.remove('hidden');
      countdownDiv?.classList.add('hidden');

      // Update player info
      document.getElementById('mpYourName').textContent = 
        currentUserData?.nickname || currentUserData?.username || 'You';
      document.getElementById('mpOpponentName').textContent = 
        mpState.opponent?.name || 'Opponent';
      break;

    case 'countdown':
      playersDiv?.classList.remove('hidden');
      countdownDiv?.classList.remove('hidden');
      const numEl = countdownDiv?.querySelector('.mp-countdown-num');
      if (numEl) numEl.textContent = data;
      break;
  }
}

// Render multiplayer question
function renderMpQuestion() {
  const q = mpState.questions[mpState.currentQ];
  if (!q) return;

  // Reset answer state for new question
  mpState.answered = false;
  mpState.opponentAnswered = false;
  console.log('renderMpQuestion - answered reset to false, question:', mpState.currentQ);

  // Update progress
  document.getElementById('mpProgressText').textContent = 
    `${mpState.currentQ + 1}/${MP_QUESTIONS_COUNT}`;
  document.getElementById('mpProgressFill').style.width = 
    `${((mpState.currentQ + 1) / MP_QUESTIONS_COUNT) * 100}%`;

  // Update question
  document.getElementById('mpQuestionText').textContent = q.q || 'Question';

  // Image
  const imgContainer = document.getElementById('mpQuestionImageContainer');
  const img = document.getElementById('mpQuestionImage');
  if (q.image && imgContainer && img) {
    img.src = q.image;
    imgContainer.classList.remove('hidden');
  } else if (imgContainer) {
    imgContainer.classList.add('hidden');
  }

  // Answers
  const answersDiv = document.getElementById('mpAnswers');
  answersDiv.innerHTML = '';
  
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'ans';
    btn.textContent = opt;
    btn.onclick = () => selectMpAnswer(i);
    answersDiv.appendChild(btn);
  });

  // Update names
  document.getElementById('mpGameYourName').textContent = 
    currentUserData?.nickname || 'You';
  document.getElementById('mpGameOpponentName').textContent = 
    mpState.opponent?.name || 'Opponent';

  // Reset opponent status
  updateOpponentStatus();

  // Start timer
  startMpTimer();
}

// Select answer in multiplayer
async function selectMpAnswer(index) {
  console.log('selectMpAnswer called, index:', index, 'mpState.answered:', mpState.answered);
  if (mpState.answered) {
    console.log('Already answered, returning');
    return;
  }
  mpState.answered = true;

  const q = mpState.questions[mpState.currentQ];
  if (!q) {
    console.error('No question found at index:', mpState.currentQ);
    return;
  }
  const isCorrect = index === q.correct;

  // Highlight answer
  const btns = document.querySelectorAll('#mpAnswers .ans');
  btns.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.correct) btn.classList.add('correct');
    else if (i === index && !isCorrect) btn.classList.add('wrong');
  });

  // Update score
  if (isCorrect) {
    mpState.myScore++;
  }
  
  // Save answer for history
  const answerOptions = q.options || q.answers || [];
  mpState.myAnswers[mpState.currentQ] = {
    answerIndex: index,
    answerText: answerOptions[index] || 'Ответ ' + (index + 1),
    correct: isCorrect
  };

  // Update Firebase
  const myRole = mpState.isHost ? 'host' : 'guest';
  await mpState.roomRef.child(myRole).update({
    score: mpState.myScore,
    answered: true,
    lastAnswer: {
      questionIndex: mpState.currentQ,
      answerIndex: index,
      answerText: answerOptions[index] || 'Ответ ' + (index + 1),
      correct: isCorrect
    }
  });

  // Check if both answered
  checkBothAnswered();
}

// Check if both players answered
async function checkBothAnswered() {
  const snapshot = await mpState.roomRef.once('value');
  const room = snapshot.val();

  if (room.host.answered && room.guest.answered) {
    // Both answered - proceed
    clearInterval(mpState.timer);

    setTimeout(async () => {
      if (mpState.currentQ + 1 >= MP_QUESTIONS_COUNT) {
        // Game finished
        await mpState.roomRef.update({ status: 'finished' });
      } else {
        // Next question (only host triggers)
        if (mpState.isHost) {
          await mpState.roomRef.update({
            status: 'nextQuestion',
            currentQuestion: mpState.currentQ + 1
          });
        }
      }
    }, 1500);
  }
}

// Timer for multiplayer
function startMpTimer() {
  clearInterval(mpState.timer);
  mpState.timeLeft = MP_TIME_PER_QUESTION;

  const timerEl = document.getElementById('mpTimerCircle');
  if (timerEl) timerEl.textContent = mpState.timeLeft;

  mpState.timer = setInterval(async () => {
    mpState.timeLeft--;
    if (timerEl) timerEl.textContent = mpState.timeLeft;

    if (mpState.timeLeft <= 0) {
      clearInterval(mpState.timer);

      // Auto-submit if not answered
      if (!mpState.answered) {
        mpState.answered = true;
        const myRole = mpState.isHost ? 'host' : 'guest';
        await mpState.roomRef.child(myRole + '/answered').set(true);
        
        // Show correct answer
        const q = mpState.questions[mpState.currentQ];
        const btns = document.querySelectorAll('#mpAnswers .ans');
        btns.forEach((btn, i) => {
          btn.disabled = true;
          if (i === q.correct) btn.classList.add('correct');
        });
      }

      checkBothAnswered();
    }
  }, 1000);
}

// Update opponent status display
function updateOpponentStatus() {
  const statusEl = document.getElementById('mpOpponentStatus');
  if (!statusEl) return;

  if (mpState.opponentAnswered) {
    statusEl.classList.add('answered');
    statusEl.innerHTML = `<i class="bx bx-check"></i><span>Opponent answered!</span>`;
  } else {
    statusEl.classList.remove('answered');
    statusEl.innerHTML = `<i class="bx bx-loader-alt bx-spin"></i><span>Opponent is thinking...</span>`;
  }
}

// Update score display
function updateScoreDisplay() {
  document.getElementById('mpYourScore').textContent = mpState.myScore;
  document.getElementById('mpOpponentScore').textContent = mpState.opponentScore;
}

// Show multiplayer result
function showMpResult(room) {
  // Stop timer but DON'T cleanup yet - we need mpState data for saving history
  clearInterval(mpState.timer);
  
  // Remove listeners
  mpState.listeners.forEach(({ ref, event, callback }) => {
    ref.off(event, callback);
  });
  mpState.listeners = [];
  
  showOnly(multiplayerResult);

  const myScore = mpState.isHost ? room.host.score : room.guest.score;
  const opScore = mpState.isHost ? room.guest.score : room.host.score;

  // Determine winner
  let title, subtitle, icon, titleClass;
  if (myScore > opScore) {
    title = 'Victory!';
    subtitle = 'You won the match!';
    icon = '🏆';
    titleClass = 'victory';
  } else if (myScore < opScore) {
    title = 'Defeat';
    subtitle = 'Better luck next time!';
    icon = '😢';
    titleClass = 'defeat';
  } else {
    title = 'Draw!';
    subtitle = "It's a tie!";
    icon = '🤝';
    titleClass = 'draw';
  }

  document.getElementById('mpResultIcon').textContent = icon;
  document.getElementById('mpResultTitle').textContent = title;
  document.getElementById('mpResultTitle').className = 'mp-result-title ' + titleClass;
  document.getElementById('mpResultSubtitle').textContent = subtitle;
  document.getElementById('mpResultYourScore').textContent = myScore;
  document.getElementById('mpResultOpponentScore').textContent = opScore;
  document.getElementById('mpResultYourName').textContent = 
    currentUserData?.nickname || 'You';
  document.getElementById('mpResultOpponentName').textContent = 
    mpState.opponent?.name || 'Opponent';

  // Update stats in Firebase
  updateMpStats(myScore, opScore);
  
  // Save detailed match history (needs mpState data, so call before reset)
  saveDetailedMatchHistory(room, myScore, opScore).then(() => {
    // Now we can reset mpState after saving
    resetMpState();
  });
}

// Save detailed match history with all questions and answers
async function saveDetailedMatchHistory(room, myScore, opScore) {
  if (!currentFirebaseUser) return;
  
  console.log('Saving match history...');
  console.log('mpState.questions:', mpState.questions?.length);
  console.log('mpState.myAnswers:', mpState.myAnswers);
  console.log('mpState.opponentAnswers:', mpState.opponentAnswers);
  
  try {
    // Build questions array with both players' answers
    const questions = [];
    
    if (!mpState.questions || mpState.questions.length === 0) {
      console.warn('No questions to save!');
    }
    
    for (let i = 0; i < mpState.questions.length; i++) {
      const q = mpState.questions[i];
      const myAnswerData = mpState.myAnswers[i] || { answerText: 'Нет ответа', correct: false };
      const opponentAnswerData = mpState.opponentAnswers[i] || { answerText: 'Нет ответа', correct: false };
      const answerOptions = q.options || q.answers || [];
      
      questions.push({
        question: q.q || q.question || q.text || 'Вопрос ' + (i + 1),
        correctAnswer: answerOptions[q.correct] || 'Правильный ответ',
        myAnswer: myAnswerData.answerText || 'Нет ответа',
        myCorrect: myAnswerData.correct || false,
        opponentAnswer: opponentAnswerData.answerText || 'Нет ответа',
        opponentCorrect: opponentAnswerData.correct || false
      });
    }
    
    console.log('Questions to save:', questions.length);
    console.log('Opponent data:', mpState.opponent);
    console.log('Opponent avatar:', mpState.opponent?.avatar);
    
    // Determine result
    let result = 'draw';
    if (myScore > opScore) result = 'win';
    else if (myScore < opScore) result = 'loss';
    
    const matchData = {
      opponentName: mpState.opponent?.name || 'Игрок',
      opponentId: mpState.opponent?.id || null,
      opponentAvatar: mpState.opponent?.avatar || null,
      myAvatar: currentUserData?.avatarUrl || null,
      myScore: myScore,
      opponentScore: opScore,
      result: result,
      questions: questions,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    };
    
    console.log('Match data to save:', matchData);
    
    await saveMatchHistory(matchData);
    console.log('Detailed match history saved');
  } catch (error) {
    console.error('Error saving detailed match history:', error);
  }
}

// Update multiplayer stats
async function updateMpStats(myScore, opScore) {
  if (!currentFirebaseUser) return;

  try {
    const userRef = database.ref('users/' + currentFirebaseUser.uid);
    const snapshot = await userRef.once('value');
    const userData = snapshot.val() || {};

    const wins = (userData.mpWins || 0) + (myScore > opScore ? 1 : 0);
    const losses = (userData.mpLosses || 0) + (myScore < opScore ? 1 : 0);
    const draws = (userData.mpDraws || 0) + (myScore === opScore ? 1 : 0);

    await userRef.update({
      mpWins: wins,
      mpLosses: losses,
      mpDraws: draws,
      mpGamesPlayed: (userData.mpGamesPlayed || 0) + 1
    });
  } catch (error) {
    console.error('Error updating MP stats:', error);
  }
}

// Handle room deleted
function handleRoomDeleted() {
  toast('Match ended');
  cleanupMultiplayer();
  showOnly(homeScreen);
}

// Reset multiplayer state
function resetMpState() {
  mpState = {
    roomId: null,
    isHost: false,
    opponent: null,
    questions: [],
    currentQ: 0,
    myScore: 0,
    opponentScore: 0,
    timer: null,
    timeLeft: 15,
    answered: false,
    opponentAnswered: false,
    roomRef: null,
    listeners: [],
    myAnswers: [],
    opponentAnswers: []
  };
}

// Cleanup multiplayer
function cleanupMultiplayer(deleteRoom = true) {
  clearInterval(mpState.timer);

  // Remove listeners
  mpState.listeners.forEach(({ ref, event, callback }) => {
    ref.off(event, callback);
  });

  // Delete room if host
  if (deleteRoom && mpState.roomRef && mpState.isHost) {
    mpState.roomRef.remove();
  }

  resetMpState();
}

// Leave multiplayer
function leaveMp() {
  if (mpState.roomRef) {
    mpState.roomRef.update({ status: 'abandoned' });
  }
  cleanupMultiplayer();
  showOnly(homeScreen);
}

// ===== FRIENDS SYSTEM =====

let friendsListeners = [];
let currentInvite = null;
let inviteTimeout = null;
let gameInvitesListenerRef = null;
let friendRequestsListenerRef = null;
let friendsCountListenerRef = null;
let cachedFriends = {};
let cachedFriendRequests = {};

// Setup game invites listener - called on login
function setupGameInvitesListener() {
  if (!currentFirebaseUser) return;
  
  // Remove old listener
  if (gameInvitesListenerRef) {
    gameInvitesListenerRef.off();
  }
  
  const userId = currentFirebaseUser.uid;
  gameInvitesListenerRef = database.ref('gameInvites/' + userId);
  
  gameInvitesListenerRef.on('child_added', (snapshot) => {
    const invite = snapshot.val();
    console.log('Game invite received:', invite);
    if (invite && invite.status === 'pending') {
      showGameInvite(invite, snapshot.key);
    }
  });
}

// Setup friend requests badge listener - called on login
function setupFriendRequestsBadgeListener() {
  if (!currentFirebaseUser) return;
  
  const userId = currentFirebaseUser.uid;
  
  // Listen for friend requests (for badge)
  if (friendRequestsListenerRef) friendRequestsListenerRef.off();
  friendRequestsListenerRef = database.ref('friendRequests/' + userId);
  friendRequestsListenerRef.on('value', (snapshot) => {
    cachedFriendRequests = snapshot.val() || {};
    const count = Object.keys(cachedFriendRequests).length;
    updateFriendRequestBadge(count);
    updateProfileFriendRequests();
  });
  
  // Listen for friends count
  if (friendsCountListenerRef) friendsCountListenerRef.off();
  friendsCountListenerRef = database.ref('friends/' + userId);
  friendsCountListenerRef.on('value', (snapshot) => {
    cachedFriends = snapshot.val() || {};
    const count = Object.keys(cachedFriends).length;
    updateFriendsCount(count);
  });
}

// Update friend request badge on profile icon
function updateFriendRequestBadge(count) {
  const badge = document.getElementById('friendRequestBadge');
  if (badge) {
    if (count > 0) {
      badge.textContent = count > 9 ? '9+' : count;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
}

// Update friends count in profile
function updateFriendsCount(count) {
  const countEl = document.getElementById('displayFriendsCount');
  if (countEl) {
    countEl.textContent = count;
  }
}

// Update profile friend requests section
async function updateProfileFriendRequests() {
  const container = document.getElementById('profileFriendRequests');
  const list = document.getElementById('profileRequestsList');
  if (!container || !list) return;
  
  const requestIds = Object.keys(cachedFriendRequests);
  
  if (requestIds.length === 0) {
    container.classList.add('hidden');
    return;
  }
  
  container.classList.remove('hidden');
  list.innerHTML = '';
  
  const defaultAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23667eea'/%3E%3Ctext x='50' y='65' text-anchor='middle' fill='white' font-size='40' font-family='Arial'%3E👤%3C/text%3E%3C/svg%3E";
  
  for (const fromId of requestIds) {
    const request = cachedFriendRequests[fromId];
    
    // Get user data
    const userSnap = await database.ref('users/' + fromId).once('value');
    const userData = userSnap.val();
    
    if (!userData) continue;
    
    const item = document.createElement('div');
    item.className = 'profile-request-item';
    item.innerHTML = `
      <img src="${userData.avatarUrl || defaultAvatar}" class="profile-request-avatar" alt="Avatar">
      <div class="profile-request-info">
        <div class="profile-request-name">${escapeHtml(userData.nickname || userData.username || 'Player')}</div>
        <div class="profile-request-time">${formatTimeAgo(request.timestamp)}</div>
      </div>
      <div class="profile-request-actions">
        <button class="profile-request-btn accept" onclick="acceptFriendRequestFromProfile('${fromId}')">
          <i class="bx bx-check"></i>
        </button>
        <button class="profile-request-btn decline" onclick="declineFriendRequestFromProfile('${fromId}')">
          <i class="bx bx-x"></i>
        </button>
      </div>
    `;
    list.appendChild(item);
  }
}

// Accept friend request from profile
async function acceptFriendRequestFromProfile(fromId) {
  await acceptFriendRequest(fromId);
}

// Decline friend request from profile
async function declineFriendRequestFromProfile(fromId) {
  if (!currentFirebaseUser) return;
  try {
    await database.ref('friendRequests/' + currentFirebaseUser.uid + '/' + fromId).remove();
    toast('Request declined');
  } catch (error) {
    console.error('Error declining request:', error);
  }
}

// Format time ago
function formatTimeAgo(timestamp) {
  if (!timestamp) return '';
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// Show friends list modal
async function showFriendsListModal() {
  const modal = document.getElementById('friendsListModal');
  const list = document.getElementById('profileFriendsModalList');
  if (!modal || !list) return;
  
  const friendIds = Object.keys(cachedFriends);
  
  if (friendIds.length === 0) {
    list.innerHTML = `
      <div class="friends-empty">
        <i class="bx bxs-user-x"></i>
        <p>No friends yet</p>
      </div>
    `;
  } else {
    list.innerHTML = '';
    const defaultAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23667eea'/%3E%3Ctext x='50' y='65' text-anchor='middle' fill='white' font-size='40' font-family='Arial'%3E👤%3C/text%3E%3C/svg%3E";
    
    for (const friendId of friendIds) {
      // Get friend data
      const [userSnap, presenceSnap] = await Promise.all([
        database.ref('users/' + friendId).once('value'),
        database.ref('presence/' + friendId).once('value')
      ]);
      
      const userData = userSnap.val();
      const isOnline = presenceSnap.exists();
      
      if (!userData) continue;
      
      const item = document.createElement('div');
      item.className = 'friend-modal-item';
      item.onclick = () => {
        closeFriendsListModal();
        openUserProfile(friendId);
      };
      
      item.innerHTML = `
        <img src="${userData.avatarUrl || defaultAvatar}" class="friend-modal-avatar" alt="Avatar">
        <div class="friend-modal-info">
          <div class="friend-modal-name">${escapeHtml(userData.nickname || userData.username || 'Player')}</div>
          <div class="friend-modal-status ${isOnline ? 'online' : ''}">
            <i class="bx bxs-circle"></i>
            ${isOnline ? 'Online' : 'Offline'}
          </div>
        </div>
      `;
      list.appendChild(item);
    }
  }
  
  modal.classList.remove('hidden');
}

// Close friends list modal
function closeFriendsListModal() {
  const modal = document.getElementById('friendsListModal');
  if (modal) modal.classList.add('hidden');
}

// ===== GAME HISTORY =====
async function showGameHistory() {
  const modal = document.getElementById('gameHistoryModal');
  const list = document.getElementById('gameHistoryList');
  if (!modal || !list || !currentFirebaseUser) return;
  
  // Load game history from Firebase
  try {
    const historyRef = database.ref('users/' + currentFirebaseUser.uid + '/matchHistory');
    const snapshot = await historyRef.orderByChild('timestamp').limitToLast(30).once('value');
    const matches = [];
    snapshot.forEach(child => {
      matches.push({ id: child.key, ...child.val() });
    });
    matches.reverse(); // Newest first
    
    const totalGames = currentUserData?.gamesPlayed || 0;
    const wins = currentUserData?.multiplayerWins || 0;
    const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;
    
    // Update stats
    document.getElementById('historyTotalGames').textContent = totalGames;
    document.getElementById('historyWins').textContent = wins;
    document.getElementById('historyWinRate').textContent = winRate + '%';
    
    // Render games list
    if (matches.length === 0) {
      list.innerHTML = `
        <div class="history-empty">
          <i class="bx bxs-game"></i>
          <p>No games yet</p>
          <span>Play 1v1 games to see your match history!</span>
        </div>
      `;
    } else {
      list.innerHTML = '';
      
      for (const match of matches) {
        const item = document.createElement('div');
        const isWin = match.result === 'win';
        const isDraw = match.result === 'draw';
        
        let className = 'history-item clickable';
        let icon = '';
        let resultText = '';
        
        if (isDraw) {
          className += ' draw';
          icon = 'bxs-minus-circle';
          resultText = 'Draw';
        } else if (isWin) {
          className += ' win';
          icon = 'bxs-trophy';
          resultText = 'Victory';
        } else {
          className += ' loss';
          icon = 'bxs-sad';
          resultText = 'Defeat';
        }
        
        const date = match.timestamp ? new Date(match.timestamp) : new Date();
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        
        const opponentName = match.opponentName || 'Player';
        const myScore = match.myScore || 0;
        const opponentScore = match.opponentScore || 0;
        
        item.className = className;
        item.innerHTML = `
          <div class="history-icon">
            <i class="bx ${icon}"></i>
          </div>
          <div class="history-info">
            <div class="history-title">vs ${escapeHtml(opponentName)}</div>
            <div class="history-subtitle">${dateStr}</div>
          </div>
          <div class="history-score">
            <div class="history-score-value">${myScore} : ${opponentScore}</div>
            <div class="history-score-label">${resultText}</div>
          </div>
          <div class="history-arrow">
            <i class="bx bx-chevron-right"></i>
          </div>
        `;
        
        // Add click handler
        item.addEventListener('click', () => showMatchDetails(match));
        
        list.appendChild(item);
      }
    }
    
    modal.classList.remove('hidden');
  } catch (error) {
    console.error('Error loading game history:', error);
    list.innerHTML = `
      <div class="history-empty">
        <i class="bx bxs-error"></i>
        <p>Error loading history</p>
        <span>Please try again</span>
      </div>
    `;
    modal.classList.remove('hidden');
  }
}

// Close game history modal
function closeGameHistory() {
  const modal = document.getElementById('gameHistoryModal');
  if (modal) modal.classList.add('hidden');
}

// Show detailed match info
async function showMatchDetails(match) {
  const modal = document.getElementById('matchDetailsModal');
  if (!modal) return;
  
  const myName = currentUserData?.username || 'You';
  const opponentName = match.opponentName || 'Player';
  const myScore = match.myScore || 0;
  const opponentScore = match.opponentScore || 0;
  const isWin = match.result === 'win';
  const isDraw = match.result === 'draw';
  
  // Avatar URLs
  const defaultAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23667eea'/%3E%3Ctext x='50' y='65' text-anchor='middle' fill='white' font-size='40' font-family='Arial'%3E👤%3C/text%3E%3C/svg%3E";
  const myAvatar = match.myAvatar || currentUserData?.avatarUrl || defaultAvatar;
  
  // Try to load opponent avatar if not saved
  let opponentAvatar = match.opponentAvatar;
  if (!opponentAvatar && match.opponentId) {
    try {
      const opponentSnapshot = await database.ref('users/' + match.opponentId + '/avatarUrl').once('value');
      opponentAvatar = opponentSnapshot.val();
    } catch (e) {
      console.log('Could not load opponent avatar');
    }
  }
  opponentAvatar = opponentAvatar || defaultAvatar;
  
  let resultClass = isDraw ? 'winner' : (isWin ? 'winner' : 'loser');
  let opponentClass = isDraw ? 'winner' : (isWin ? 'loser' : 'winner');
  
  // Build header
  const headerHtml = `
    <div class="match-players">
      <div class="match-player ${resultClass}">
        <img src="${myAvatar}" class="match-player-avatar" alt="" onerror="this.src='${defaultAvatar}'">
        <div class="match-player-name">${escapeHtml(myName)}</div>
        <div class="match-player-score">${myScore}</div>
      </div>
      <div class="match-vs">VS</div>
      <div class="match-player ${opponentClass}">
        <img src="${opponentAvatar}" class="match-player-avatar" alt="" onerror="this.src='${defaultAvatar}'">
        <div class="match-player-name">${escapeHtml(opponentName)}</div>
        <div class="match-player-score">${opponentScore}</div>
      </div>
    </div>
  `;
  
  document.querySelector('.match-header').innerHTML = headerHtml;
  
  // Build questions list
  const questionsContainer = document.querySelector('.match-questions');
  const questions = match.questions || [];
  
  if (questions.length === 0) {
    questionsContainer.innerHTML = `
      <div class="no-questions">
        <p>Question details not available</p>
      </div>
    `;
  } else {
    let questionsHtml = '';
    
    questions.forEach((q, index) => {
      const myAnswer = q.myAnswer || 'No answer';
      const opponentAnswer = q.opponentAnswer || 'No answer';
      const correctAnswer = q.correctAnswer || '';
      const myCorrect = q.myCorrect ? 'correct' : 'wrong';
      const opponentCorrect = q.opponentCorrect ? 'correct' : 'wrong';
      
      questionsHtml += `
        <div class="match-question-item">
          <div class="match-question-number">Question ${index + 1}</div>
          <div class="match-question-text">${escapeHtml(q.question || 'Question')}</div>
          <div class="match-correct-answer">
            <i class="bx bxs-check-circle"></i> Correct answer: ${escapeHtml(correctAnswer)}
          </div>
          <div class="match-answers">
            <div class="match-answer ${myCorrect}">
              <div class="match-answer-player">${escapeHtml(myName)}</div>
              <div class="match-answer-text">${escapeHtml(myAnswer)}</div>
              <div class="match-answer-icon">
                <i class="bx ${q.myCorrect ? 'bxs-check-circle' : 'bxs-x-circle'}"></i>
              </div>
            </div>
            <div class="match-answer ${opponentCorrect}">
              <div class="match-answer-player">${escapeHtml(opponentName)}</div>
              <div class="match-answer-text">${escapeHtml(opponentAnswer)}</div>
              <div class="match-answer-icon">
                <i class="bx ${q.opponentCorrect ? 'bxs-check-circle' : 'bxs-x-circle'}"></i>
              </div>
            </div>
          </div>
        </div>
      `;
    });
    
    questionsContainer.innerHTML = questionsHtml;
  }
  
  modal.classList.remove('hidden');
}

// Close match details modal
function closeMatchDetails() {
  const modal = document.getElementById('matchDetailsModal');
  if (modal) modal.classList.add('hidden');
}

// Save detailed match history
async function saveMatchHistory(matchData) {
  if (!currentFirebaseUser) return;
  
  try {
    const historyRef = database.ref('users/' + currentFirebaseUser.uid + '/matchHistory');
    await historyRef.push({
      ...matchData,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    console.log('Match history saved successfully');
  } catch (error) {
    console.error('Error saving match history:', error);
  }
}

// Legacy save game to history (for solo games)
async function saveGameToHistory(gameData) {
  if (!currentFirebaseUser) return;
  
  try {
    const historyRef = database.ref('users/' + currentFirebaseUser.uid + '/gameHistory');
    await historyRef.push(gameData);
    
    // Also update local cache
    if (!currentUserData.gameHistory) currentUserData.gameHistory = [];
    currentUserData.gameHistory.push(gameData);
  } catch (error) {
    console.error('Error saving game history:', error);
  }
}

// Show friends screen
function showFriendsScreen() {
  showOnly(multiplayerLobby);
  loadFriendsTabs();
  setupFriendsListeners();
}

// Setup friends listeners
function setupFriendsListeners() {
  if (!currentFirebaseUser) return;

  // Clean old listeners
  friendsListeners.forEach(({ ref, event, callback }) => {
    ref.off(event, callback);
  });
  friendsListeners = [];

  const userId = currentFirebaseUser.uid;

  // Listen for friend requests
  const requestsRef = database.ref('friendRequests/' + userId);
  const requestsCallback = requestsRef.on('value', (snapshot) => {
    renderFriendRequests(snapshot.val() || {});
  });
  friendsListeners.push({ ref: requestsRef, event: 'value', callback: requestsCallback });

  // Listen for friends list
  const friendsRef = database.ref('friends/' + userId);
  const friendsCallback = friendsRef.on('value', (snapshot) => {
    renderFriendsList(snapshot.val() || {});
  });
  friendsListeners.push({ ref: friendsRef, event: 'value', callback: friendsCallback });

  // Listen for game invites
  const invitesRef = database.ref('gameInvites/' + userId);
  const invitesCallback = invitesRef.on('child_added', (snapshot) => {
    const invite = snapshot.val();
    if (invite && invite.status === 'pending') {
      showGameInvite(invite, snapshot.key);
    }
  });
  friendsListeners.push({ ref: invitesRef, event: 'child_added', callback: invitesCallback });
}

// Load friends tabs
function loadFriendsTabs() {
  const tabs = document.querySelectorAll('.friends-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      const tabName = tab.dataset.tab;
      document.getElementById('onlineFriendsList').classList.toggle('hidden', tabName !== 'online');
      document.getElementById('allFriendsList').classList.toggle('hidden', tabName !== 'all');
      document.getElementById('friendRequestsList').classList.toggle('hidden', tabName !== 'requests');
    });
  });
}

// Render friends list
async function renderFriendsList(friends) {
  const friendIds = Object.keys(friends);
  const onlineList = document.getElementById('onlineFriendsList');
  const allList = document.getElementById('allFriendsList');

  if (friendIds.length === 0) {
    onlineList.innerHTML = `
      <div class="friends-empty">
        <i class="bx bxs-user-x"></i>
        <p>No friends online</p>
        <span>Add friends to play together!</span>
      </div>`;
    allList.innerHTML = `
      <div class="friends-empty">
        <i class="bx bxs-group"></i>
        <p>No friends yet</p>
        <span>Search for players to add them</span>
      </div>`;
    document.getElementById('onlineFriendsCount').textContent = '0';
    return;
  }

  // Get presence data
  const presenceSnapshot = await database.ref('presence').once('value');
  const presence = presenceSnapshot.val() || {};

  let onlineHtml = '';
  let allHtml = '';
  let onlineCount = 0;

  for (const friendId of friendIds) {
    const friendData = friends[friendId];
    const isOnline = !!presence[friendId];
    if (isOnline) onlineCount++;

    const avatar = friendData.avatarUrl 
      ? `<img src="${friendData.avatarUrl}" alt="">` 
      : '👤';
    
    const itemHtml = `
      <div class="friend-item" data-user-id="${friendId}">
        <div class="friend-avatar">
          ${avatar}
          <span class="friend-status-dot ${isOnline ? '' : 'offline'}"></span>
        </div>
        <div class="friend-info">
          <div class="friend-name">${escapeHtml(friendData.name || 'Friend')}</div>
          <div class="friend-status-text ${isOnline ? 'online' : ''}">${isOnline ? 'Online' : 'Offline'}</div>
        </div>
        <div class="friend-actions">
          ${isOnline ? `<button class="friend-action-btn play" onclick="inviteFriendToGame('${friendId}', '${escapeHtml(friendData.name)}')"><i class="bx bxs-joystick"></i></button>` : ''}
          <button class="friend-action-btn remove" onclick="removeFriend('${friendId}')"><i class="bx bx-user-minus"></i></button>
        </div>
      </div>`;

    allHtml += itemHtml;
    if (isOnline) onlineHtml += itemHtml;
  }

  onlineList.innerHTML = onlineHtml || `
    <div class="friends-empty">
      <i class="bx bxs-user-x"></i>
      <p>No friends online</p>
      <span>Invite friends to play!</span>
    </div>`;

  allList.innerHTML = allHtml;
  document.getElementById('onlineFriendsCount').textContent = onlineCount.toString();
}

// Render friend requests
function renderFriendRequests(requests) {
  const list = document.getElementById('friendRequestsList');
  const badge = document.getElementById('requestsCount');
  const requestIds = Object.keys(requests);

  if (requestIds.length === 0) {
    list.innerHTML = `
      <div class="friends-empty">
        <i class="bx bxs-bell-off"></i>
        <p>No pending requests</p>
      </div>`;
    badge.classList.add('hidden');
    return;
  }

  badge.textContent = requestIds.length;
  badge.classList.remove('hidden');

  let html = '';
  for (const requesterId of requestIds) {
    const req = requests[requesterId];
    const avatar = req.avatarUrl 
      ? `<img src="${req.avatarUrl}" alt="">` 
      : '👤';

    html += `
      <div class="friend-item" data-user-id="${requesterId}">
        <div class="friend-avatar">${avatar}</div>
        <div class="friend-info">
          <div class="friend-name">${escapeHtml(req.name || 'Player')}</div>
          <div class="friend-status-text">Wants to be friends</div>
        </div>
        <div class="friend-actions">
          <button class="friend-action-btn accept" onclick="acceptFriendRequest('${requesterId}')"><i class="bx bx-check"></i></button>
          <button class="friend-action-btn decline" onclick="declineFriendRequest('${requesterId}')"><i class="bx bx-x"></i></button>
        </div>
      </div>`;
  }

  list.innerHTML = html;
}

// Search for friends
async function searchFriends() {
  const input = document.getElementById('searchFriendInput');
  const query = input.value.trim().toLowerCase();

  if (!query || query.length < 2) {
    toast('Enter at least 2 characters');
    return;
  }

  // Search users by nickname
  const usersRef = database.ref('users');
  const snapshot = await usersRef.once('value');
  const users = snapshot.val() || {};

  const results = [];
  const myFriendsSnapshot = await database.ref('friends/' + currentFirebaseUser.uid).once('value');
  const myFriends = myFriendsSnapshot.val() || {};
  const sentRequestsSnapshot = await database.ref('friendRequests').once('value');
  const allRequests = sentRequestsSnapshot.val() || {};

  Object.keys(users).forEach(userId => {
    if (userId === currentFirebaseUser.uid) return; // Skip self

    const user = users[userId];
    const nickname = (user.nickname || user.username || '').toLowerCase();

    if (nickname.includes(query)) {
      const isFriend = !!myFriends[userId];
      const requestSent = allRequests[userId]?.[currentFirebaseUser.uid];
      const requestReceived = allRequests[currentFirebaseUser.uid]?.[userId];

      results.push({
        id: userId,
        name: user.nickname || user.username,
        avatarUrl: user.avatarUrl,
        isFriend,
        requestSent: !!requestSent,
        requestReceived: !!requestReceived
      });
    }
  });

  showSearchResults(results);
}

// Show search results
function showSearchResults(results) {
  const modal = document.getElementById('searchResultsModal');
  const list = document.getElementById('searchResultsList');

  if (results.length === 0) {
    list.innerHTML = `
      <div class="search-no-results">
        <i class="bx bx-search-alt"></i>
        <p>No users found</p>
      </div>`;
  } else {
    let html = '';
    results.forEach(user => {
      const avatar = user.avatarUrl 
        ? `<img src="${user.avatarUrl}" alt="">` 
        : '👤';

      let actionBtn = '';
      if (user.isFriend) {
        actionBtn = `<span style="color:#00ff88;font-size:12px;"><i class="bx bx-check"></i> Friends</span>`;
      } else if (user.requestSent) {
        actionBtn = `<span style="color:#ffc107;font-size:12px;"><i class="bx bx-time"></i> Pending</span>`;
      } else if (user.requestReceived) {
        actionBtn = `<button class="friend-action-btn accept" onclick="acceptFriendRequest('${user.id}'); closeSearchResults();"><i class="bx bx-check"></i></button>`;
      } else {
        actionBtn = `<button class="friend-action-btn accept" onclick="sendFriendRequest('${user.id}', '${escapeHtml(user.name)}'); this.outerHTML='<span style=\\'color:#ffc107;font-size:12px;\\'><i class=\\'bx bx-time\\'></i> Sent</span>';"><i class="bx bx-user-plus"></i></button>`;
      }

      html += `
        <div class="search-result-item">
          <div class="friend-avatar">${avatar}</div>
          <div class="friend-info">
            <div class="friend-name">${escapeHtml(user.name)}</div>
          </div>
          <div class="friend-actions">${actionBtn}</div>
        </div>`;
    });
    list.innerHTML = html;
  }

  modal.classList.remove('hidden');
}

function closeSearchResults() {
  document.getElementById('searchResultsModal').classList.add('hidden');
}

// Send friend request
async function sendFriendRequest(targetUserId, targetName) {
  if (!currentFirebaseUser) return;

  try {
    await database.ref('friendRequests/' + targetUserId + '/' + currentFirebaseUser.uid).set({
      name: currentUserData?.nickname || currentUserData?.username || 'Player',
      avatarUrl: currentUserData?.avatarUrl || null,
      timestamp: Date.now()
    });
    toast('Friend request sent!');
  } catch (error) {
    console.error('Error sending friend request:', error);
    toast('Failed to send request');
  }
}

// Accept friend request
async function acceptFriendRequest(requesterId) {
  if (!currentFirebaseUser) return;

  try {
    // Get requester data
    const reqSnapshot = await database.ref('friendRequests/' + currentFirebaseUser.uid + '/' + requesterId).once('value');
    const reqData = reqSnapshot.val();

    if (!reqData) return;

    // Add to both friends lists
    await database.ref('friends/' + currentFirebaseUser.uid + '/' + requesterId).set({
      name: reqData.name,
      avatarUrl: reqData.avatarUrl,
      addedAt: Date.now()
    });

    await database.ref('friends/' + requesterId + '/' + currentFirebaseUser.uid).set({
      name: currentUserData?.nickname || currentUserData?.username || 'Player',
      avatarUrl: currentUserData?.avatarUrl || null,
      addedAt: Date.now()
    });

    // Remove request
    await database.ref('friendRequests/' + currentFirebaseUser.uid + '/' + requesterId).remove();

    toast('Friend added!');
  } catch (error) {
    console.error('Error accepting friend request:', error);
    toast('Failed to accept request');
  }
}

// Decline friend request
async function declineFriendRequest(requesterId) {
  if (!currentFirebaseUser) return;

  try {
    await database.ref('friendRequests/' + currentFirebaseUser.uid + '/' + requesterId).remove();
    toast('Request declined');
  } catch (error) {
    console.error('Error declining request:', error);
  }
}

// Remove friend
async function removeFriend(friendId) {
  if (!currentFirebaseUser) return;
  if (!confirm('Remove this friend?')) return;

  try {
    await database.ref('friends/' + currentFirebaseUser.uid + '/' + friendId).remove();
    await database.ref('friends/' + friendId + '/' + currentFirebaseUser.uid).remove();
    toast('Friend removed');
  } catch (error) {
    console.error('Error removing friend:', error);
  }
}

// Invite friend to game
async function inviteFriendToGame(friendId, friendName) {
  if (!currentFirebaseUser) return;

  // Show waiting modal
  const waitingModal = document.getElementById('waitingModal');
  document.getElementById('waitingForName').textContent = friendName;
  waitingModal.classList.remove('hidden');

  try {
    // Create game invite
    const inviteRef = database.ref('gameInvites/' + friendId).push();
    currentInvite = {
      id: inviteRef.key,
      friendId: friendId,
      friendName: friendName
    };

    await inviteRef.set({
      from: currentFirebaseUser.uid,
      fromName: currentUserData?.nickname || currentUserData?.username || 'Player',
      fromAvatar: currentUserData?.avatarUrl || null,
      category: currentCategory,
      status: 'pending',
      timestamp: Date.now()
    });

    // Listen for response
    inviteRef.on('value', (snapshot) => {
      const invite = snapshot.val();
      if (!invite) {
        // Invite was deleted (declined)
        waitingModal.classList.add('hidden');
        toast('Invite declined');
        currentInvite = null;
      } else if (invite.status === 'accepted') {
        // Start game!
        waitingModal.classList.add('hidden');
        inviteRef.off();
        startGameWithFriend(friendId, friendName, invite.roomId);
      }
    });

    // Timeout after 30 seconds
    inviteTimeout = setTimeout(() => {
      if (currentInvite) {
        inviteRef.remove();
        waitingModal.classList.add('hidden');
        toast('Invite expired');
        currentInvite = null;
      }
    }, 30000);

  } catch (error) {
    console.error('Error sending invite:', error);
    waitingModal.classList.add('hidden');
    toast('Failed to send invite');
  }
}

// Cancel waiting for friend
function cancelWaiting() {
  const waitingModal = document.getElementById('waitingModal');
  waitingModal.classList.add('hidden');

  if (currentInvite) {
    database.ref('gameInvites/' + currentInvite.friendId + '/' + currentInvite.id).remove();
    currentInvite = null;
  }

  if (inviteTimeout) {
    clearTimeout(inviteTimeout);
    inviteTimeout = null;
  }
}

// Show game invite
function showGameInvite(invite, inviteKey) {
  const modal = document.getElementById('gameInviteModal');
  document.getElementById('inviterName').textContent = invite.fromName;

  currentInvite = {
    key: inviteKey,
    from: invite.from,
    fromName: invite.fromName,
    category: invite.category
  };

  modal.classList.remove('hidden');

  // Animate timer bar
  const timerBar = document.getElementById('inviteTimerBar');
  timerBar.style.width = '100%';
  setTimeout(() => {
    timerBar.style.width = '0%';
    timerBar.style.transition = 'width 30s linear';
  }, 100);

  // Auto-decline after 30 seconds
  inviteTimeout = setTimeout(() => {
    declineGameInvite();
  }, 30000);
}

// Accept game invite
async function acceptGameInvite() {
  if (!currentInvite) return;

  const modal = document.getElementById('gameInviteModal');
  modal.classList.add('hidden');

  if (inviteTimeout) {
    clearTimeout(inviteTimeout);
    inviteTimeout = null;
  }

  try {
    // Create room
    const roomRef = database.ref('multiplayer/rooms').push();

    // Update category
    currentCategory = currentInvite.category || 'actors_photo';

    // Prepare questions
    const questions = prepareMultiplayerQuestions();

    await roomRef.set({
      host: {
        id: currentInvite.from,
        name: currentInvite.fromName,
        avatar: null,
        score: 0,
        answered: false
      },
      guest: {
        id: currentFirebaseUser.uid,
        name: currentUserData?.nickname || currentUserData?.username || 'Player',
        avatar: currentUserData?.avatarUrl || null,
        score: 0,
        answered: false
      },
      status: 'matched',
      questions: questions,
      currentQuestion: 0,
      createdAt: Date.now()
    });

    // Update invite with room ID
    await database.ref('gameInvites/' + currentFirebaseUser.uid + '/' + currentInvite.key).update({
      status: 'accepted',
      roomId: roomRef.key
    });

    // Join as guest
    mpState.roomId = roomRef.key;
    mpState.isHost = false;
    mpState.roomRef = roomRef;
    mpState.questions = questions;
    mpState.opponent = {
      id: currentInvite.from,
      name: currentInvite.fromName
    };

    // Show VS screen
    showMatchFound();
    setupRoomListeners();

  } catch (error) {
    console.error('Error accepting invite:', error);
    toast('Failed to join game');
  }

  currentInvite = null;
}

// Decline game invite
function declineGameInvite() {
  const modal = document.getElementById('gameInviteModal');
  modal.classList.add('hidden');

  if (inviteTimeout) {
    clearTimeout(inviteTimeout);
    inviteTimeout = null;
  }

  if (currentInvite) {
    database.ref('gameInvites/' + currentFirebaseUser.uid + '/' + currentInvite.key).remove();
    currentInvite = null;
  }
}

// Start game with friend (for inviter)
function startGameWithFriend(friendId, friendName, roomId) {
  mpState.roomId = roomId;
  mpState.isHost = true;
  mpState.roomRef = database.ref('multiplayer/rooms/' + roomId);
  mpState.opponent = { id: friendId, name: friendName };

  // Get room data and start
  mpState.roomRef.once('value').then(snapshot => {
    const room = snapshot.val();
    if (room) {
      mpState.questions = room.questions;
      showMatchFound();
      setupRoomListeners();

      // Start countdown after a delay
      setTimeout(() => startCountdown(), 1500);
    }
  });
}

// Show match found screen
function showMatchFound() {
  const mpMatchFound = document.getElementById('mpMatchFound');
  showOnly(mpMatchFound);

  document.getElementById('mpYourName').textContent = 
    currentUserData?.nickname || currentUserData?.username || 'You';
  document.getElementById('mpOpponentName').textContent = 
    mpState.opponent?.name || 'Opponent';
}

// Update user profile modal with friend buttons
function updateProfileFriendButtons(userId) {
  if (!currentFirebaseUser || userId === currentFirebaseUser.uid) {
    // Hide all buttons for own profile
    document.getElementById('addFriendBtn')?.classList.add('hidden');
    document.getElementById('removeFriendBtn')?.classList.add('hidden');
    document.getElementById('inviteGameBtn')?.classList.add('hidden');
    document.getElementById('pendingRequestLabel')?.classList.add('hidden');
    return;
  }

  const addBtn = document.getElementById('addFriendBtn');
  const removeBtn = document.getElementById('removeFriendBtn');
  const inviteBtn = document.getElementById('inviteGameBtn');
  const pendingLabel = document.getElementById('pendingRequestLabel');

  // Check friendship status
  Promise.all([
    database.ref('friends/' + currentFirebaseUser.uid + '/' + userId).once('value'),
    database.ref('friendRequests/' + userId + '/' + currentFirebaseUser.uid).once('value'),
    database.ref('presence/' + userId).once('value')
  ]).then(([friendSnap, requestSnap, presenceSnap]) => {
    const isFriend = friendSnap.exists();
    const requestPending = requestSnap.exists();
    const isOnline = presenceSnap.exists();

    addBtn?.classList.toggle('hidden', isFriend || requestPending);
    removeBtn?.classList.toggle('hidden', !isFriend);
    inviteBtn?.classList.toggle('hidden', !isFriend || !isOnline);
    pendingLabel?.classList.toggle('hidden', !requestPending || isFriend);

    // Set up button handlers
    if (addBtn) {
      addBtn.onclick = () => {
        sendFriendRequest(userId);
        addBtn.classList.add('hidden');
        pendingLabel?.classList.remove('hidden');
      };
    }

    if (removeBtn) {
      removeBtn.onclick = () => removeFriend(userId);
    }

    if (inviteBtn) {
      const userName = document.getElementById('userProfileName')?.textContent || 'Friend';
      inviteBtn.onclick = () => {
        closeUserProfileModal();
        inviteFriendToGame(userId, userName);
      };
    }
  });
}

// Modified start1v1 - now shows friends screen
function start1v1() {
  if (!currentFirebaseUser) {
    toast('Please login first');
    return;
  }
  showFriendsScreen();
}

// ===== NOTIFICATION SYSTEM =====
async function initializeMessaging() {
  try {
    // Check if messaging is supported
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.log('Push notifications not supported');
      return false;
    }
    
    // Register main service worker (sw.js) with relative path for compatibility
    let swPath = '/sw.js';
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      // Use relative path for Live Server or subfolders
      swPath = 'sw.js';
    }
    const registration = await navigator.serviceWorker.register(swPath);
    console.log('Service Worker registered:', registration);
    
    // Initialize Firebase Messaging
    messaging = firebase.messaging();
    
    return true;
  } catch (error) {
    console.error('Failed to initialize messaging:', error);
    return false;
  }
}

async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log('Notifications not supported');
    return false;
  }
  
  if (Notification.permission === 'granted') {
    notificationsEnabled = true;
    await subscribeToPush();
    return true;
  }
  
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    notificationsEnabled = permission === 'granted';
    if (notificationsEnabled) {
      await subscribeToPush();
    }
    return notificationsEnabled;
  }
  
  return false;
}

async function subscribeToPush() {
  try {
    if (!messaging) {
      const initialized = await initializeMessaging();
      if (!initialized) return null;
    }
    
    // Get FCM token
    const token = await messaging.getToken({ vapidKey: VAPID_KEY });
    
    if (token && currentFirebaseUser) {
      console.log('FCM Token:', token);
      
      // Save token to user's data in Firebase
      await database.ref('users/' + currentFirebaseUser.uid + '/fcmTokens/' + token.substring(0, 20)).set({
        token: token,
        createdAt: Date.now(),
        platform: navigator.userAgent.includes('Mobile') ? 'mobile' : 'desktop'
      });
      
      console.log('FCM token saved to database');
      return token;
    }
  } catch (error) {
    console.error('Failed to get FCM token:', error);
  }
  return null;
}

// Handle foreground messages
function setupForegroundMessaging() {
  if (!messaging) return;
  
  messaging.onMessage((payload) => {
    console.log('Foreground message received:', payload);
    
    // Show notification if chat is not focused
    const isChatOpen = !chatScreen?.classList.contains('hidden');
    if (!isChatOpen || !document.hasFocus()) {
      showNotification(
        payload.notification?.title || 'New Message',
        payload.notification?.body || '',
        payload.notification?.icon
      );
    }
  });
}

function showNotification(title, body, icon) {
  if (!notificationsEnabled || Notification.permission !== 'granted') {
    return;
  }
  
  // Only show if page is not focused
  if (document.hasFocus()) {
    return;
  }
  
  const notification = new Notification(title, {
    body: body,
    icon: icon || '/images/icons/logo-192.png',
    badge: '/images/icons/logo-192.png',
    tag: 'chat-message',
    renotify: true,
    vibrate: [200, 100, 200]
  });
  
  notification.onclick = () => {
    window.focus();
    const chatBtn = document.querySelector('[data-nav="chat"]');
    if (chatBtn) chatBtn.click();
    notification.close();
  };
  
  setTimeout(() => notification.close(), 5000);
}

// Listen for messages from service worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'openChat') {
      const chatBtn = document.querySelector('[data-nav="chat"]');
      if (chatBtn) chatBtn.click();
    }
  });
}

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
    try {
      const snapshot = await database.ref('users/' + user.uid).once('value');
      currentUserData = snapshot.val();
      console.log('User data loaded:', currentUserData);
      setupUserPresence(user.uid);
      setupChatListeners();
      setupGameInvitesListener();
      setupFriendRequestsBadgeListener();
      await initializeMessaging();
      await requestNotificationPermission();
      setupForegroundMessaging();
      showOnly(homeScreen);
      renderHome();
    } catch (error) {
      console.error('Error loading user data:', error);
      alert('Failed to load user data: ' + error.message);
    }
    hideLoader();
  } else {
    console.log('User not authenticated, showing auth screen');
    currentFirebaseUser = null;
    currentUserData = null;
    showOnly(authScreen);
    hideLoader();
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
      // Set user as online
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
        
        // Show push notification
        showNotification(
          message.username || 'New Message',
          message.text,
          message.avatarUrl
        );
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
  const defaultAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23667eea'/%3E%3Ctext x='50' y='65' text-anchor='middle' fill='white' font-size='16' font-family='Arial'%3E👤%3C/text%3E%3C/svg%3E";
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
let currentViewedUserId = null; // Store current viewed user ID

async function openUserProfile(userId) {
  if (!userId) return;
  
  currentViewedUserId = userId; // Save for buttons
  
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

    // Update friend buttons
    updateProfileFriendButtons(userId);
    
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
  },
  // { 
  //   id: "math", 
  //   pill: "level 6", 
  //   name: "Математика", 
  //   icon: "🔢", 
  //   grad: "linear-gradient(90deg,#ff6b6b,#feca57)", 
  //   desc: "Простые арифметические задачи." 
  // }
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
    const res = await fetch("/data.json", { cache: 'no-cache' });
    DB = await res.json();
    console.log('DB loaded, keys:', Object.keys(DB));
    console.log('DB math length:', DB.math ? DB.math.length : 'undefined');
    console.log('DB actors_photo length:', DB.actors_photo ? DB.actors_photo.length : 'undefined');
  } catch (err) {
    console.error("Failed to load data.json:", err);
    DB = {};
  }
}

function showOnly(section) {
  console.log('showOnly called for:', section?.id);
  const mpMatchFound = document.getElementById('mpMatchFound');
  [authScreen, homeScreen, levelScreen, quizScreen, leaderboardScreen, chatScreen, multiplayerLobby, multiplayerGame, multiplayerResult, mpMatchFound].forEach(s => {
    if (s) s.classList.add("hidden");
  });
  if (section) {
    section.classList.remove("hidden");
    console.log('Section', section.id, 'is now visible');
    updateNavigation(section.id);
    
    // Скрыть/показать навигацию в зависимости от экрана
    const navGlass = document.querySelector('.nav-glass');
    if (navGlass) {
      if (section.id === 'authScreen' || section.id === 'multiplayerLobby' || section.id === 'multiplayerGame') {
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
  clearInterval(quiz.timer);
  const pool = DB[currentCategory] || [];
  console.log('Starting quiz for', currentCategory, 'pool length', pool.length);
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
  console.log('Next question', quiz.qIndex, currentQ.q);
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
      console.log('level selected:', lv.id);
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
    console.log('startGame clicked, selectedLevel:', selectedLevel);
    if (selectedLevel) {
      currentCategory = selectedLevel.id;
      startQuiz();
    }
  });
  
  // Multiplayer 1v1
  document.getElementById("start1v1")?.addEventListener("click", () => {
    if (selectedLevel) {
      currentCategory = selectedLevel.id;
      start1v1();
    }
  });
  
  document.getElementById("backFromLobby")?.addEventListener("click", () => {
    cleanupMultiplayer();
    showOnly(homeScreen);
    renderHome();
  });
  
  document.getElementById("mpPlayAgain")?.addEventListener("click", () => {
    start1v1();
  });
  
  document.getElementById("mpBackHome")?.addEventListener("click", () => {
    showOnly(homeScreen);
    renderHome();
  });

  // Friends system
  document.getElementById("searchFriendBtn")?.addEventListener("click", searchFriends);
  document.getElementById("searchFriendInput")?.addEventListener("keypress", (e) => {
    if (e.key === 'Enter') searchFriends();
  });
  document.getElementById("closeSearchResults")?.addEventListener("click", closeSearchResults);
  document.getElementById("searchResultsModal")?.addEventListener("click", (e) => {
    if (e.target.id === 'searchResultsModal') closeSearchResults();
  });
  
  // Friends list modal
  document.getElementById("closeFriendsList")?.addEventListener("click", closeFriendsListModal);
  document.getElementById("friendsListModal")?.addEventListener("click", (e) => {
    if (e.target.id === 'friendsListModal') closeFriendsListModal();
  });
  
  // Game history modal
  document.getElementById("closeGameHistory")?.addEventListener("click", closeGameHistory);
  document.getElementById("gameHistoryModal")?.addEventListener("click", (e) => {
    if (e.target.id === 'gameHistoryModal') closeGameHistory();
  });
  
  // Match details modal
  document.getElementById("closeMatchDetails")?.addEventListener("click", closeMatchDetails);
  document.getElementById("matchDetailsModal")?.addEventListener("click", (e) => {
    if (e.target.id === 'matchDetailsModal') closeMatchDetails();
  });

  // Game invites
  document.getElementById("acceptInvite")?.addEventListener("click", acceptGameInvite);
  document.getElementById("declineInvite")?.addEventListener("click", declineGameInvite);
  document.getElementById("cancelWaiting")?.addEventListener("click", cancelWaiting);
  
  document.getElementById("backToHome")?.addEventListener("click", () => {
    clearInterval(quiz.timer);
    selectedLevel = null;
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
  // Анимация текста загрузчика
  const loaderText = document.getElementById('loaderText');
  const messages = [
    'Movie Quiz загружается...',
    'Готовим киноцитаты...',
    'Загружаем вопросы...',
    'Проверяем ваши знания...',
    'Почти готово!'
  ];
  let messageIndex = 0;
  
  const textInterval = setInterval(() => {
    messageIndex = (messageIndex + 1) % messages.length;
    if (loaderText) {
      loaderText.textContent = messages[messageIndex];
    }
  }, 1500);
  
  await loadDB();
  wireEvents();
  
  // Остановить анимацию текста при скрытии loader
  const originalHideLoader = window.hideLoader;
  window.hideLoader = () => {
    clearInterval(textInterval);
    originalHideLoader();
  };
  
  // Fallback: hide loader after 10 seconds if Firebase doesn't respond
  setTimeout(() => {
    if (document.getElementById('loaderScreen').style.display !== 'none') {
      console.warn('Firebase not responding, hiding loader');
      clearInterval(textInterval);
      hideLoader();
      showOnly(authScreen);
    }
  }, 10000);
});