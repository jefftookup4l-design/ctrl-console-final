// src/firebase.js
// Hybrid setup:
//   - Realtime Database (plain REST) for system/status + system/time,
//     because the ESP32 firmware polls these exact RTDB paths.
//   - Firestore (npm SDK) for the loginAttempts collection, shared with
//     the rest of the "ayaw-panghilabot" project.
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBMSfnlcS28p-_3Bd4-Fj6cLbNG2q_sPwE",
  authDomain: "ayaw-panghilabot.firebaseapp.com",
  projectId: "ayaw-panghilabot",
  storageBucket: "ayaw-panghilabot.firebasestorage.app",
  messagingSenderId: "1031735975404",
  appId: "1:1031735975404:web:88fc9cb1ebcd917663f4c9",
  measurementId: "G-EYMKDC8B41"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Analytics only works in a real browser context (not SSR), and only if supported.
isSupported().then((ok) => {
  if (ok) getAnalytics(app);
});

// ---------------------------------------------------------------------
// Realtime Database — plain REST, matches the ESP32 firmware exactly.
// ---------------------------------------------------------------------
const RTDB_HOST = "https://ayaw-panghilabot-default-rtdb.asia-southeast1.firebasedatabase.app";

/**
 * Partial update of the /system node (PATCH = merge, doesn't wipe
 * sibling keys). e.g. fbSet({ status: "READY" }) or
 * fbSet({ status: "COUNTDOWN", time: 60 })
 */
export async function fbSet(fields) {
  try {
    const res = await fetch(`${RTDB_HOST}/system.json`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return true;
  } catch (e) {
    console.error("RTDB write failed:", e);
    alert("system write FAILED: " + e.message);
    return false;
  }
}

/** One-off read, e.g. fbGet("system/status") */
export async function fbGet(path) {
  try {
    const res = await fetch(`${RTDB_HOST}/${path}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    console.error("RTDB read failed:", e);
    return null;
  }
}

// ---------------------------------------------------------------------
// Firestore — loginAttempts collection only.
// ---------------------------------------------------------------------
/**
 * Log a login attempt into the existing "loginAttempts" collection:
 * { success: boolean, username: string, timestamp: server timestamp }
 */
export async function logLoginAttempt(username, success) {
  try {
    await addDoc(collection(db, "loginAttempts"), {
      username,
      success,
      timestamp: serverTimestamp()
    });
    return true;
  } catch (e) {
    console.error("Firestore loginAttempts write failed:", e);
    alert("loginAttempts write FAILED: " + e.code + " — " + e.message);
    return false;
  }
}
