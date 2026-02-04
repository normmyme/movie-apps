// Global Application State

// User state
export let currentFirebaseUser = null;
export let currentUserData = null;

// Chat state
export let chatMessagesRef = null;
export let onlineUsersRef = null;
export let userPresenceRef = null;

// Notifications
export let notificationsEnabled = false;
export let messaging = null;

// Multiplayer state
export let mpState = {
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

// Friends state
export let friendsListeners = [];
export let currentInvite = null;
export let inviteTimeout = null;
export let gameInvitesListenerRef = null;
export let friendRequestsListenerRef = null;
export let friendsCountListenerRef = null;
export let cachedFriends = {};
export let cachedFriendRequests = {};

// Quiz state
export let quizState = {
  currentQuestion: null,
  questionIndex: 0,
  score: 0,
  streak: 0,
  timer: null,
  timeLeft: 15,
  hintUsed: false,
  locked: false,
  history: []
};

// Current question (for single-player quiz)
export let currentQ = null;

// Quiz object (for single-player quiz)
export let quiz = {
  pool: [],
  qIndex: 0,
  timer: null,
  timeLeft: 15,
  locked: false,
  hintUsed: false,
  streak: 0,
  lives: 3
};

// Quiz database
export let DB = {};

// Game settings
export let currentCategory = 'actors_photo';
export let selectedLevel = null;
export let quizMode = 'easy';

// Constants
export const MP_QUESTIONS_COUNT = 10;
export const MP_TIME_PER_QUESTION = 15;

// State setters (to allow modification from other modules)
export function setCurrentFirebaseUser(user) {
  currentFirebaseUser = user;
}

export function setCurrentUserData(data) {
  currentUserData = data;
}

export function setChatMessagesRef(ref) {
  chatMessagesRef = ref;
}

export function setOnlineUsersRef(ref) {
  onlineUsersRef = ref;
}

export function setUserPresenceRef(ref) {
  userPresenceRef = ref;
}

export function setNotificationsEnabled(enabled) {
  notificationsEnabled = enabled;
}

export function setMessaging(msg) {
  messaging = msg;
}

export function setDB(data) {
  DB = data;
}

export function setCurrentCategory(category) {
  currentCategory = category;
}

export function setSelectedLevel(level) {
  selectedLevel = level;
}

export function setQuizMode(mode) {
  quizMode = mode;
}

export function setCurrentInvite(invite) {
  currentInvite = invite;
}

export function setInviteTimeout(timeout) {
  inviteTimeout = timeout;
}

export function setCachedFriends(friends) {
  cachedFriends = friends;
}

export function setCachedFriendRequests(requests) {
  cachedFriendRequests = requests;
}

export function resetMpState() {
  mpState.roomId = null;
  mpState.isHost = false;
  mpState.opponent = null;
  mpState.questions = [];
  mpState.currentQ = 0;
  mpState.myScore = 0;
  mpState.opponentScore = 0;
  mpState.timer = null;
  mpState.timeLeft = 15;
  mpState.answered = false;
  mpState.opponentAnswered = false;
  mpState.roomRef = null;
  mpState.listeners = [];
  mpState.myAnswers = [];
  mpState.opponentAnswers = [];
}

export function resetQuizState() {
  quizState.currentQuestion = null;
  quizState.questionIndex = 0;
  quizState.score = 0;
  quizState.streak = 0;
  quizState.timer = null;
  quizState.timeLeft = 15;
  quizState.hintUsed = false;
  quizState.locked = false;
  quizState.history = [];
}

export function setCurrentQ(q) {
  currentQ = q;
}

export function setQuiz(newQuiz) {
  Object.assign(quiz, newQuiz);
}
