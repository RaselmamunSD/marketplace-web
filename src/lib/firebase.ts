import { getApp, getApps, initializeApp, type FirebaseOptions } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import {
  getMessaging,
  getToken,
  isSupported,
  onMessage,
  type MessagePayload,
} from "firebase/messaging";

export function readFirebaseConfig(): FirebaseOptions | null {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;

  if (apiKey && authDomain && projectId && appId) {
    return {
      apiKey,
      authDomain,
      projectId,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId,
    };
  }

  const rawJson = process.env.NEXT_PUBLIC_FIREBASE_CONFIG_JSON;
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as FirebaseOptions;
      if (parsed.apiKey && parsed.authDomain && parsed.projectId) {
        return parsed;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function isFirebaseConfigured(): boolean {
  return readFirebaseConfig() !== null;
}

export function isFirebaseMessagingConfigured(): boolean {
  return Boolean(readFirebaseConfig() && process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY);
}

function getOrInitApp() {
  const config = readFirebaseConfig();
  if (!config) return null;
  return getApps().length > 0 ? getApp() : initializeApp(config);
}

export function getFirebaseAuth() {
  const app = getOrInitApp();
  return app ? getAuth(app) : null;
}

export function createGoogleProvider() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return provider;
}

export async function requestWebFcmToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const config = readFirebaseConfig();
  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
  if (!config || !vapidKey) return null;

  const supported = await isSupported();
  if (!supported || !("serviceWorker" in navigator) || !("Notification" in window)) {
    return null;
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    return null;
  }

  const app = getOrInitApp();
  if (!app) return null;

  // Register background service worker with public Firebase config via query params (zero hardcoded secrets)
  const swParams = new URLSearchParams({
    apiKey: String(config.apiKey || ""),
    authDomain: String(config.authDomain || ""),
    projectId: String(config.projectId || ""),
    messagingSenderId: String(config.messagingSenderId || ""),
    appId: String(config.appId || ""),
  });
  const registration = await navigator.serviceWorker.register(
    `/firebase-messaging-sw.js?${swParams.toString()}`
  );

  const messaging = getMessaging(app);
  const token = await getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration: registration,
  });
  return token || null;
}

export async function subscribeForegroundMessages(
  callback: (payload: MessagePayload) => void
): Promise<(() => void) | null> {
  if (typeof window === "undefined") return null;
  const app = getOrInitApp();
  if (!app) return null;
  const supported = await isSupported();
  if (!supported) return null;
  const messaging = getMessaging(app);
  return onMessage(messaging, callback);
}
