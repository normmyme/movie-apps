import './style/style.css';
import { firebaseConfig, initFirebase } from './modules/firebase.js';
import { showLoader, hideLoader } from './modules/loader.js';
import { mpState, MP_QUESTIONS_COUNT, MP_TIME_PER_QUESTION, createRoom } from './modules/multiplayer.js';
import * as state from './modules/state.js';
import * as auth from './modules/auth.js';
import * as chat from './modules/chat.js';
import * as utils from './modules/utils.js';

// ===== FIREBASE ИНИЦИАЛИЗАЦИЯ =====
console.log('VITE CHECK', import.meta.env.MODE);
const { auth: firebaseAuth, database } = initFirebase(firebase);

// ===== LOADER =====
showLoader();

// ...инициализация и запуск приложения, остальная логика теперь в модулях...