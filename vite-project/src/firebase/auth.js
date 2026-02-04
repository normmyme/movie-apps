// Firebase Authentication Module
import { auth, database } from './config.js';
import { 
  currentFirebaseUser, currentUserData, userPresenceRef,
  setCurrentFirebaseUser, setCurrentUserData, setUserPresenceRef 
} from '../state/index.js';
import { showLoader, hideLoader } from '../ui/loader.js';
import { showOnly } from '../ui/navigation.js';
import { toast } from '../utils/helpers.js';

/**
 * Register new user with Firebase
 */
export async function registerWithFirebase(email, password, username, birthdate, country, firstName, lastName) {
  try {
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    const user = userCredential.user;

    // Create user profile in database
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

/**
 * Login user with Firebase
 */
export async function loginWithFirebase(email, password) {
  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    return userCredential.user;
  } catch (error) {
    throw new Error(error.message);
  }
}

/**
 * Logout user from Firebase
 */
export async function logoutFromFirebase() {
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

/**
 * Setup user presence tracking
 */
export function setupUserPresence(userId) {
  const presenceRef = database.ref('presence/' + userId);
  setUserPresenceRef(presenceRef);

  // Monitor connection state
  database.ref('.info/connected').on('value', (snapshot) => {
    if (snapshot.val() === true) {
      presenceRef.set({
        online: true,
        username: currentUserData?.username || 'Anonymous',
        lastSeen: Date.now()
      });

      // Remove presence on disconnect
      presenceRef.onDisconnect().remove();
    }
  });
}

/**
 * Setup auth state listener
 */
export function setupAuthListener(callbacks) {
  const { onLogin, onLogout } = callbacks;

  auth.onAuthStateChanged(async (user) => {
    console.log('Auth state changed. User:', user);
    
    if (user) {
      setCurrentFirebaseUser(user);
      
      try {
        const snapshot = await database.ref('users/' + user.uid).once('value');
        const userData = snapshot.val();
        setCurrentUserData(userData);
        console.log('User data loaded:', userData);

        // Setup presence
        setupUserPresence(user.uid);

        // Call login callback
        if (onLogin) {
          await onLogin(user, userData);
        }
      } catch (error) {
        console.error('Error loading user data:', error);
        alert('Failed to load user data: ' + error.message);
      }
      
      hideLoader();
    } else {
      console.log('User not authenticated, showing auth screen');
      setCurrentFirebaseUser(null);
      setCurrentUserData(null);
      
      if (onLogout) {
        onLogout();
      }
      
      hideLoader();
    }
  });
}

/**
 * Update user profile in database
 */
export async function updateUserProfile(updates) {
  if (!currentFirebaseUser) {
    throw new Error('User not authenticated');
  }

  try {
    await database.ref('users/' + currentFirebaseUser.uid).update(updates);
    
    // Update local cache
    const currentData = currentUserData || {};
    setCurrentUserData({ ...currentData, ...updates });
    
    return true;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
}

/**
 * Upload avatar and update profile
 */
export async function uploadAvatar(file) {
  if (!currentFirebaseUser || !file) return null;

  try {
    // Convert to base64 for storage (since we're using Realtime Database)
    // For production, use Firebase Storage instead
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const dataUrl = e.target.result;
          
          // Resize image if too large
          const resized = await resizeImage(dataUrl, 200, 200);
          
          await updateUserProfile({ avatarUrl: resized });
          resolve(resized);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  } catch (error) {
    console.error('Error uploading avatar:', error);
    throw error;
  }
}

/**
 * Resize image to specified dimensions
 */
function resizeImage(dataUrl, maxWidth, maxHeight) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;

      if (width > height) {
        if (width > maxWidth) {
          height = height * (maxWidth / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = width * (maxHeight / height);
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.src = dataUrl;
  });
}
