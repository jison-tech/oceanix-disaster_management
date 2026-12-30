import Constants from "expo-constants";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

type FirebaseExtra = {
  firebase?: {
    apiKey?: string;
    authDomain?: string;
    projectId?: string;
    storageBucket?: string;
    messagingSenderId?: string;
    appId?: string;
    measurementId?: string;
  };
};

function getFirebaseConfig() {
  const extra = (Constants.expoConfig?.extra ?? {}) as FirebaseExtra;
  const cfg = extra.firebase;

  if (!cfg?.apiKey) {
    throw new Error(
      "Firebase apiKey missing. Ensure app.json has expo.extra.firebase.apiKey and restart with `npx expo start -c`.",
    );
  }

  return {
    apiKey: cfg.apiKey,
    authDomain: cfg.authDomain,
    projectId: cfg.projectId,
    storageBucket: cfg.storageBucket,
    messagingSenderId: cfg.messagingSenderId,
    appId: cfg.appId,
    measurementId: cfg.measurementId,
  };
}

const app = getApps().length ? getApp() : initializeApp(getFirebaseConfig());

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
