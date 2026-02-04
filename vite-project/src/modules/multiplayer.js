// Multiplayer Module
import { database } from '../firebase/config.js';
import { 
  currentFirebaseUser, currentUserData, mpState, 
  DB, MP_QUESTIONS_COUNT, MP_TIME_PER_QUESTION,
  resetMpState 
} from '../state/index.js';
import { shuffleArray, toast } from '../utils/helpers.js';
import { showOnly } from '../ui/navigation.js';

// UI Elements cache
let multiplayerLobby, multiplayerGame, multiplayerResult, homeScreen;

/**
 * Initialize multiplayer UI references
 */
export function initMultiplayerUI() {
  multiplayerLobby = document.getElementById('multiplayerLobby');
  multiplayerGame = document.getElementById('multiplayerGame');
  multiplayerResult = document.getElementById('multiplayerResult');
  homeScreen = document.getElementById('homeScreen');
}

/**
 * Start 1v1 multiplayer - shows friends screen for inviting
 */
export function start1v1() {
  if (!currentFirebaseUser) {
    toast('Please login first');
    return;
  }
  showFriendsScreen();
}

/**
 * Show friends screen for multiplayer
 */
function showFriendsScreen() {
  multiplayerLobby = multiplayerLobby || document.getElementById('multiplayerLobby');
  if (multiplayerLobby) {
    showOnly(multiplayerLobby);
  }
}

/**
 * Create a new multiplayer room
 */
export async function createRoom() {
  const roomRef = database.ref('multiplayer/rooms').push();
  mpState.roomId = roomRef.key;
  mpState.isHost = true;
  mpState.roomRef = roomRef;

  const questions = prepareMultiplayerQuestions();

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
  setupRoomListeners();
}

/**
 * Join an existing room
 */
export async function joinRoom(roomId) {
  mpState.roomId = roomId;
  mpState.isHost = false;
  mpState.roomRef = database.ref('multiplayer/rooms/' + roomId);

  const snapshot = await mpState.roomRef.once('value');
  const room = snapshot.val();

  if (!room || room.status !== 'waiting') {
    toast('Room no longer available');
    return false;
  }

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
  return true;
}

/**
 * Prepare questions for multiplayer
 */
export function prepareMultiplayerQuestions() {
  const allQuestions = [];
  
  Object.keys(DB).forEach(category => {
    if (DB[category] && Array.isArray(DB[category])) {
      DB[category].forEach(q => {
        if (q.options && q.options.length >= 2) {
          allQuestions.push({ ...q, category: category });
        }
      });
    }
  });

  return shuffleArray([...allQuestions]).slice(0, MP_QUESTIONS_COUNT);
}

/**
 * Setup room listeners
 */
export function setupRoomListeners() {
  if (!mpState.roomRef) return;

  const roomListener = mpState.roomRef.on('value', (snapshot) => {
    const room = snapshot.val();
    if (!room) {
      handleRoomDeleted();
      return;
    }
    handleRoomUpdate(room);
  });

  mpState.listeners.push({ ref: mpState.roomRef, event: 'value', callback: roomListener });
  mpState.roomRef.onDisconnect().update({ status: 'abandoned' });
}

/**
 * Handle room updates
 */
async function handleRoomUpdate(room) {
  switch (room.status) {
    case 'waiting':
      updateLobbyUI('searching');
      break;

    case 'matched':
      mpState.opponent = mpState.isHost ? room.guest : room.host;
      updateLobbyUI('matched');
      if (mpState.isHost) {
        setTimeout(() => startCountdown(), 500);
      }
      break;

    case 'countdown':
      updateLobbyUI('countdown', room.countdown);
      break;

    case 'playing':
      handlePlayingState(room);
      break;

    case 'nextQuestion':
      await handleNextQuestion(room);
      break;

    case 'finished':
      handleFinished(room);
      break;

    case 'abandoned':
      toast('Opponent left the game');
      cleanupMultiplayer();
      showOnly(homeScreen);
      break;
  }
}

/**
 * Handle playing state
 */
function handlePlayingState(room) {
  mpState.currentQ = room.currentQuestion;
  
  const opponentData = mpState.isHost ? room.guest : room.host;
  const wasOpponentAnswered = mpState.opponentAnswered;
  mpState.opponentAnswered = opponentData?.answered || false;
  updateOpponentStatus();
  
  if (opponentData?.lastAnswer?.questionIndex !== undefined) {
    const qIdx = opponentData.lastAnswer.questionIndex;
    if (!mpState.opponentAnswers[qIdx]) {
      mpState.opponentAnswers[qIdx] = {
        answerText: opponentData.lastAnswer.answerText,
        correct: opponentData.lastAnswer.correct
      };
    }
  }

  mpState.myScore = mpState.isHost ? room.host.score : room.guest.score;
  mpState.opponentScore = mpState.isHost ? room.guest.score : room.host.score;
  updateScoreDisplay();

  if (multiplayerGame?.classList.contains('hidden')) {
    showOnly(multiplayerGame);
    renderMpQuestion();
  }
  
  if (!wasOpponentAnswered && mpState.opponentAnswered && mpState.answered) {
    checkBothAnswered();
  }
}

/**
 * Handle next question state
 */
async function handleNextQuestion(room) {
  const opponentPrevData = mpState.isHost ? room.guest : room.host;
  if (opponentPrevData?.lastAnswer?.questionIndex !== undefined) {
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
  
  const myRole = mpState.isHost ? 'host' : 'guest';
  await mpState.roomRef.child(myRole + '/answered').set(false);
  
  if (mpState.isHost) {
    await mpState.roomRef.update({ status: 'playing' });
  }
  
  renderMpQuestion();
  startMpTimer();
}

/**
 * Handle finished state
 */
function handleFinished(room) {
  const opponentFinalData = mpState.isHost ? room.guest : room.host;
  if (opponentFinalData?.lastAnswer?.questionIndex !== undefined) {
    const qIdx = opponentFinalData.lastAnswer.questionIndex;
    if (!mpState.opponentAnswers[qIdx]) {
      mpState.opponentAnswers[qIdx] = {
        answerText: opponentFinalData.lastAnswer.answerText,
        correct: opponentFinalData.lastAnswer.correct
      };
    }
  }
  showMpResult(room);
}

/**
 * Start countdown
 */
async function startCountdown() {
  for (let i = 3; i >= 1; i--) {
    await mpState.roomRef.update({ status: 'countdown', countdown: i });
    await new Promise(r => setTimeout(r, 1000));
  }

  await mpState.roomRef.update({ status: 'playing', currentQuestion: 0 });
  await mpState.roomRef.child('host/answered').set(false);
  await mpState.roomRef.child('guest/answered').set(false);
}

/**
 * Update lobby UI
 */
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

/**
 * Render multiplayer question
 */
export function renderMpQuestion() {
  const q = mpState.questions[mpState.currentQ];
  if (!q) return;

  mpState.answered = false;
  mpState.opponentAnswered = false;

  document.getElementById('mpProgressText').textContent = 
    `${mpState.currentQ + 1}/${MP_QUESTIONS_COUNT}`;
  document.getElementById('mpProgressFill').style.width = 
    `${((mpState.currentQ + 1) / MP_QUESTIONS_COUNT) * 100}%`;

  document.getElementById('mpQuestionText').textContent = q.q || 'Question';

  const imgContainer = document.getElementById('mpQuestionImageContainer');
  const img = document.getElementById('mpQuestionImage');
  if (q.image && imgContainer && img) {
    img.src = q.image;
    imgContainer.classList.remove('hidden');
  } else if (imgContainer) {
    imgContainer.classList.add('hidden');
  }

  const answersDiv = document.getElementById('mpAnswers');
  answersDiv.innerHTML = '';
  
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'ans';
    btn.textContent = opt;
    btn.onclick = () => selectMpAnswer(i);
    answersDiv.appendChild(btn);
  });

  document.getElementById('mpGameYourName').textContent = 
    currentUserData?.nickname || 'You';
  document.getElementById('mpGameOpponentName').textContent = 
    mpState.opponent?.name || 'Opponent';

  updateOpponentStatus();
  startMpTimer();
}

/**
 * Select answer in multiplayer
 */
export async function selectMpAnswer(index) {
  if (mpState.answered) return;
  mpState.answered = true;

  const q = mpState.questions[mpState.currentQ];
  if (!q) return;
  
  const isCorrect = index === q.correct;

  const btns = document.querySelectorAll('#mpAnswers .ans');
  btns.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.correct) btn.classList.add('correct');
    else if (i === index && !isCorrect) btn.classList.add('wrong');
  });

  if (isCorrect) mpState.myScore++;
  
  const answerOptions = q.options || q.answers || [];
  mpState.myAnswers[mpState.currentQ] = {
    answerIndex: index,
    answerText: answerOptions[index] || 'Ответ ' + (index + 1),
    correct: isCorrect
  };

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

  checkBothAnswered();
}

/**
 * Check if both players answered
 */
async function checkBothAnswered() {
  const snapshot = await mpState.roomRef.once('value');
  const room = snapshot.val();

  if (room.host.answered && room.guest.answered) {
    clearInterval(mpState.timer);

    setTimeout(async () => {
      if (mpState.currentQ + 1 >= MP_QUESTIONS_COUNT) {
        await mpState.roomRef.update({ status: 'finished' });
      } else if (mpState.isHost) {
        await mpState.roomRef.update({
          status: 'nextQuestion',
          currentQuestion: mpState.currentQ + 1
        });
      }
    }, 1500);
  }
}

/**
 * Start multiplayer timer
 */
export function startMpTimer() {
  clearInterval(mpState.timer);
  mpState.timeLeft = MP_TIME_PER_QUESTION;

  const timerEl = document.getElementById('mpTimerCircle');
  if (timerEl) timerEl.textContent = mpState.timeLeft;

  mpState.timer = setInterval(async () => {
    mpState.timeLeft--;
    if (timerEl) timerEl.textContent = mpState.timeLeft;

    if (mpState.timeLeft <= 0) {
      clearInterval(mpState.timer);

      if (!mpState.answered) {
        mpState.answered = true;
        const myRole = mpState.isHost ? 'host' : 'guest';
        await mpState.roomRef.child(myRole + '/answered').set(true);
        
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

/**
 * Update opponent status
 */
export function updateOpponentStatus() {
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

/**
 * Update score display
 */
export function updateScoreDisplay() {
  document.getElementById('mpYourScore').textContent = mpState.myScore;
  document.getElementById('mpOpponentScore').textContent = mpState.opponentScore;
}

/**
 * Show multiplayer result
 */
export function showMpResult(room) {
  clearInterval(mpState.timer);
  
  mpState.listeners.forEach(({ ref, event, callback }) => {
    ref.off(event, callback);
  });
  mpState.listeners = [];
  
  showOnly(multiplayerResult);

  const myScore = mpState.isHost ? room.host.score : room.guest.score;
  const opScore = mpState.isHost ? room.guest.score : room.host.score;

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

  updateMpStats(myScore, opScore);
  saveDetailedMatchHistory(room, myScore, opScore).then(() => {
    resetMpState();
  });
}

/**
 * Save detailed match history
 */
async function saveDetailedMatchHistory(room, myScore, opScore) {
  if (!currentFirebaseUser) return;
  
  try {
    const questions = [];
    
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
    
    await database.ref('users/' + currentFirebaseUser.uid + '/matchHistory').push(matchData);
    console.log('Match history saved');
  } catch (error) {
    console.error('Error saving match history:', error);
  }
}

/**
 * Update multiplayer stats
 */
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

/**
 * Handle room deleted
 */
function handleRoomDeleted() {
  toast('Match ended');
  cleanupMultiplayer();
  showOnly(homeScreen);
}

/**
 * Cleanup multiplayer
 */
export function cleanupMultiplayer(deleteRoom = true) {
  clearInterval(mpState.timer);

  mpState.listeners.forEach(({ ref, event, callback }) => {
    ref.off(event, callback);
  });

  if (deleteRoom && mpState.roomRef && mpState.isHost) {
    mpState.roomRef.remove();
  }

  resetMpState();
}

/**
 * Leave multiplayer
 */
export function leaveMp() {
  if (mpState.roomRef) {
    mpState.roomRef.update({ status: 'abandoned' });
  }
  cleanupMultiplayer();
  showOnly(homeScreen);
}

/**
 * Show match found screen
 */
export function showMatchFound() {
  const mpMatchFound = document.getElementById('mpMatchFound');
  showOnly(mpMatchFound);

  document.getElementById('mpYourName').textContent = 
    currentUserData?.nickname || currentUserData?.username || 'You';
  document.getElementById('mpOpponentName').textContent = 
    mpState.opponent?.name || 'Opponent';
}
