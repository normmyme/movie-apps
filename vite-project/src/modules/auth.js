// Auth logic
// Перенесите сюда функции и переменные, связанные с авторизацией, регистрацией, logout

// ===== FIREBASE AUTH FUNCTIONS =====
export async function registerWithFirebase(auth, database, email, password, username, birthdate, country, firstName, lastName) {
  try {
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    const user = userCredential.user;

    // Save user data to database
    await database.ref('users/' + user.uid).set({
      username: username,
      firstName: firstName || '',
      lastName: lastName || '',
      email: email,
      birthdate: birthdate,
      country: country || '',
      createdAt: Date.now(),
      nickname: username,
      bestStreak: 0,
      totalScore: 0,
      gamesPlayed: 0,
      avatarUrl: null
    });

    return user;
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function loginWithFirebase(auth, email, password) {
  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    return userCredential.user;
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function logoutFromFirebase(auth, userPresenceRef) {
  try {
    // Remove presence
    if (userPresenceRef) {
      await userPresenceRef.remove();
    }
    await auth.signOut();
  } catch (error) {
    console.error('Logout error:', error);
  }
}

// Listen for auth state changes
export function setupAuthStateListener(auth, database, showLoader, hideLoader, showOnly, homeScreen, authScreen, renderHome, setupUserPresence, setupChatListeners, setupGameInvitesListener, setupFriendRequestsBadgeListener, initializeMessaging, requestNotificationPermission, setupForegroundMessaging) {
  auth.onAuthStateChanged(async (user) => {
    console.log('Auth state changed. User:', user);
    if (user) {
      // currentFirebaseUser = user;
      try {
        const snapshot = await database.ref('users/' + user.uid).once('value');
        // currentUserData = snapshot.val();
        console.log('User data loaded');
        // setupUserPresence(user.uid);
        // setupChatListeners();
        // setupGameInvitesListener();
        // setupFriendRequestsBadgeListener();
        // await initializeMessaging();
        // await requestNotificationPermission();
        // setupForegroundMessaging();
        showOnly(homeScreen);
        renderHome();
      } catch (error) {
        console.error('Error loading user data:', error);
        alert('Failed to load user data: ' + error.message);
      }
      hideLoader();
    } else {
      console.log('User not authenticated, showing auth screen');
      // currentFirebaseUser = null;
      // currentUserData = null;
      showOnly(authScreen);
      hideLoader();
    }
  });
}
