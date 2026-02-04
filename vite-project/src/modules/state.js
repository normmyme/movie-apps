// Global state placeholder
// Переменные для хранения состояния пользователя, чата, уведомлений и т.д.
export let currentFirebaseUser = null;
export let currentUserData = null;
export let chatMessagesRef = null;
export let onlineUsersRef = null;
export let userPresenceRef = null;
export let notificationsEnabled = false;
export let messaging = null;

// Дополнительные глобальные переменные из оригинального main.js
export let auth = null;
export let database = null;
export let multiplayerLobby = null;
export let multiplayerGame = null;
export let multiplayerResult = null;
// ... добавьте остальные по мере необходимости
