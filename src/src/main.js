// src/main.js
import { fbSet, logLoginAttempt } from "./firebase.js";

function setLed(state) {
  const led = document.getElementById("topLed");
  led.className = "led " + state;
}

// ---------------------------------------------------------------
// SCREEN 1 — AUTH
// ---------------------------------------------------------------
const AUTHORIZED_USERS = ["Mykho", "Jepri"];
const AUTHORIZED_PASSWORD = "INITIATE"; // case-sensitive

let currentUser = null;
let countdownInterval = null;
let remainingSeconds = 0;

async function handleAuth() {
  const usernameEl = document.getElementById("username");
  const passwordEl = document.getElementById("password");
  const btn = document.getElementById("authBtn");
  const msg = document.getElementById("authMsg");

  const username = usernameEl.value.trim();
  const password = passwordEl.value;

  const isAuthorized = AUTHORIZED_USERS.includes(username) && password === AUTHORIZED_PASSWORD;

  if (isAuthorized) {
    currentUser = username;
    msg.classList.remove("error");
    msg.style.display = "none";
    await fbSet({ status: "READY" });
    await logLoginAttempt(username, true);
    setLed("ready");
    document.getElementById("welcomeName").textContent = username;
    document.getElementById("screen1").classList.add("hidden");
    document.getElementById("screen2").classList.remove("hidden");
  } else {
    msg.textContent = "ACCESS DENIED. System Locked.";
    msg.classList.add("error");
    usernameEl.disabled = true;
    passwordEl.disabled = true;
    btn.disabled = true;
    setLed("dead");
    await fbSet({ status: "TERMINATED" });
    await logLoginAttempt(username || "(blank)", false);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  ["username", "password"].forEach((id) => {
    document.getElementById(id).addEventListener("keydown", (e) => {
      if (e.key === "Enter") handleAuth();
    });
  });
  document.getElementById("duration").addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleStart();
  });
});

// ---------------------------------------------------------------
// SCREEN 2 — TIMER SETUP
// ---------------------------------------------------------------
async function handleStart() {
  const durationEl = document.getElementById("duration");
  const duration = parseInt(durationEl.value, 10);

  if (!Number.isInteger(duration) || duration <= 0) {
    durationEl.style.borderColor = "var(--red)";
    durationEl.placeholder = "Enter a valid whole number > 0";
    return;
  }

  remainingSeconds = duration;

  await fbSet({ status: "COUNTDOWN", time: remainingSeconds });
  setLed("armed");

  document.getElementById("screen2").classList.add("hidden");
  document.getElementById("screen3").classList.remove("hidden");
  document.getElementById("liveStatus").textContent = "COUNTDOWN";
  updateTimerDisplay();

  countdownInterval = setInterval(tick, 1000);
}

// ---------------------------------------------------------------
// SCREEN 3 — ACTIVE COUNTDOWN
// ---------------------------------------------------------------
function updateTimerDisplay() {
  const m = Math.floor(remainingSeconds / 60).toString().padStart(2, "0");
  const s = (remainingSeconds % 60).toString().padStart(2, "0");
  document.getElementById("timerDisplay").textContent = `${m}:${s}`;
}

async function tick() {
  remainingSeconds--;

  if (remainingSeconds <= 0) {
    remainingSeconds = 0;
    updateTimerDisplay();
    clearInterval(countdownInterval);
    await fbSet({ time: 0, status: "ALARM" });
    setLed("alarm");
    showEndScreen("alarm");
    return;
  }

  updateTimerDisplay();
  await fbSet({ time: remainingSeconds });
}

async function handleTerminate() {
  clearInterval(countdownInterval);
  await fbSet({ status: "TERMINATED" });
  setLed("dead");
  alert("PROGRAM TERMINATED. Remote status set to TERMINATED.");
  showEndScreen("terminated");
}

// ---------------------------------------------------------------
// SCREEN 4 — END STATE
// ---------------------------------------------------------------
function showEndScreen(kind) {
  document.getElementById("screen3").classList.add("hidden");
  const screen4 = document.getElementById("screen4");
  screen4.classList.remove("hidden");

  if (kind === "alarm") {
    document.getElementById("endTitle").textContent = "Alarm Triggered";
    document.getElementById("endSub").textContent =
      "Countdown reached zero. Remote status is ALARM — the ESP32 will sound its buzzer for 2 seconds, then return to READY.";
  } else {
    document.getElementById("endTitle").textContent = "Program Terminated";
    document.getElementById("endSub").textContent =
      "The kill switch was activated. Remote status is TERMINATED and the buzzer has been silenced on the device.";
  }
}

function resetConsole() {
  currentUser = null;
  remainingSeconds = 0;
  clearInterval(countdownInterval);

  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
  document.getElementById("username").disabled = false;
  document.getElementById("password").disabled = false;
  document.getElementById("authBtn").disabled = false;
  document.getElementById("authMsg").style.display = "none";
  document.getElementById("duration").value = "";
  document.getElementById("duration").style.borderColor = "";

  document.getElementById("screen4").classList.add("hidden");
  document.getElementById("screen3").classList.add("hidden");
  document.getElementById("screen2").classList.add("hidden");
  document.getElementById("screen1").classList.remove("hidden");

  setLed("dead");
}

// Expose handlers globally since the HTML uses inline onclick="..."
window.handleAuth = handleAuth;
window.handleStart = handleStart;
window.handleTerminate = handleTerminate;
window.resetConsole = resetConsole;
