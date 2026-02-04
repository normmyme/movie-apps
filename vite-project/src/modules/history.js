// Game History Module
import { database } from '../firebase/config.js';
import { currentFirebaseUser, currentUserData } from '../state/index.js';
import { escapeHtml, DEFAULT_AVATAR } from '../utils/helpers.js';

/**
 * Show game history modal
 */
export async function showGameHistory() {
  const modal = document.getElementById('gameHistoryModal');
  const list = document.getElementById('gameHistoryList');
  if (!modal || !list || !currentFirebaseUser) return;
  
  // Load game history from Firebase
  try {
    const historyRef = database.ref('users/' + currentFirebaseUser.uid + '/matchHistory');
    const snapshot = await historyRef.orderByChild('timestamp').limitToLast(30).once('value');
    const matches = [];
    snapshot.forEach(child => {
      matches.push({ id: child.key, ...child.val() });
    });
    matches.reverse(); // Newest first
    
    const totalGames = currentUserData?.gamesPlayed || 0;
    const wins = currentUserData?.multiplayerWins || 0;
    const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;
    
    // Update stats
    document.getElementById('historyTotalGames').textContent = totalGames;
    document.getElementById('historyWins').textContent = wins;
    document.getElementById('historyWinRate').textContent = winRate + '%';
    
    // Render games list
    if (matches.length === 0) {
      list.innerHTML = `
        <div class="history-empty">
          <i class="bx bxs-game"></i>
          <p>No games yet</p>
          <span>Play 1v1 games to see your match history!</span>
        </div>
      `;
    } else {
      list.innerHTML = '';
      
      for (const match of matches) {
        const item = document.createElement('div');
        const isWin = match.result === 'win';
        const isDraw = match.result === 'draw';
        
        let className = 'history-item clickable';
        let icon = '';
        let resultText = '';
        
        if (isDraw) {
          className += ' draw';
          icon = 'bxs-minus-circle';
          resultText = 'Draw';
        } else if (isWin) {
          className += ' win';
          icon = 'bxs-trophy';
          resultText = 'Victory';
        } else {
          className += ' loss';
          icon = 'bxs-sad';
          resultText = 'Defeat';
        }
        
        const date = match.timestamp ? new Date(match.timestamp) : new Date();
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        
        const opponentName = match.opponentName || 'Player';
        const myScore = match.myScore || 0;
        const opponentScore = match.opponentScore || 0;
        
        item.className = className;
        item.innerHTML = `
          <div class="history-icon">
            <i class="bx ${icon}"></i>
          </div>
          <div class="history-info">
            <div class="history-title">vs ${escapeHtml(opponentName)}</div>
            <div class="history-subtitle">${dateStr}</div>
          </div>
          <div class="history-score">
            <div class="history-score-value">${myScore} : ${opponentScore}</div>
            <div class="history-score-label">${resultText}</div>
          </div>
          <div class="history-arrow">
            <i class="bx bx-chevron-right"></i>
          </div>
        `;
        
        // Add click handler
        item.addEventListener('click', () => showMatchDetails(match));
        
        list.appendChild(item);
      }
    }
    
    modal.classList.remove('hidden');
  } catch (error) {
    console.error('Error loading game history:', error);
    list.innerHTML = `
      <div class="history-empty">
        <i class="bx bxs-error"></i>
        <p>Error loading history</p>
        <span>Please try again</span>
      </div>
    `;
    modal.classList.remove('hidden');
  }
}

/**
 * Close game history modal
 */
export function closeGameHistory() {
  const modal = document.getElementById('gameHistoryModal');
  if (modal) modal.classList.add('hidden');
}

/**
 * Show detailed match info
 */
export async function showMatchDetails(match) {
  const modal = document.getElementById('matchDetailsModal');
  if (!modal) return;
  
  const myName = currentUserData?.username || 'You';
  const opponentName = match.opponentName || 'Player';
  const myScore = match.myScore || 0;
  const opponentScore = match.opponentScore || 0;
  const isWin = match.result === 'win';
  const isDraw = match.result === 'draw';
  
  const myAvatar = match.myAvatar || currentUserData?.avatarUrl || DEFAULT_AVATAR;
  
  // Try to load opponent avatar if not saved
  let opponentAvatar = match.opponentAvatar;
  if (!opponentAvatar && match.opponentId) {
    try {
      const opponentSnapshot = await database.ref('users/' + match.opponentId + '/avatarUrl').once('value');
      opponentAvatar = opponentSnapshot.val();
    } catch (e) {
      console.log('Could not load opponent avatar');
    }
  }
  opponentAvatar = opponentAvatar || DEFAULT_AVATAR;
  
  let resultClass = isDraw ? 'winner' : (isWin ? 'winner' : 'loser');
  let opponentClass = isDraw ? 'winner' : (isWin ? 'loser' : 'winner');
  
  // Build header
  const headerHtml = `
    <div class="match-players">
      <div class="match-player ${resultClass}">
        <img src="${myAvatar}" class="match-player-avatar" alt="" onerror="this.src='${DEFAULT_AVATAR}'">
        <div class="match-player-name">${escapeHtml(myName)}</div>
        <div class="match-player-score">${myScore}</div>
      </div>
      <div class="match-vs">VS</div>
      <div class="match-player ${opponentClass}">
        <img src="${opponentAvatar}" class="match-player-avatar" alt="" onerror="this.src='${DEFAULT_AVATAR}'">
        <div class="match-player-name">${escapeHtml(opponentName)}</div>
        <div class="match-player-score">${opponentScore}</div>
      </div>
    </div>
  `;
  
  const headerElement = document.querySelector('.match-header');
  if (headerElement) headerElement.innerHTML = headerHtml;
  
  // Build questions list
  const questionsContainer = document.querySelector('.match-questions');
  const questions = match.questions || [];
  
  if (questionsContainer) {
    if (questions.length === 0) {
      questionsContainer.innerHTML = `
        <div class="no-questions">
          <p>Question details not available</p>
        </div>
      `;
    } else {
      let questionsHtml = '';
      
      questions.forEach((q, index) => {
        const myAnswer = q.myAnswer || 'No answer';
        const opponentAnswer = q.opponentAnswer || 'No answer';
        const correctAnswer = q.correctAnswer || '';
        const myCorrect = q.myCorrect ? 'correct' : 'wrong';
        const opponentCorrect = q.opponentCorrect ? 'correct' : 'wrong';
        
        questionsHtml += `
          <div class="match-question-item">
            <div class="match-question-number">Question ${index + 1}</div>
            <div class="match-question-text">${escapeHtml(q.question || 'Question')}</div>
            <div class="match-correct-answer">
              <i class="bx bxs-check-circle"></i> Correct answer: ${escapeHtml(correctAnswer)}
            </div>
            <div class="match-answers">
              <div class="match-answer ${myCorrect}">
                <div class="match-answer-player">${escapeHtml(myName)}</div>
                <div class="match-answer-text">${escapeHtml(myAnswer)}</div>
                <div class="match-answer-icon">
                  <i class="bx ${q.myCorrect ? 'bxs-check-circle' : 'bxs-x-circle'}"></i>
                </div>
              </div>
              <div class="match-answer ${opponentCorrect}">
                <div class="match-answer-player">${escapeHtml(opponentName)}</div>
                <div class="match-answer-text">${escapeHtml(opponentAnswer)}</div>
                <div class="match-answer-icon">
                  <i class="bx ${q.opponentCorrect ? 'bxs-check-circle' : 'bxs-x-circle'}"></i>
                </div>
              </div>
            </div>
          </div>
        `;
      });
      
      questionsContainer.innerHTML = questionsHtml;
    }
  }
  
  modal.classList.remove('hidden');
}

/**
 * Close match details modal
 */
export function closeMatchDetails() {
  const modal = document.getElementById('matchDetailsModal');
  if (modal) modal.classList.add('hidden');
}

/**
 * Save match history to Firebase
 */
export async function saveMatchHistory(matchData) {
  if (!currentFirebaseUser) return;
  
  try {
    const historyRef = database.ref('users/' + currentFirebaseUser.uid + '/matchHistory');
    await historyRef.push({
      ...matchData,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    console.log('Match history saved successfully');
  } catch (error) {
    console.error('Error saving match history:', error);
  }
}

/**
 * Save solo game to history
 */
export async function saveGameToHistory(gameData) {
  if (!currentFirebaseUser) return;
  
  try {
    const historyRef = database.ref('users/' + currentFirebaseUser.uid + '/gameHistory');
    await historyRef.push(gameData);
  } catch (error) {
    console.error('Error saving game history:', error);
  }
}

// Make functions globally available for onclick handlers
window.showGameHistory = showGameHistory;
window.closeGameHistory = closeGameHistory;
window.closeMatchDetails = closeMatchDetails;
