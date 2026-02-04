// Firebase configuration and initialization
export const firebaseConfig = {
  apiKey: "AIzaSyBioRAij6OlwcL1Uz1UYQnvoFtAs_g4lLw",
  authDomain: "movie-quiz-c7919.firebaseapp.com",
  databaseURL: "https://movie-quiz-c7919-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "movie-quiz-c7919",
  storageBucket: "movie-quiz-c7919.firebasestorage.app",
  messagingSenderId: "927652239463",
  appId: "1:927652239463:web:5600357409449920245cc2",
  measurementId: "G-PK1N7DPY85"
};

// VAPID key from Firebase Console
export const VAPID_KEY = 'BGDUwBJjDFCs43ncfqi3jHEt1q5bP-C2Hbnij9twmpuRJ-oYrCeb5atHH0JEZAb36fl4IikWSNJWOYMior2eMFI';

export function initFirebase(firebase) {
  firebase.initializeApp(firebaseConfig);
  return {
    auth: firebase.auth(),
    database: firebase.database()
  };
}

