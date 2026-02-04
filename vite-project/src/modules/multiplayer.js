// Multiplayer state and system
export const mpState = {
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

export const MP_QUESTIONS_COUNT = 10;
export const MP_TIME_PER_QUESTION = 15;

export async function createRoom(database, currentFirebaseUser, currentUserData, prepareMultiplayerQuestions, setupRoomListeners) {
  const roomRef = database.ref('multiplayer/rooms').push();
  mpState.roomId = roomRef.key;
  mpState.isHost = true;
  mpState.roomRef = roomRef;

  // Prepare questions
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

  // Listen for guest joining
  setupRoomListeners();
}

// Join existing room
export async function joinRoom(database, roomId, currentFirebaseUser, currentUserData, toast, start1v1) {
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
export function prepareMultiplayerQuestions(DB, shuffleArray) {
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
export function setupRoomListeners() {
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
export async function handleRoomUpdate(room) {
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
      startMultiplayerGame();
      break;

    case 'finished':
      showMultiplayerResult(room);
      break;

    case 'abandoned':
      handleRoomAbandoned();
      break;
  }
}

// Handle room deleted
export function handleRoomDeleted() {
  toast('Room was deleted');
  cleanupMultiplayer();
  showOnly(homeScreen);
}

// Handle room abandoned
export function handleRoomAbandoned() {
  toast('Opponent left the game');
  cleanupMultiplayer();
  showOnly(homeScreen);
}

// Update lobby UI
export function updateLobbyUI(status, data) {
  const lobby = document.getElementById('multiplayerLobby');
  if (!lobby) return;

  // Implementation depends on UI structure
}

// Start countdown
export async function startCountdown() {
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
export function updateLobbyUI(state, data) {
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
export function renderMpQuestion() {
  const q = mpState.questions[mpState.currentQ];
  if (!q) return;

  // Reset answer state for new question
  mpState.answered = false;
  mpState.opponentAnswered = false;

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
    'You';
  document.getElementById('mpGameOpponentName').textContent = 
    mpState.opponent?.name || 'Opponent';

  // Reset opponent status
  updateOpponentStatus();
}

// Update opponent status
export function updateOpponentStatus() {
  const statusEl = document.getElementById('mpOpponentStatus');
  if (statusEl) {
    statusEl.textContent = mpState.opponentAnswered ? 'Answered' : 'Thinking...';
  }
}

// Update score display
export function updateScoreDisplay() {
  document.getElementById('mpYourScore').textContent = mpState.myScore;
  document.getElementById('mpOpponentScore').textContent = mpState.opponentScore;
}

// Select multiplayer answer
export async function selectMpAnswer(answerIndex) {
  if (mpState.answered) return;

  mpState.answered = true;
  const q = mpState.questions[mpState.currentQ];
  const correct = answerIndex === q.correct;
  
  if (correct) mpState.myScore++;
  
  // Save answer
  mpState.myAnswers[mpState.currentQ] = {
    answerText: q.options[answerIndex],
    correct: correct
  };

  // Update UI
  const buttons = document.querySelectorAll('#mpAnswers .ans');
  buttons.forEach((btn, i) => {
    if (i === answerIndex) {
      btn.classList.add(correct ? 'correct' : 'wrong');
    } else if (i === q.correct) {
      btn.classList.add('correct');
    }
  });

  // Update DB
  const myRole = mpState.isHost ? 'host' : 'guest';
  await mpState.roomRef.child(myRole).update({
    answered: true,
    score: mpState.myScore,
    lastAnswer: {
      questionIndex: mpState.currentQ,
      answerText: q.options[answerIndex],
      correct: correct
    }
  });

  updateScoreDisplay();

  // Check if both answered
  checkBothAnswered();
}

// Check if both players answered
export async function checkBothAnswered() {
  if (!mpState.answered || !mpState.opponentAnswered) return;

  // Wait a bit to show answers
  await new Promise(r => setTimeout(r, 2000));

  // Move to next question or finish
  if (mpState.currentQ >= MP_QUESTIONS_COUNT - 1) {
    // Game finished
    await mpState.roomRef.update({ status: 'finished' });
  } else {
    // Next question
    const nextQ = mpState.currentQ + 1;
    await mpState.roomRef.update({
      status: 'nextQuestion',
      currentQuestion: nextQ
    });
  }
}

// Start multiplayer timer
export function startMpTimer() {
  mpState.timeLeft = MP_TIME_PER_QUESTION;
  updateMpTimerDisplay();

  mpState.timer = setInterval(() => {
    mpState.timeLeft--;
    updateMpTimerDisplay();

    if (mpState.timeLeft <= 0) {
      clearInterval(mpState.timer);
      // Auto-submit wrong answer if not answered
      if (!mpState.answered) {
        selectMpAnswer(-1); // Wrong answer
      }
    }
  }, 1000);
}

// Update timer display
export function updateMpTimerDisplay() {
  const timerEl = document.getElementById('mpTimer');
  if (timerEl) {
    timerEl.textContent = mpState.timeLeft;
    timerEl.classList.toggle('warning', mpState.timeLeft <= 5);
  }
}

// Show multiplayer result
export function showMpResult(room) {
  showOnly(multiplayerResult);

  const myScore = mpState.isHost ? room.host.score : room.guest.score;
  const opponentScore = mpState.isHost ? room.guest.score : room.host.score;
  const won = myScore > opponentScore;
  const draw = myScore === opponentScore;

  document.getElementById('mpResultTitle').textContent = 
    won ? 'You Won!' : draw ? 'Draw!' : 'You Lost!';
  
  document.getElementById('mpFinalYourScore').textContent = myScore;
  document.getElementById('mpFinalOpponentScore').textContent = opponentScore;

  // Show detailed results
  renderMpDetailedResults();
}

// Render detailed multiplayer results
export function renderMpDetailedResults() {
  const container = document.getElementById('mpDetailedResults');
  container.innerHTML = '';

  mpState.questions.forEach((q, i) => {
    const div = document.createElement('div');
    div.className = 'mp-result-item';

    const myAnswer = mpState.myAnswers[i];
    const oppAnswer = mpState.opponentAnswers[i];

    div.innerHTML = `
      <div class="mp-result-q">${q.q}</div>
      <div class="mp-result-answers">
        <div class="mp-your-answer ${myAnswer?.correct ? 'correct' : 'wrong'}">
          You: ${myAnswer?.answerText || 'No answer'}
        </div>
        <div class="mp-opp-answer ${oppAnswer?.correct ? 'correct' : 'wrong'}">
          ${mpState.opponent?.name || 'Opponent'}: ${oppAnswer?.answerText || 'No answer'}
        </div>
      </div>
    `;

    container.appendChild(div);
  });
}

// Cleanup multiplayer
export function cleanupMultiplayer() {
  if (mpState.timer) {
    clearInterval(mpState.timer);
  }

  // Remove listeners
  mpState.listeners.forEach(({ ref, event, callback }) => {
    ref.off(event, callback);
  });
  mpState.listeners = [];

  // Reset state
  Object.assign(mpState, {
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
    myAnswers: [],
    opponentAnswers: []
  });
}
