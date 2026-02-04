// Main Entry Point - Movie Quiz Application
import './style.css';

// Firebase Configuration
import { auth, database } from './firebase/config.js';

// State Management
import {
  currentFirebaseUser, currentUserData, mpState, quiz, DB, selectedLevel,
  setCurrentFirebaseUser, setCurrentUserData, setDB, setSelectedLevel, setCurrentCategory,
  quizMode, setQuizMode
} from './state/index.js';

// UI Modules
import { showLoader, hideLoader } from './ui/loader.js';
import { showOnly, initNavigation } from './ui/navigation.js';

// Utility Helpers
import { toast, escapeHtml } from './utils/helpers.js';

// Feature Modules
import { 
  registerWithFirebase, 
  loginWithFirebase, 
  logoutFromFirebase,
  setupAuthListener,
  setupUserPresence
} from './firebase/auth.js';

import { 
  setupChatListeners, 
  sendChatMessage, 
  clearChatMessages,
  showChatScreen
} from './modules/chat.js';

import {
  start1v1,
  cleanupMultiplayer,
  prepareMultiplayerQuestions
} from './modules/multiplayer.js';

import {
  setupGameInvitesListener,
  setupFriendRequestsBadgeListener,
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  inviteFriendToGame,
  cancelWaiting,
  acceptGameInvite,
  declineGameInvite,
  showFriendsListModal,
  closeFriendsListModal
} from './modules/friends.js';

import {
  startQuiz,
  nextQuestion,
  checkAnswer,
  useHint
} from './modules/quiz.js';

import {
  openProfile,
  closeProfile,
  saveProfile,
  openEditProfileModal,
  closeEditProfileModal,
  onAvatarPicked,
  showUserProfileModal,
  closeUserProfileModal
} from './modules/profile.js';

import {
  showGameHistory,
  closeGameHistory,
  closeMatchDetails
} from './modules/history.js';

import { ACHIEVEMENTS, buildAchievements } from './modules/achievements.js';
import { LEVELS, renderHome } from './modules/levels.js';
import { initializeMessaging, requestNotificationPermission } from './modules/notifications.js';

// ===== LOADER CONTROL =====
showLoader();

// ===== SCREEN REFERENCES =====
const authScreen = document.getElementById("authScreen");
const homeScreen = document.getElementById("homeScreen");
const levelScreen = document.getElementById("levelScreen");
const quizScreen = document.getElementById("quizScreen");
const leaderboardScreen = document.getElementById("leaderboardScreen");
const chatScreen = document.getElementById("chatScreen");
const multiplayerLobby = document.getElementById("multiplayerLobby");
const multiplayerGame = document.getElementById("multiplayerGame");
const multiplayerResult = document.getElementById("multiplayerResult");
const profileOverlay = document.getElementById("profileOverlay");
const profilePanel = document.getElementById("profileSidePanel");

// ===== NAV SET ACTIVE =====
let navSetActive = null;

// ===== LOAD DATABASE =====
async function loadDB() {
  try {
    const res = await fetch("/data.json", { cache: 'no-cache' });
    const data = await res.json();
    setDB(data);
    console.log('DB loaded, keys:', Object.keys(data));
  } catch (err) {
    console.error("Failed to load data.json:", err);
    setDB({});
  }
}

// ===== NAVIGATION HANDLERS =====
function runNavAction(to) {
  if (!currentFirebaseUser && to !== "logout") {
    toast("Please login or register first");
    return;
  }
  
  switch (to) {
    case "home":
      showOnly(homeScreen);
      renderHome(currentUserData);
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

function updateNavigation(screenId) {
  const navItems = document.querySelectorAll('.nav-item');
  let targetIndex = -1;
  
  switch(screenId) {
    case 'homeScreen':
    case 'levelScreen':
    case 'quizScreen':
      targetIndex = 0;
      break;
    case 'leaderboardScreen':
      targetIndex = 1;
      break;
    case 'chatScreen':
      targetIndex = 2;
      break;
    case 'profileSidePanel':
      targetIndex = 3;
      break;
  }
  
  if (targetIndex >= 0 && navSetActive) {
    navSetActive(targetIndex, false);
  }
}

// ===== MODE SELECTOR =====
function setMode(mode) {
  setQuizMode(mode);
  document.getElementById("modeEasy")?.classList.toggle("active", mode === 'easy');
  document.getElementById("modeHard")?.classList.toggle("active", mode === 'hard');
}

// ===== SEARCH FRIENDS =====
async function searchFriends() {
  const input = document.getElementById('searchFriendInput');
  const query = input?.value.trim().toLowerCase();
  if (!query || query.length < 2) {
    toast('Enter at least 2 characters');
    return;
  }

  const list = document.getElementById('searchResultsList');
  if (list) list.innerHTML = '<div class="loading-search"><i class="bx bx-loader-alt bx-spin"></i> Searching...</div>';
  
  const modal = document.getElementById('searchResultsModal');
  if (modal) modal.classList.remove('hidden');

  try {
    const snapshot = await database.ref('users').once('value');
    const allUsers = snapshot.val() || {};
    const results = [];

    for (const [uid, user] of Object.entries(allUsers)) {
      if (uid === currentFirebaseUser?.uid) continue;
      
      const nickname = (user.nickname || '').toLowerCase();
      const username = (user.username || '').toLowerCase();
      
      if (nickname.includes(query) || username.includes(query)) {
        results.push({ uid, ...user });
      }
    }

    if (list) {
      if (results.length === 0) {
        list.innerHTML = '<div class="no-results"><i class="bx bx-user-x"></i><p>No users found</p></div>';
      } else {
        list.innerHTML = '';
        results.forEach(user => {
          const item = document.createElement('div');
          item.className = 'search-result-item';
          item.innerHTML = `
            <img src="${user.avatarUrl || 'data:image/svg+xml,...'}" class="search-avatar" alt="">
            <div class="search-info">
              <div class="search-name">${escapeHtml(user.nickname || user.username || 'Player')}</div>
            </div>
            <button class="add-friend-btn" data-uid="${user.uid}">
              <i class="bx bx-user-plus"></i>
            </button>
          `;
          
          item.querySelector('.add-friend-btn').addEventListener('click', () => {
            sendFriendRequest(user.uid, user.nickname || user.username);
          });
          
          list.appendChild(item);
        });
      }
    }
  } catch (error) {
    console.error('Error searching users:', error);
    if (list) {
      list.innerHTML = '<div class="no-results"><i class="bx bx-error"></i><p>Search error</p></div>';
    }
  }
}

function closeSearchResults() {
  const modal = document.getElementById('searchResultsModal');
  if (modal) modal.classList.add('hidden');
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
  
  // Game Navigation
  document.getElementById("startGame")?.addEventListener("click", () => {
    if (selectedLevel) {
      setCurrentCategory(selectedLevel.id);
      startQuiz();
    }
  });
  
  document.getElementById("start1v1")?.addEventListener("click", () => {
    if (selectedLevel) {
      setCurrentCategory(selectedLevel.id);
      start1v1();
    }
  });
  
  document.getElementById("backFromLobby")?.addEventListener("click", () => {
    cleanupMultiplayer();
    showOnly(homeScreen);
    renderHome(currentUserData);
  });
  
  document.getElementById("mpPlayAgain")?.addEventListener("click", () => {
    start1v1();
  });
  
  document.getElementById("mpBackHome")?.addEventListener("click", () => {
    showOnly(homeScreen);
    renderHome(currentUserData);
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
    setSelectedLevel(null);
    showOnly(homeScreen);
    renderHome(currentUserData);
  });
  
  document.getElementById("backFromLeaderboard")?.addEventListener("click", () => {
    showOnly(homeScreen);
  });
  
  document.getElementById("backFromChat")?.addEventListener("click", () => {
    showOnly(homeScreen);
  });
  
  document.getElementById("clearChat")?.addEventListener("click", clearChatMessages);
  
  // Chat send button and input
  const sendBtn = document.getElementById("sendMessage");
  const chatInput = document.getElementById("chatInput");
  if (sendBtn && chatInput) {
    sendBtn.addEventListener("click", () => {
      if (chatInput.value.trim()) {
        sendChatMessage(chatInput.value);
        chatInput.value = '';
      }
    });
    chatInput.addEventListener("keypress", (e) => {
      if (e.key === 'Enter' && chatInput.value.trim()) {
        sendChatMessage(chatInput.value);
        chatInput.value = '';
      }
    });
  }
  
  // User Profile Modal
  document.getElementById("closeUserProfile")?.addEventListener("click", closeUserProfileModal);
  document.getElementById("userProfileModal")?.addEventListener("click", (e) => {
    if (e.target.id === 'userProfileModal') closeUserProfileModal();
  });
  
  document.getElementById("quitQuiz")?.addEventListener("click", () => {
    if (confirm("Quit this game?")) {
      showOnly(homeScreen);
      renderHome(currentUserData);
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
  
  // Hint button
  document.getElementById("hintBtn")?.addEventListener("click", useHint);
}

// ===== FLUID NAVIGATION =====
(function initFluidNav(){
  const nav = document.getElementById("navGlass") || document.querySelector(".nav-glass");
  const indicator = document.getElementById("navIndicator");
  const items = nav ? Array.from(nav.querySelectorAll(".nav-item")) : [];
  if (!nav || !indicator || items.length === 0) return;

  let isDown = false;
  let targetX = 0;
  let currentX = 0;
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
    const ease = 0.12;
    const dx = targetX - currentX;
    currentX += dx * ease;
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

// ===== AUTH STATE LISTENER =====
auth.onAuthStateChanged(async (user) => {
  if (user) {
    setCurrentFirebaseUser(user);
    
    // Load user data
    const snapshot = await database.ref('users/' + user.uid).once('value');
    setCurrentUserData(snapshot.val());
    
    // Setup presence
    setupUserPresence();
    
    // Setup listeners
    setupChatListeners();
    setupGameInvitesListener();
    setupFriendRequestsBadgeListener();
    
    // Initialize messaging
    initializeMessaging();
    
    // Show home screen
    hideLoader();
    showOnly(homeScreen);
    renderHome(currentUserData);
    
  } else {
    setCurrentFirebaseUser(null);
    setCurrentUserData(null);
    hideLoader();
    showOnly(authScreen);
  }
});

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', async () => {
  // Loader animation
  const loaderText = document.getElementById('loaderText');
  const messages = [
    'Movie Quiz loading...',
    'Preparing movie quotes...',
    'Loading questions...',
    'Checking your knowledge...',
    'Almost ready!'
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
  
  // Wire events
  wireEvents();
  
  // Stop loader text animation when hidden
  const originalHideLoader = hideLoader;
  window.hideLoader = () => {
    clearInterval(textInterval);
    originalHideLoader();
  };
  
  // Fallback: hide loader after 10 seconds
  setTimeout(() => {
    const loaderScreen = document.getElementById('loaderScreen');
    if (loaderScreen && loaderScreen.style.display !== 'none') {
      console.warn('Firebase not responding, hiding loader');
      clearInterval(textInterval);
      hideLoader();
      showOnly(authScreen);
    }
  }, 10000);
});

// ===== GLOBAL EXPORTS =====
// Make some functions available globally for onclick handlers in HTML
window.runNavAction = runNavAction;
window.toast = toast;
