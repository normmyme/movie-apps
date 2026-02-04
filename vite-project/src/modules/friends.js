// Friends Module
import { database } from '../firebase/config.js';
import { 
  currentFirebaseUser, currentUserData, 
  cachedFriends, cachedFriendRequests,
  setCachedFriends, setCachedFriendRequests,
  setCurrentInvite, setInviteTimeout,
  currentInvite, inviteTimeout, mpState
} from '../state/index.js';
import { escapeHtml, formatTimeAgo, DEFAULT_AVATAR, toast } from '../utils/helpers.js';
import { showOnly } from '../ui/navigation.js';
import { createRoom, setupRoomListeners, showMatchFound } from './multiplayer.js';

// Listener references
let gameInvitesListenerRef = null;
let friendRequestsListenerRef = null;
let friendsCountListenerRef = null;

/**
 * Setup game invites listener
 */
export function setupGameInvitesListener() {
  if (!currentFirebaseUser) return;
  
  if (gameInvitesListenerRef) {
    gameInvitesListenerRef.off();
  }
  
  const userId = currentFirebaseUser.uid;
  gameInvitesListenerRef = database.ref('gameInvites/' + userId);
  
  gameInvitesListenerRef.on('child_added', (snapshot) => {
    const invite = snapshot.val();
    console.log('Game invite received:', invite);
    if (invite && invite.status === 'pending') {
      showGameInvite(invite, snapshot.key);
    }
  });
}

/**
 * Setup friend requests badge listener
 */
export function setupFriendRequestsBadgeListener() {
  if (!currentFirebaseUser) return;
  
  const userId = currentFirebaseUser.uid;
  
  if (friendRequestsListenerRef) friendRequestsListenerRef.off();
  friendRequestsListenerRef = database.ref('friendRequests/' + userId);
  friendRequestsListenerRef.on('value', (snapshot) => {
    const requests = snapshot.val() || {};
    setCachedFriendRequests(requests);
    const count = Object.keys(requests).length;
    updateFriendRequestBadge(count);
    updateProfileFriendRequests();
  });
  
  if (friendsCountListenerRef) friendsCountListenerRef.off();
  friendsCountListenerRef = database.ref('friends/' + userId);
  friendsCountListenerRef.on('value', (snapshot) => {
    const friends = snapshot.val() || {};
    setCachedFriends(friends);
    const count = Object.keys(friends).length;
    updateFriendsCount(count);
  });
}

/**
 * Update friend request badge
 */
function updateFriendRequestBadge(count) {
  const badge = document.getElementById('friendRequestBadge');
  if (badge) {
    if (count > 0) {
      badge.textContent = count > 9 ? '9+' : count;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
}

/**
 * Update friends count in profile
 */
function updateFriendsCount(count) {
  const countEl = document.getElementById('displayFriendsCount');
  if (countEl) {
    countEl.textContent = count;
  }
}

/**
 * Update profile friend requests section
 */
async function updateProfileFriendRequests() {
  const container = document.getElementById('profileFriendRequests');
  const list = document.getElementById('profileRequestsList');
  if (!container || !list) return;
  
  const requestIds = Object.keys(cachedFriendRequests);
  
  if (requestIds.length === 0) {
    container.classList.add('hidden');
    return;
  }
  
  container.classList.remove('hidden');
  list.innerHTML = '';
  
  for (const fromId of requestIds) {
    const request = cachedFriendRequests[fromId];
    const userSnap = await database.ref('users/' + fromId).once('value');
    const userData = userSnap.val();
    
    if (!userData) continue;
    
    const item = document.createElement('div');
    item.className = 'profile-request-item';
    item.innerHTML = `
      <img src="${userData.avatarUrl || DEFAULT_AVATAR}" class="profile-request-avatar" alt="Avatar">
      <div class="profile-request-info">
        <div class="profile-request-name">${escapeHtml(userData.nickname || userData.username || 'Player')}</div>
        <div class="profile-request-time">${formatTimeAgo(request.timestamp)}</div>
      </div>
      <div class="profile-request-actions">
        <button class="profile-request-btn accept" onclick="window.acceptFriendRequest('${fromId}')">
          <i class="bx bx-check"></i>
        </button>
        <button class="profile-request-btn decline" onclick="window.declineFriendRequest('${fromId}')">
          <i class="bx bx-x"></i>
        </button>
      </div>
    `;
    list.appendChild(item);
  }
}

/**
 * Send friend request
 */
export async function sendFriendRequest(targetUserId, targetName) {
  if (!currentFirebaseUser) return;

  try {
    await database.ref('friendRequests/' + targetUserId + '/' + currentFirebaseUser.uid).set({
      name: currentUserData?.nickname || currentUserData?.username || 'Player',
      avatarUrl: currentUserData?.avatarUrl || null,
      timestamp: Date.now()
    });
    toast('Friend request sent!');
  } catch (error) {
    console.error('Error sending friend request:', error);
    toast('Failed to send request');
  }
}

/**
 * Accept friend request
 */
export async function acceptFriendRequest(requesterId) {
  if (!currentFirebaseUser) return;

  try {
    const reqSnapshot = await database.ref('friendRequests/' + currentFirebaseUser.uid + '/' + requesterId).once('value');
    const reqData = reqSnapshot.val();

    if (!reqData) return;

    // Add to both friends lists
    await database.ref('friends/' + currentFirebaseUser.uid + '/' + requesterId).set({
      name: reqData.name,
      avatarUrl: reqData.avatarUrl,
      addedAt: Date.now()
    });

    await database.ref('friends/' + requesterId + '/' + currentFirebaseUser.uid).set({
      name: currentUserData?.nickname || currentUserData?.username || 'Player',
      avatarUrl: currentUserData?.avatarUrl || null,
      addedAt: Date.now()
    });

    // Remove request
    await database.ref('friendRequests/' + currentFirebaseUser.uid + '/' + requesterId).remove();

    toast('Friend added!');
  } catch (error) {
    console.error('Error accepting friend request:', error);
    toast('Failed to accept request');
  }
}

/**
 * Decline friend request
 */
export async function declineFriendRequest(requesterId) {
  if (!currentFirebaseUser) return;

  try {
    await database.ref('friendRequests/' + currentFirebaseUser.uid + '/' + requesterId).remove();
    toast('Request declined');
  } catch (error) {
    console.error('Error declining request:', error);
  }
}

/**
 * Remove friend
 */
export async function removeFriend(friendId) {
  if (!currentFirebaseUser) return;
  if (!confirm('Remove this friend?')) return;

  try {
    await database.ref('friends/' + currentFirebaseUser.uid + '/' + friendId).remove();
    await database.ref('friends/' + friendId + '/' + currentFirebaseUser.uid).remove();
    toast('Friend removed');
  } catch (error) {
    console.error('Error removing friend:', error);
  }
}

/**
 * Invite friend to game
 */
export async function inviteFriendToGame(friendId, friendName) {
  if (!currentFirebaseUser) return;

  const waitingModal = document.getElementById('waitingModal');
  document.getElementById('waitingForName').textContent = friendName;
  waitingModal.classList.remove('hidden');

  try {
    const inviteRef = database.ref('gameInvites/' + friendId).push();
    setCurrentInvite({
      id: inviteRef.key,
      friendId: friendId,
      friendName: friendName
    });

    await inviteRef.set({
      from: currentFirebaseUser.uid,
      fromName: currentUserData?.nickname || currentUserData?.username || 'Player',
      fromAvatar: currentUserData?.avatarUrl || null,
      status: 'pending',
      timestamp: Date.now()
    });

    inviteRef.on('value', (snapshot) => {
      const invite = snapshot.val();
      if (!invite) {
        waitingModal.classList.add('hidden');
        toast('Invite declined');
        setCurrentInvite(null);
      } else if (invite.status === 'accepted') {
        waitingModal.classList.add('hidden');
        inviteRef.off();
        startGameWithFriend(friendId, friendName, invite.roomId);
      }
    });

    const timeout = setTimeout(() => {
      if (currentInvite) {
        inviteRef.remove();
        waitingModal.classList.add('hidden');
        toast('Invite expired');
        setCurrentInvite(null);
      }
    }, 30000);
    
    setInviteTimeout(timeout);

  } catch (error) {
    console.error('Error sending invite:', error);
    waitingModal.classList.add('hidden');
    toast('Failed to send invite');
  }
}

/**
 * Cancel waiting for friend
 */
export function cancelWaiting() {
  const waitingModal = document.getElementById('waitingModal');
  waitingModal.classList.add('hidden');

  if (currentInvite) {
    database.ref('gameInvites/' + currentInvite.friendId + '/' + currentInvite.id).remove();
    setCurrentInvite(null);
  }

  if (inviteTimeout) {
    clearTimeout(inviteTimeout);
    setInviteTimeout(null);
  }
}

/**
 * Show game invite
 */
function showGameInvite(invite, inviteKey) {
  const modal = document.getElementById('gameInviteModal');
  document.getElementById('inviterName').textContent = invite.fromName;

  setCurrentInvite({
    key: inviteKey,
    from: invite.from,
    fromName: invite.fromName,
    category: invite.category
  });

  modal.classList.remove('hidden');

  const timerBar = document.getElementById('inviteTimerBar');
  timerBar.style.width = '100%';
  setTimeout(() => {
    timerBar.style.width = '0%';
    timerBar.style.transition = 'width 30s linear';
  }, 100);

  const timeout = setTimeout(() => {
    declineGameInvite();
  }, 30000);
  
  setInviteTimeout(timeout);
}

/**
 * Accept game invite
 */
export async function acceptGameInvite() {
  if (!currentInvite) return;

  const modal = document.getElementById('gameInviteModal');
  modal.classList.add('hidden');

  if (inviteTimeout) {
    clearTimeout(inviteTimeout);
    setInviteTimeout(null);
  }

  try {
    const roomRef = database.ref('multiplayer/rooms').push();
    const questions = [];

    await roomRef.set({
      host: {
        id: currentInvite.from,
        name: currentInvite.fromName,
        avatar: null,
        score: 0,
        answered: false
      },
      guest: {
        id: currentFirebaseUser.uid,
        name: currentUserData?.nickname || currentUserData?.username || 'Player',
        avatar: currentUserData?.avatarUrl || null,
        score: 0,
        answered: false
      },
      status: 'matched',
      questions: questions,
      currentQuestion: 0,
      createdAt: Date.now()
    });

    await database.ref('gameInvites/' + currentFirebaseUser.uid + '/' + currentInvite.key).update({
      status: 'accepted',
      roomId: roomRef.key
    });

    mpState.roomId = roomRef.key;
    mpState.isHost = false;
    mpState.roomRef = roomRef;
    mpState.questions = questions;
    mpState.opponent = {
      id: currentInvite.from,
      name: currentInvite.fromName
    };

    showMatchFound();
    setupRoomListeners();

  } catch (error) {
    console.error('Error accepting invite:', error);
    toast('Failed to join game');
  }

  setCurrentInvite(null);
}

/**
 * Decline game invite
 */
export function declineGameInvite() {
  const modal = document.getElementById('gameInviteModal');
  modal.classList.add('hidden');

  if (inviteTimeout) {
    clearTimeout(inviteTimeout);
    setInviteTimeout(null);
  }

  if (currentInvite) {
    database.ref('gameInvites/' + currentFirebaseUser.uid + '/' + currentInvite.key).remove();
    setCurrentInvite(null);
  }
}

/**
 * Start game with friend
 */
function startGameWithFriend(friendId, friendName, roomId) {
  mpState.roomId = roomId;
  mpState.isHost = true;
  mpState.roomRef = database.ref('multiplayer/rooms/' + roomId);
  mpState.opponent = { id: friendId, name: friendName };

  mpState.roomRef.once('value').then(snapshot => {
    const room = snapshot.val();
    if (room) {
      mpState.questions = room.questions;
      showMatchFound();
      setupRoomListeners();
      setTimeout(() => startCountdown(), 1500);
    }
  });
}

/**
 * Show friends list modal
 */
export async function showFriendsListModal() {
  const modal = document.getElementById('friendsListModal');
  const list = document.getElementById('profileFriendsModalList');
  if (!modal || !list) return;
  
  const friendIds = Object.keys(cachedFriends);
  
  if (friendIds.length === 0) {
    list.innerHTML = `
      <div class="friends-empty">
        <i class="bx bxs-user-x"></i>
        <p>No friends yet</p>
      </div>
    `;
  } else {
    list.innerHTML = '';
    
    for (const friendId of friendIds) {
      const [userSnap, presenceSnap] = await Promise.all([
        database.ref('users/' + friendId).once('value'),
        database.ref('presence/' + friendId).once('value')
      ]);
      
      const userData = userSnap.val();
      const isOnline = presenceSnap.exists();
      
      if (!userData) continue;
      
      const item = document.createElement('div');
      item.className = 'friend-modal-item';
      
      item.innerHTML = `
        <img src="${userData.avatarUrl || DEFAULT_AVATAR}" class="friend-modal-avatar" alt="Avatar">
        <div class="friend-modal-info">
          <div class="friend-modal-name">${escapeHtml(userData.nickname || userData.username || 'Player')}</div>
          <div class="friend-modal-status ${isOnline ? 'online' : ''}">
            <i class="bx bxs-circle"></i>
            ${isOnline ? 'Online' : 'Offline'}
          </div>
        </div>
      `;
      list.appendChild(item);
    }
  }
  
  modal.classList.remove('hidden');
}

/**
 * Close friends list modal
 */
export function closeFriendsListModal() {
  const modal = document.getElementById('friendsListModal');
  if (modal) modal.classList.add('hidden');
}

// Make functions available globally for onclick handlers
window.acceptFriendRequest = acceptFriendRequest;
window.declineFriendRequest = declineFriendRequest;
