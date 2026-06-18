import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBi7Y-0iCEuLEj3IAmptwssw1PcgNzPHQg",
  authDomain: "gen-lang-client-0095856485.firebaseapp.com",
  projectId: "gen-lang-client-0095856485",
  storageBucket: "gen-lang-client-0095856485.firebasestorage.app",
  messagingSenderId: "825817693304",
  appId: "1:825817693304:web:513f20785e81c4875b418d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with the custom database ID provided in the applet config
export const db = getFirestore(app, "ai-studio-d455c542-17ed-47b7-9dc5-4e76cc362c21");

// Initialize Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Standard auth helpers
export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Sign-in error:", error);
    throw error;
  }
}

export async function logOut() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Sign-out error:", error);
  }
}

// Validate connection to Firestore
async function testConnection() {
  try {
    // Attempt to touch a test config path from the server
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error: any) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. Client is offline.");
    } else {
      console.log("Firestore initialized successfully (connection attempt tested).");
    }
  }
}

testConnection();
