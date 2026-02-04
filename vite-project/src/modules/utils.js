// Utils
// Вспомогательные функции, которые используются в разных частях приложения

// Show only specific screen
export function showOnly(screenToShow) {
  const screens = [
    document.getElementById('authScreen'),
    document.getElementById('homeScreen'),
    document.getElementById('levelScreen'),
    document.getElementById('quizScreen'),
    document.getElementById('leaderboardScreen'),
    document.getElementById('chatScreen'),
    document.getElementById('multiplayerLobby'),
    document.getElementById('multiplayerGame'),
    document.getElementById('multiplayerResult')
  ];

  screens.forEach(screen => {
    if (screen) {
      if (screen === screenToShow) {
        screen.classList.remove('hidden');
      } else {
        screen.classList.add('hidden');
      }
    }
  });
}

// Shuffle array utility
export function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Toast notification
export function toast(message) {
  // Simple alert for now
  alert(message);
}

// Render home screen
export function renderHome() {
  // Placeholder
  console.log('Rendering home screen');
}
