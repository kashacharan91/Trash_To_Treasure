import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDRLjgJgNTZd9c2jlyo7ObnZNQ2Lbweohk",
  authDomain: "plastic-e3b93.firebaseapp.com",
  projectId: "plastic-e3b93",
  storageBucket: "plastic-e3b93.firebasestorage.app",
  messagingSenderId: "817603735793",
  appId: "1:817603735793:web:33e481e37c443d8c63f950"
};

// Initialize Firebase only if API key is present
let app;
let auth = null;
let googleProvider = null;

if (firebaseConfig.apiKey) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
  } catch (error) {
    console.error("Firebase initialization failed:", error);
  }
} else {
  console.warn("Firebase configuration is missing. Authentication features will be disabled.");
}

export { auth, googleProvider };
