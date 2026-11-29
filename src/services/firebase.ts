import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  serverTimestamp 
} from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

// Official Vedic Wisdom Firebase configuration provided by client
export const firebaseConfig = {
  apiKey: "AIzaSyAhLyD9nGt9Fl-nBv9JwWZn6nmA23xhZEg",
  authDomain: "geminiastro-b043e.firebaseapp.com",
  projectId: "geminiastro-b043e",
  storageBucket: "geminiastro-b043e.firebasestorage.app",
  messagingSenderId: "239984509173",
  appId: "1:239984509173:web:995dcb2d73dc61d87a45bc",
  measurementId: "G-QB2CSPC0Z4"
};

// Initialize Firebase App instance safely (prevent duplicate app creation)
export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(firebaseApp);

// Initialize Firestore
export const db = getFirestore(firebaseApp);

// Configure Google Auth Provider with prompt: 'select_account'
export const googleProvider = new GoogleAuthProvider();
// Yah line har baar 'Choose an account' ki screen laati hai:
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Initialize Analytics if supported in the browser
export let analytics: any = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(firebaseApp);
    }
  }).catch(() => {
    // Analytics initialization failed or not supported in this environment
  });
}

/**
 * Triggers Google Sign In popup using Firebase Auth.
 * Instantiates a fresh GoogleAuthProvider with prompt: 'select_account'
 * so Google always shows the 'Choose an account' screen every single time.
 */
export async function signInWithGoogleFirebase(): Promise<FirebaseUser> {
  const provider = new GoogleAuthProvider();
  // Har baar 'Choose an account' pop-up screen aayegi:
  provider.setCustomParameters({
    prompt: 'select_account'
  });
  provider.addScope('email');
  provider.addScope('profile');
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

/**
 * Signs out the current user from Firebase Auth
 */
export async function logoutFromFirebase(): Promise<void> {
  await signOut(auth);
}

/**
 * Subscribes to Firebase Auth state changes
 */
export function onFirebaseAuthStateChanged(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Save user generated Vastu Report to Firestore
 */
export async function saveVastuReportToFirestore(uid: string, reportData: any): Promise<string> {
  try {
    const userReportsRef = collection(db, 'users', uid, 'reports');
    const docRef = await addDoc(userReportsRef, {
      ...reportData,
      createdAt: serverTimestamp(),
      savedAtClient: new Date().toISOString()
    });
    return docRef.id;
  } catch (err) {
    console.warn('Firestore report save error, persisting to local storage:', err);
    // Fallback to localStorage
    const localKey = `vw_saved_reports_${uid}`;
    const existing = JSON.parse(localStorage.getItem(localKey) || '[]');
    const newRecord = { ...reportData, id: 'local_' + Date.now(), savedAtClient: new Date().toISOString() };
    existing.unshift(newRecord);
    localStorage.setItem(localKey, JSON.stringify(existing));
    return newRecord.id;
  }
}

/**
 * Retrieve user's saved Vastu Reports from Firestore (with localStorage fallback)
 */
export async function getUserSavedReports(uid: string): Promise<any[]> {
  try {
    const userReportsRef = collection(db, 'users', uid, 'reports');
    const q = query(userReportsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const reports: any[] = [];
    snapshot.forEach(doc => {
      reports.push({ id: doc.id, ...doc.data() });
    });
    if (reports.length > 0) return reports;
  } catch (err) {
    console.warn('Firestore fetch error, reading local fallback:', err);
  }
  const localKey = `vw_saved_reports_${uid}`;
  return JSON.parse(localStorage.getItem(localKey) || '[]');
}

export type { FirebaseUser };
