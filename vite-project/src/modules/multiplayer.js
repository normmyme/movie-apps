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

// Добавьте остальные функции multiplayer из main.js: joinRoom, setupRoomListeners, prepareMultiplayerQuestions и т.д.
