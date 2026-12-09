import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithRedirect,
  getRedirectResult,
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  doc,
  addDoc, 
  setDoc,
  deleteDoc,
  getDocs, 
  query, 
  orderBy, 
  serverTimestamp 
} from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";
import {
  enqueueOfflineOperation,
  getQueuedOfflineOperations,
  removeQueuedOfflineOperation
} from "../utils/resilientSyncAgent.ts";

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

// Initialize Analytics after first interactive paint (non-blocking for mobile LCP)
export let analytics: any = null;
if (typeof window !== 'undefined') {
  const initAnalyticsDeferred = () => {
    isSupported()
      .then((supported) => {
        if (supported) {
          analytics = getAnalytics(firebaseApp);
        }
      })
      .catch(() => {});
  };
  if ('requestIdleCallback' in window) {
    (window as any).requestIdleCallback(initAnalyticsDeferred, { timeout: 3000 });
  } else {
    globalThis.setTimeout(initAnalyticsDeferred, 2500);
  }
}

/**
 * Triggers Google Sign In popup using Firebase Auth.
 * Instantiates a fresh GoogleAuthProvider with prompt: 'select_account'
 * so Google always shows the 'Choose an account' screen every single time.
 */
export async function signInWithGoogleFirebase(): Promise<FirebaseUser> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({
    prompt: 'select_account'
  });
  provider.addScope('email');
  provider.addScope('profile');
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (err: any) {
    const code = err?.code || '';
    const isMobileUa =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(navigator.userAgent);
    const shouldRedirect =
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment' ||
      code === 'auth/cancelled-popup-request' ||
      (isMobileUa &&
        code !== 'auth/unauthorized-domain' &&
        (code === 'auth/popup-closed-by-user' ||
          code === 'auth/internal-error' ||
          code === 'auth/network-request-failed'));

    if (shouldRedirect) {
      await signInWithRedirect(auth, provider);
      throw new Error('REDIRECT_INITIATED');
    }
    throw err;
  }
}

export async function checkGoogleRedirectResult(): Promise<FirebaseUser | null> {
  try {
    const result = await getRedirectResult(auth);
    return result?.user || null;
  } catch (err) {
    console.warn('[Firebase Google Redirect Result]:', err);
    return null;
  }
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

const PENDING_SYNC_KEY = 'vw_pending_sync_reports';

async function withExponentialBackoff<T>(
  operation: () => Promise<T>,
  delaysMs = [400, 1200, 2800]
): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i <= delaysMs.length; i++) {
    try {
      return await operation();
    } catch (err) {
      lastErr = err;
      if (i < delaysMs.length) {
        await new Promise((res) => setTimeout(res, delaysMs[i]));
      }
    }
  }
  throw lastErr;
}

function sanitizeFirestoreReportPayload(reportData: any): Record<string, any> {
  // Deep strip undefined fields that throw InvalidArgument errors in Firebase SDK
  const cleaned = JSON.parse(JSON.stringify(reportData || {}));
  if (typeof cleaned.floorPlanImageUrl === 'string' && cleaned.floorPlanImageUrl.length > 480_000) {
    delete cleaned.floorPlanImageUrl;
  }
  return cleaned;
}

/**
 * Flush any offline-queued Vastu reports back to Firestore when connectivity returns.
 */
export async function flushPendingReports(uid: string): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return;
  try {
    const raw = localStorage.getItem(PENDING_SYNC_KEY);
    if (!raw) return;
    const queue: { uid: string; reportData: any }[] = JSON.parse(raw);
    if (!Array.isArray(queue) || queue.length === 0) return;

    const remaining: { uid: string; reportData: any }[] = [];
    for (const item of queue) {
      if (item.uid !== uid) {
        remaining.push(item);
        continue;
      }
      try {
        const cleaned = sanitizeFirestoreReportPayload(item.reportData);
        const reportId =
          typeof cleaned.reportId === 'string' && cleaned.reportId.length > 0
            ? cleaned.reportId
            : `vw_sync_${Date.now()}`;
        const reportDocRef = doc(db, 'users', uid, 'reports', reportId);
        await setDoc(reportDocRef, {
          ...cleaned,
          reportId,
          createdAt: serverTimestamp(),
          syncedFromOfflineQueue: true
        });
      } catch {
        remaining.push(item);
      }
    }
    localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(remaining));
  } catch {
    // ignore storage errors
  }
}

function saveReportLocally(uid: string, reportData: any, queueForCloudSync: boolean): string {
  try {
    if (queueForCloudSync) {
      const queue = JSON.parse(localStorage.getItem(PENDING_SYNC_KEY) || '[]');
      queue.push({ uid, reportData: { ...reportData, savedAtClient: new Date().toISOString() } });
      if (queue.length > 20) queue.shift();
      localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(queue));
    }

    const localKey = `vw_saved_reports_${uid}`;
    const existing = JSON.parse(localStorage.getItem(localKey) || '[]');
    const newRecord = {
      ...reportData,
      id: reportData?.reportId || 'local_' + Date.now(),
      savedAtClient: new Date().toISOString()
    };
    const filtered = existing.filter((r: any) => r?.reportId !== newRecord.reportId);
    filtered.unshift(newRecord);
    localStorage.setItem(localKey, JSON.stringify(filtered.slice(0, 30)));
    return newRecord.id;
  } catch {
    return 'local_fallback_' + Date.now();
  }
}

/**
 * Save user generated Vastu Report to Firestore with Exponential-Backoff Retry & Offline Queue
 */
export async function saveVastuReportToFirestore(uid: string, reportData: any): Promise<string> {
  // Only write to Firestore when a matching Firebase Auth session is active (per firestore.rules)
  if (!auth.currentUser || auth.currentUser.uid !== uid) {
    return saveReportLocally(uid, reportData, false);
  }

  try {
    const cleaned = sanitizeFirestoreReportPayload(reportData);
    const reportId =
      typeof cleaned?.reportId === 'string' && cleaned.reportId.length > 0
        ? cleaned.reportId
        : `vw_${Date.now()}`;
    await withExponentialBackoff(async () => {
      const reportDocRef = doc(db, 'users', uid, 'reports', reportId);
      return setDoc(reportDocRef, {
        ...cleaned,
        reportId,
        createdAt: serverTimestamp(),
        savedAtClient: new Date().toISOString()
      });
    });
    // Also flush any older queued reports opportunistically
    flushPendingReports(uid).catch(() => {});
    return reportId;
  } catch (err) {
    console.warn('Firestore report save failed after retries, queuing offline:', err);
    return saveReportLocally(uid, reportData, true);
  }
}

/**
 * Retrieve user's saved Vastu Reports from Firestore (with retry + localStorage fallback)
 */
export async function getUserSavedReports(uid: string): Promise<any[]> {
  if (auth.currentUser && auth.currentUser.uid === uid) {
    try {
      const reports = await withExponentialBackoff(async () => {
        const userReportsRef = collection(db, 'users', uid, 'reports');
        const q = query(userReportsRef, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const list: any[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() });
        });
        return list;
      });
      if (reports.length > 0) return reports;
    } catch (err) {
      console.warn('Firestore fetch error, reading local fallback:', err);
    }
  }
  try {
    const localKey = `vw_saved_reports_${uid}`;
    return JSON.parse(localStorage.getItem(localKey) || '[]');
  } catch {
    return [];
  }
}

export interface ClientLeadPayload {
  fullName: string;
  whatsappNumber: string;
  countryCode: string;
  uid: string;
  reportId: string;
  mode?: string;
  overallScore?: number;
  consent: boolean;
}

/**
 * Save verified client WhatsApp lead to Firestore /leads/{leadId}
 * Falls back to IndexedDB ResilientSyncAgent queue on temporary offline drops.
 */
export async function saveClientLeadToFirestore(payload: ClientLeadPayload): Promise<string> {
  const leadRecord = {
    fullName: payload.fullName.trim().slice(0, 120),
    whatsappNumber: payload.whatsappNumber.trim().slice(0, 22),
    countryCode: payload.countryCode.trim().slice(0, 8),
    uid: payload.uid,
    reportId: payload.reportId,
    mode: payload.mode || 'home',
    overallScore: typeof payload.overallScore === 'number' ? payload.overallScore : 0,
    consent: true,
    createdAtIso: new Date().toISOString()
  };

  if (!auth.currentUser || auth.currentUser.uid !== payload.uid) {
    const fallbackId = `lead_local_${Date.now()}`;
    try {
      const localLeads = JSON.parse(localStorage.getItem('vw_local_leads') || '[]');
      localLeads.unshift({ ...leadRecord, id: fallbackId });
      localStorage.setItem('vw_local_leads', JSON.stringify(localLeads.slice(0, 50)));
    } catch {}
    return fallbackId;
  }

  try {
    const docRef = await withExponentialBackoff(() =>
      addDoc(collection(db, 'leads'), {
        ...leadRecord,
        createdAt: serverTimestamp()
      })
    );
    return docRef.id;
  } catch {
    const fallbackId = `lead_offline_${Date.now()}`;
    await enqueueOfflineOperation({
      id: fallbackId,
      collectionPath: 'leads',
      payload: leadRecord,
      createdAt: leadRecord.createdAtIso
    });
    return fallbackId;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    getQueuedOfflineOperations()
      .then(async (ops) => {
        for (const op of ops) {
          if (op.collectionPath === 'leads') {
            try {
              await addDoc(collection(db, 'leads'), {
                ...op.payload,
                createdAt: serverTimestamp()
              });
              await removeQueuedOfflineOperation(op.id);
            } catch {
              // keep queued for next online event
            }
          }
        }
      })
      .catch(() => {});
  });
}

export type { FirebaseUser };

/**
 * Permanently erases all cloud reports stored in Firestore under /users/{uid}/reports,
 * drains any IndexedDB offline sync queue, purges localStorage & sessionStorage, and signs out.
 */
export async function deleteAllUserData(userId?: string): Promise<{ deletedCloudReports: number }> {
  let deletedCloudReports = 0;
  const activeUid = auth.currentUser?.uid || userId;

  if (auth.currentUser && activeUid && auth.currentUser.uid === activeUid) {
    try {
      const userReportsRef = collection(db, 'users', activeUid, 'reports');
      const snapshot = await getDocs(userReportsRef);
      if (!snapshot.empty) {
        await Promise.all(
          snapshot.docs.map(async (reportDoc) => {
            await deleteDoc(reportDoc.ref);
            deletedCloudReports += 1;
          })
        );
      }
    } catch (err) {
      console.warn('Firestore delete reports error:', err);
    }
  }

  try {
    const queuedOps = await getQueuedOfflineOperations();
    await Promise.all(queuedOps.map((op) => removeQueuedOfflineOperation(op.id)));
  } catch {
    // Ignore IndexedDB unavailability
  }

  try {
    if (typeof window !== 'undefined') {
      window.localStorage.clear();
      window.sessionStorage.clear();
    }
  } catch {
    // Ignore storage access failures
  }

  try {
    await signOut(auth);
  } catch {
    // Ignore if already signed out
  }

  return { deletedCloudReports };
}
