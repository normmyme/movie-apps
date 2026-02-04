import './style/style.css';
import { firebaseConfig, VAPID_KEY, initFirebase } from './modules/firebase.js';
import { showLoader, hideLoader } from './modules/loader.js';
import { setupAuthStateListener } from './modules/auth.js';
import { showOnly, renderHome } from './modules/utils.js';

// ===== FIREBASE ИНИЦИАЛИЗАЦИЯ =====
console.log('VITE CHECK', import.meta.env.MODE);
const { auth: firebaseAuth, database } = initFirebase(firebase);

// ===== LOADER =====
showLoader();

// ===== UI ELEMENTS =====
const multiplayerLobby = document.getElementById('multiplayerLobby');
const multiplayerGame = document.getElementById('multiplayerGame');
const multiplayerResult = document.getElementById('multiplayerResult');

// ===== SCREENS =====
const authScreen = document.getElementById('authScreen');
const homeScreen = document.getElementById('homeScreen');

// ===== ИНИЦИАЛИЗАЦИЯ АВТОРИЗАЦИИ =====
setupAuthStateListener(
  firebaseAuth,
  database,
  showLoader,
  hideLoader,
  showOnly,
  homeScreen,
  authScreen,
  renderHome,
  () => { /* setupUserPresence */ },
  () => { /* setupChatListeners */ },
  () => { /* setupGameInvitesListener */ },
  () => { /* setupFriendRequestsBadgeListener */ },
  () => { /* initializeMessaging */ },
  () => { /* requestNotificationPermission */ },
  () => { /* setupForegroundMessaging */ }
);