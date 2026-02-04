// Achievements Module
import { currentUserData } from '../state/index.js';

/**
 * Achievement definitions
 */
export const ACHIEVEMENTS = [
  { 
    id: "first_win", 
    name: "First Victory", 
    desc: "Complete your first quiz", 
    icon: "🏆", 
    check: u => u.gamesPlayed >= 1 
  },
  { 
    id: "streak_5", 
    name: "Hot Streak", 
    desc: "Get 5 correct in a row", 
    icon: "🔥", 
    check: u => u.bestStreak >= 5 
  },
  { 
    id: "streak_10", 
    name: "Unstoppable", 
    desc: "Get 10 correct in a row", 
    icon: "⚡", 
    check: u => u.bestStreak >= 10 
  },
  { 
    id: "games_10", 
    name: "Dedicated", 
    desc: "Play 10 games", 
    icon: "🎮", 
    check: u => u.gamesPlayed >= 10 
  },
  { 
    id: "games_50", 
    name: "Champion", 
    desc: "Play 50 games", 
    icon: "👑", 
    check: u => u.gamesPlayed >= 50 
  },
  { 
    id: "score_100", 
    name: "Century", 
    desc: "Score 100+ points total", 
    icon: "💯", 
    check: u => u.totalScore >= 100 
  },
  { 
    id: "perfect", 
    name: "Perfect Game", 
    desc: "Complete without mistakes", 
    icon: "💎", 
    check: u => u.perfectGames >= 1 
  }
];

/**
 * Build achievements list in UI
 */
export function buildAchievements() {
  const achList = document.getElementById("achList");
  const achUnlocked = document.getElementById("achUnlocked");
  const achTotal = document.getElementById("achTotal");
  
  if (!achList || !currentUserData) return;
  
  achList.innerHTML = "";
  let unlocked = 0;
  
  ACHIEVEMENTS.forEach(ach => {
    const earned = ach.check(currentUserData);
    if (earned) unlocked++;
    
    const div = document.createElement("div");
    div.className = `ach-item ${earned ? 'unlocked' : 'locked'}`;
    div.innerHTML = `
      <div class="ach-ico">
        <i class="bx ${earned ? 'bxs-star' : 'bx-lock-alt'}"></i>
      </div>
      <div class="ach-main">
        <div class="ach-name">${ach.name}</div>
        <div class="ach-desc">${ach.desc}</div>
      </div>
    `;
    achList.appendChild(div);
  });
  
  if (achUnlocked) achUnlocked.textContent = unlocked;
  if (achTotal) achTotal.textContent = ACHIEVEMENTS.length;
}

/**
 * Check if user has earned a specific achievement
 */
export function hasAchievement(achievementId) {
  if (!currentUserData) return false;
  const ach = ACHIEVEMENTS.find(a => a.id === achievementId);
  return ach ? ach.check(currentUserData) : false;
}

/**
 * Get user's unlocked achievements count
 */
export function getUnlockedCount() {
  if (!currentUserData) return 0;
  return ACHIEVEMENTS.filter(ach => ach.check(currentUserData)).length;
}

/**
 * Get all achievements with their status
 */
export function getAchievementsWithStatus() {
  return ACHIEVEMENTS.map(ach => ({
    ...ach,
    unlocked: currentUserData ? ach.check(currentUserData) : false
  }));
}
