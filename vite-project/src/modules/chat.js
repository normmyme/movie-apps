// Chat Module
import { database } from '../firebase/config.js';
import { 
  currentFirebaseUser, currentUserData, 
  chatMessagesRef, onlineUsersRef,
  setChatMessagesRef, setOnlineUsersRef 
} from '../state/index.js';
import { escapeHtml, DEFAULT_AVATAR } from '../utils/helpers.js';
import { toast } from '../utils/helpers.js';
import { showOnly } from '../ui/navigation.js';

// User data cache for chat
const userDataCache = {};
let chatListenersSetup = false;

/**
 * Setup chat listeners (online count, etc.)
 */
export function setupChatListeners() {
  if (chatListenersSetup) return;

  setChatMessagesRef(database.ref('chat/messages').limitToLast(50));
  setOnlineUsersRef(database.ref('presence'));

  // Listen for online users count
  onlineUsersRef.on('value', (snapshot) => {
    const count = snapshot.numChildren();
    const onlineCountEl = document.getElementById('onlineCount');
    if (onlineCountEl) {
      onlineCountEl.textContent = count + ' online';
    }
  });

  chatListenersSetup = true;
}

/**
 * Start listening for new chat messages
 */
export function startChatMessageListener() {
  if (!chatMessagesRef) return;

  // Clear existing messages from UI
  const messagesContainer = document.getElementById('chatMessages');
  if (messagesContainer) {
    messagesContainer.innerHTML = '';
  }

  // Remove previous listener
  chatMessagesRef.off('child_added');

  let initialLoadComplete = false;
  const loadedMessageIds = new Set();

  // First, load all existing messages with 'value' event
  chatMessagesRef.once('value', (snapshot) => {
    console.log('Loading existing messages:', snapshot.numChildren());
    
    if (!snapshot.exists()) {
      // Show empty state
      if (messagesContainer) {
        messagesContainer.innerHTML = '<div class="chat-empty">No messages yet. Say hi! 👋</div>';
      }
    } else {
      snapshot.forEach((child) => {
        const message = child.val();
        const messageId = `${message.userId}-${message.timestamp}`;
        loadedMessageIds.add(messageId);
        displayChatMessage(message);
      });
      
      // Scroll to bottom after loading
      if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }
    }
    
    initialLoadComplete = true;
    console.log('Initial load complete, loaded:', loadedMessageIds.size);
  });

  // Then listen for new messages
  chatMessagesRef.on('child_added', (snapshot) => {
    // Skip if initial load not complete (we already loaded with 'value')
    if (!initialLoadComplete) return;
    
    const message = snapshot.val();
    const messageId = `${message.userId}-${message.timestamp}`;
    
    // Skip if already loaded
    if (loadedMessageIds.has(messageId)) return;
    
    loadedMessageIds.add(messageId);
    displayChatMessage(message);

    // Show notification if chat is hidden and message is from another user
    const chatScreen = document.getElementById('chatScreen');
    if (chatScreen?.classList.contains('hidden') && message.userId !== currentFirebaseUser?.uid) {
      updateChatBadge();
      showNotificationForMessage(message);
    }
    
    // Scroll to bottom for new messages
    if (messagesContainer) {
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
  });
}

/**
 * Get user data with caching
 */
async function getCachedUserData(userId) {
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

/**
 * Clear user cache
 */
export function clearUserCache(userId) {
  delete userDataCache[userId];
}

/**
 * Display a chat message
 */
export async function displayChatMessage(message) {
  const messagesContainer = document.getElementById('chatMessages');
  if (!messagesContainer) {
    console.log('No messages container found');
    return;
  }

  console.log('Displaying message:', message);

  // Remove empty state if present
  const emptyState = messagesContainer.querySelector('.chat-empty');
  if (emptyState) emptyState.remove();

  // Check for duplicate
  const messageId = `msg-${message.userId}-${message.timestamp}`;
  if (messagesContainer.querySelector(`[data-message-id="${messageId}"]`)) {
    console.log('Message already exists, skipping');
    return;
  }

  // Get user data for avatar and name
  const userData = await getCachedUserData(message.userId);
  const displayName = userData?.nickname || userData?.username || message.username || 'Anonymous';
  const avatarUrl = userData?.avatarUrl || message.avatarUrl;

  const messageDiv = document.createElement('div');
  const isOwnMessage = message.userId === currentFirebaseUser?.uid;
  messageDiv.className = `chat-msg ${isOwnMessage ? 'msg-own' : 'msg-other'}`;
  messageDiv.setAttribute('data-message-id', messageId);

  const timeStr = new Date(message.timestamp).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  const avatarSrc = avatarUrl || DEFAULT_AVATAR;
  const statusIndicator = isOwnMessage ? getStatusIndicator(message) : '';
  const escapedName = escapeHtml(displayName);

  if (isOwnMessage) {
    messageDiv.innerHTML = `
      <div class="msg-content-own">
        <div class="msg-bubble-own">
          <p class="msg-text">${escapeHtml(message.text)}</p>
          <div class="msg-meta">
            <span class="msg-time">${timeStr}</span>
            ${statusIndicator}
          </div>
        </div>
      </div>
      <div class="msg-avatar" data-user-id="${message.userId}">
        <img src="${avatarSrc}" alt="${escapedName}" onerror="this.src='${DEFAULT_AVATAR}'">
      </div>
    `;
  } else {
    messageDiv.innerHTML = `
      <div class="msg-avatar" data-user-id="${message.userId}">
        <img src="${avatarSrc}" alt="${escapedName}" onerror="this.src='${DEFAULT_AVATAR}'">
      </div>
      <div class="msg-content">
        <span class="msg-author">${escapedName}</span>
        <div class="msg-bubble">
          <p class="msg-text">${escapeHtml(message.text)}</p>
          <span class="msg-time">${timeStr}</span>
        </div>
      </div>
    `;
  }

  // Add click handler for avatar
  const avatarEl = messageDiv.querySelector('.msg-avatar');
  if (avatarEl) {
    avatarEl.style.cursor = 'pointer';
    avatarEl.addEventListener('click', () => openUserProfile(message.userId));
  }

  messagesContainer.appendChild(messageDiv);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;

  console.log('Message displayed successfully');
}

/**
 * Send a chat message
 */
export async function sendChatMessage(text) {
  if (!text.trim() || !currentFirebaseUser) {
    console.log('Cannot send: empty text or no user');
    return;
  }

  try {
    const displayName = currentUserData?.nickname || currentUserData?.username || 'Anonymous';

    const messageData = {
      text: text.trim(),
      username: displayName,
      userId: currentFirebaseUser.uid,
      avatarUrl: currentUserData?.avatarUrl || null,
      timestamp: Date.now(),
      status: 'sent',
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

/**
 * Get message status indicator HTML
 */
function getStatusIndicator(message) {
  const readBy = message.readBy || {};
  const readCount = Object.keys(readBy).filter(uid => uid !== message.userId).length;

  if (readCount > 0) {
    return `<span class="msg-status read" title="Seen">
      <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
        <path d="M1 5L5 9L14 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M5 5L9 9L14 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
      </svg>
    </span>`;
  } else {
    return `<span class="msg-status sent" title="Sent">
      <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
        <path d="M1 5L4.5 8.5L11 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    </span>`;
  }
}

/**
 * Mark messages as read
 */
export function markMessagesAsRead() {
  if (!chatMessagesRef || !currentFirebaseUser) return;

  chatMessagesRef.once('value', (snapshot) => {
    snapshot.forEach((child) => {
      if (child.val().userId !== currentFirebaseUser.uid) {
        const path = `chat/messages/${child.key}/readBy/${currentFirebaseUser.uid}`;
        database.ref(path).set(Date.now());
      }
    });
  });
}

/**
 * Update chat badge
 */
export function updateChatBadge(increment = true) {
  const badge = document.getElementById('chatBadge');
  if (!badge) return;

  if (increment) {
    const current = parseInt(badge.textContent) || 0;
    badge.textContent = current + 1;
    badge.classList.remove('hidden');
  }
}

/**
 * Clear chat badge
 */
export function clearChatBadge() {
  const badge = document.getElementById('chatBadge');
  if (badge) {
    badge.textContent = '';
    badge.classList.add('hidden');
  }
}

/**
 * Show notification for new message
 */
function showNotificationForMessage(message) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (document.hasFocus()) return;

  const notification = new Notification(message.username || 'New Message', {
    body: message.text,
    icon: message.avatarUrl || '/images/icons/logo-192.png',
    tag: 'chat-message',
    renotify: true
  });

  notification.onclick = () => {
    window.focus();
    openChatScreen();
    notification.close();
  };

  setTimeout(() => notification.close(), 5000);
}

/**
 * Open chat screen
 */
export function openChatScreen() {
  console.log('Opening chat screen...');
  const chatScreen = document.getElementById('chatScreen');
  showOnly(chatScreen);
  loadChatMessages();
  markMessagesAsRead();
  clearChatBadge();
}

/**
 * Load chat messages
 */
function loadChatMessages() {
  const messagesContainer = document.getElementById('chatMessages');
  if (!messagesContainer) return;

  // Clear and show loading state
  messagesContainer.innerHTML = `
    <div class="chat-loading">
      <div class="chat-loading-spinner"></div>
      <p>Loading messages...</p>
    </div>
  `;

  // Start listening for messages
  startChatMessageListener();
}

/**
 * Clear all chat messages (admin only)
 */
export async function clearChatMessages() {
  if (!currentFirebaseUser) {
    alert('You must be logged in');
    return;
  }

  if (!confirm('Delete all messages? This cannot be undone.')) return;

  try {
    await database.ref('chat/messages').remove();
    
    const messagesContainer = document.getElementById('chatMessages');
    if (messagesContainer) {
      messagesContainer.innerHTML = `
        <div class="chat-empty">
          <i class="bx bx-message-rounded-dots"></i>
          <p>No messages yet</p>
          <span>Be the first to say hello!</span>
        </div>
      `;
    }
    
    toast('Chat cleared');
  } catch (error) {
    console.error('Error clearing chat:', error);
    toast('Failed to clear chat');
  }
}

/**
 * Open user profile from chat
 */
export async function openUserProfile(userId) {
  // This will be implemented in profile module
  // For now, just log
  console.log('Opening profile for user:', userId);
}

/**
 * Show chat screen and start listening for messages
 */
export function showChatScreen() {
  const chatScreen = document.getElementById('chatScreen');
  if (chatScreen) {
    showOnly(chatScreen);
    startChatMessageListener();
    
    // Clear badge
    const badge = document.querySelector('.chat-badge');
    if (badge) badge.classList.add('hidden');
    
    // Focus input
    const chatInput = document.getElementById('chatInput');
    if (chatInput) chatInput.focus();
  }
}
