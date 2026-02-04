// Profile Module
import { database } from '../firebase/config.js';
import { 
  currentFirebaseUser, currentUserData,
  setCurrentUserData
} from '../state/index.js';
import { toast, escapeHtml, getCountryFlag, DEFAULT_AVATAR } from '../utils/helpers.js';
import { ACHIEVEMENTS } from './achievements.js';

// Country names for display
const countryNames = {
  'US': 'United States', 'GB': 'United Kingdom', 'DE': 'Germany', 'FR': 'France',
  'IT': 'Italy', 'ES': 'Spain', 'JP': 'Japan', 'KR': 'South Korea', 'CN': 'China',
  'BR': 'Brazil', 'IN': 'India', 'AU': 'Australia', 'CA': 'Canada', 'UA': 'Ukraine',
  'PL': 'Poland', 'TR': 'Turkey', 'KZ': 'Kazakhstan', 'BY': 'Belarus', 'UZ': 'Uzbekistan', 'KG': 'Kyrgyzstan'
};

/**
 * Get country name from code
 */
export function getCountryName(countryCode) {
  return countryNames[countryCode] || countryCode;
}

/**
 * Format birthday date
 */
export function formatBirthday(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Open profile panel
 */
export function openProfile() {
  if (!currentUserData) return;
  
  const profileOverlay = document.getElementById('profileOverlay');
  const profilePanel = document.getElementById('profileSidePanel');
  
  // Get elements
  const fullName = document.getElementById("displayFullName");
  const nickname = document.getElementById("displayNickname");
  const countryFlag = document.getElementById("displayCountryFlag");
  const countryName = document.getElementById("displayCountryName");
  const birthday = document.getElementById("displayBirthday");
  const streak = document.getElementById("displayBestStreak");
  const totalScore = document.getElementById("displayTotalScore");
  const gamesPlayed = document.getElementById("displayGamesPlayed");
  const nicknameInput = document.getElementById("nicknameInput");
  const avatar = document.getElementById("profileAvatar");
  const achievementsCount = document.getElementById("displayAchievementsCount");
  const achievementsList = document.getElementById("profileAchievementsList");
  
  // Set values
  const firstName = currentUserData.firstName || '';
  const lastName = currentUserData.lastName || '';
  if (fullName) fullName.textContent = `${firstName} ${lastName}`.trim() || currentUserData.nickname || 'Guest';
  if (nickname) nickname.textContent = currentUserData.nickname || currentUserData.username || 'guest';
  if (countryFlag) countryFlag.innerHTML = getCountryFlag(currentUserData.country);
  if (countryName) countryName.textContent = getCountryName(currentUserData.country);
  if (birthday) birthday.textContent = formatBirthday(currentUserData.birthdate);
  if (streak) streak.textContent = currentUserData.bestStreak || 0;
  if (totalScore) totalScore.textContent = currentUserData.totalScore || 0;
  if (gamesPlayed) gamesPlayed.textContent = currentUserData.gamesPlayed || 0;
  if (nicknameInput) nicknameInput.value = currentUserData.nickname || currentUserData.username || '';
  if (avatar && currentUserData.avatarUrl) avatar.src = currentUserData.avatarUrl;
  
  // Build achievements list
  if (achievementsList && ACHIEVEMENTS) {
    achievementsList.innerHTML = '';
    let unlocked = 0;
    ACHIEVEMENTS.forEach(ach => {
      const isUnlocked = ach.check(currentUserData);
      if (isUnlocked) unlocked++;
      const badge = document.createElement('div');
      badge.className = `achievement-badge ${isUnlocked ? 'unlocked' : ''}`;
      badge.title = ach.name;
      badge.textContent = ach.icon;
      achievementsList.appendChild(badge);
    });
    if (achievementsCount) achievementsCount.textContent = `${unlocked}/${ACHIEVEMENTS.length}`;
  }
  
  if (profileOverlay) profileOverlay.classList.remove("hidden");
  setTimeout(() => {
    if (profilePanel) profilePanel.classList.add("active");
  }, 10);
}

/**
 * Close profile panel
 */
export function closeProfile() {
  const profileOverlay = document.getElementById('profileOverlay');
  const profilePanel = document.getElementById('profileSidePanel');
  
  if (profilePanel) profilePanel.classList.remove("active");
  setTimeout(() => {
    if (profileOverlay) profileOverlay.classList.add("hidden");
  }, 400);
}

/**
 * Save profile changes
 */
export async function saveProfile() {
  if (!currentFirebaseUser || !currentUserData) {
    toast("Please login first");
    return;
  }
  
  const firstName = document.getElementById("editFirstName")?.value.trim();
  const lastName = document.getElementById("editLastName")?.value.trim();
  const nickname = document.getElementById("editNickname")?.value.trim();
  const country = document.getElementById("editCountry")?.value;
  
  if (!nickname) {
    toast("Please enter a nickname");
    return;
  }
  
  try {
    await database.ref('users/' + currentFirebaseUser.uid).update({
      firstName: firstName || '',
      lastName: lastName || '',
      nickname: nickname,
      country: country || currentUserData.country
    });
    
    const snapshot = await database.ref('users/' + currentFirebaseUser.uid).once('value');
    setCurrentUserData(snapshot.val());
    
    toast("Profile Saved!");
    closeEditProfileModal();
    openProfile(); // Refresh profile view
  } catch (error) {
    toast("Error saving profile");
    console.error(error);
  }
}

/**
 * Open edit profile modal
 */
export function openEditProfileModal() {
  const modal = document.getElementById("editProfileModal");
  if (!modal || !currentUserData) return;
  
  // Fill form with current data
  const firstName = document.getElementById("editFirstName");
  const lastName = document.getElementById("editLastName");
  const nickname = document.getElementById("editNickname");
  const country = document.getElementById("editCountry");
  
  if (firstName) firstName.value = currentUserData.firstName || '';
  if (lastName) lastName.value = currentUserData.lastName || '';
  if (nickname) nickname.value = currentUserData.nickname || currentUserData.username || '';
  if (country) country.value = currentUserData.country || '';
  
  modal.classList.remove("hidden");
}

/**
 * Close edit profile modal
 */
export function closeEditProfileModal() {
  const modal = document.getElementById("editProfileModal");
  if (modal) modal.classList.add("hidden");
}

/**
 * Handle avatar file selection
 */
export async function onAvatarPicked(file) {
  if (!file || !currentFirebaseUser) return;
  
  const reader = new FileReader();
  reader.onload = async (e) => {
    const result = e.target.result;
    
    const imgAvatar = document.getElementById("profileAvatar");
    if (imgAvatar) imgAvatar.src = result;
    
    await database.ref('users/' + currentFirebaseUser.uid).update({
      avatarUrl: result
    });
    
    const snapshot = await database.ref('users/' + currentFirebaseUser.uid).once('value');
    setCurrentUserData(snapshot.val());
  };
  reader.readAsDataURL(file);
}

/**
 * View another user's profile modal
 */
export async function showUserProfileModal(userId) {
  const modal = document.getElementById('userProfileModal');
  if (!modal) return;
  
  try {
    const snapshot = await database.ref('users/' + userId).once('value');
    const userData = snapshot.val();
    
    if (!userData) {
      toast('User not found');
      return;
    }
    
    // Populate modal
    const avatar = modal.querySelector('.user-profile-avatar');
    const name = modal.querySelector('.user-profile-name');
    const stats = modal.querySelector('.user-profile-stats');
    
    if (avatar) avatar.src = userData.avatarUrl || DEFAULT_AVATAR;
    if (name) name.textContent = userData.nickname || userData.username || 'Player';
    if (stats) {
      stats.innerHTML = `
        <div class="stat-item">
          <div class="stat-value">${userData.totalScore || 0}</div>
          <div class="stat-label">Total Score</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${userData.gamesPlayed || 0}</div>
          <div class="stat-label">Games Played</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${userData.bestStreak || 0}</div>
          <div class="stat-label">Best Streak</div>
        </div>
      `;
    }
    
    modal.classList.remove('hidden');
  } catch (error) {
    console.error('Error loading user profile:', error);
    toast('Error loading profile');
  }
}

/**
 * Close user profile modal
 */
export function closeUserProfileModal() {
  const modal = document.getElementById('userProfileModal');
  if (modal) modal.classList.add('hidden');
}

// Make functions globally available for onclick handlers
window.openProfile = openProfile;
window.closeProfile = closeProfile;
window.saveProfile = saveProfile;
window.openEditProfileModal = openEditProfileModal;
window.closeEditProfileModal = closeEditProfileModal;
