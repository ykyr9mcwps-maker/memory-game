import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore, collection, addDoc, serverTimestamp,
  query, orderBy, limit, onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

// ---------- Firebase ----------
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
let currentUser = null;

// ---------- Game constants ----------
const EMOJIS = ["🐶", "🍕", "🚀", "🌈", "🎸", "⚽", "🦄", "🍉", "🐙", "🌵", "🎈", "🐢"];
const PAIRS = 8;
const FLIP_BACK_MS = 850;

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const screens = {
  start: $("screen-start"),
  game: $("screen-game"),
  end: $("screen-end"),
  leaderboard: $("screen-leaderboard"),
};
const nicknameInput = $("nickname");
const startBtn = $("start-btn");
const board = $("board");

// ---------- State ----------
let nickname = "";
let deck = [];
let first = null, second = null, lock = false;
let moves = 0, matched = 0, seconds = 0;
let timerId = null, started = false;

// ---------- Helpers ----------
function show(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function formatTime(s) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function calcScore(m, s) {
  return Math.max(100, 2000 - (m - PAIRS) * 25 - s * 5);
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ---------- Auth ----------
nicknameInput.value = localStorage.getItem("mg-nickname") || "";

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  if (user) {
    startBtn.disabled = false;
    startBtn.textContent = "התחל לשחק";
  }
});

signInAnonymously(auth).catch((err) => {
  console.error(err);
  startBtn.textContent = "שגיאת התחברות – רעננו את הדף";
});

$("nickname-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = nicknameInput.value.trim();
  if (name.length < 2 || name.length > 20) {
    nicknameInput.focus();
    return;
  }
  nickname = name;
  localStorage.setItem("mg-nickname", name);
  newGame();
});

// ---------- Game ----------
function newGame() {
  clearInterval(timerId);
  timerId = null; started = false;
  first = second = null; lock = false;
  moves = 0; matched = 0; seconds = 0;
  updateHud();

  const symbols = shuffle(EMOJIS).slice(0, PAIRS);
  deck = shuffle([...symbols, ...symbols]);

  board.innerHTML = "";
  deck.forEach((symbol, i) => {
    const card = document.createElement("button");
    card.className = "card";
    card.type = "button";
    card.dataset.symbol = symbol;
    card.setAttribute("aria-label", `קלף ${i + 1}`);
    card.innerHTML = `<span class="card-face card-back"></span><span class="card-face card-front">${symbol}</span>`;
    card.addEventListener("click", () => flip(card));
    board.appendChild(card);
  });

  show("game");
}

function startTimer() {
  started = true;
  timerId = setInterval(() => { seconds++; updateHud(); }, 1000);
}

function updateHud() {
  $("moves").textContent = moves;
  $("time").textContent = formatTime(seconds);
  $("pairs").textContent = `${matched}/${PAIRS}`;
}

function flip(card) {
  if (lock || card === first || card.classList.contains("matched")) return;
  if (!started) startTimer();

  card.classList.add("flipped");

  if (!first) { first = card; return; }

  second = card;
  moves++;
  updateHud();

  if (first.dataset.symbol === second.dataset.symbol) {
    first.classList.add("matched");
    second.classList.add("matched");
    first.setAttribute("aria-label", `זוג ${first.dataset.symbol}`);
    second.setAttribute("aria-label", `זוג ${second.dataset.symbol}`);
    first = second = null;
    matched++;
    updateHud();
    if (matched === PAIRS) setTimeout(finishGame, 600);
  } else {
    lock = true;
    setTimeout(() => {
      first.classList.remove("flipped");
      second.classList.remove("flipped");
      first = second = null;
      lock = false;
    }, FLIP_BACK_MS);
  }
}

async function finishGame() {
  clearInterval(timerId);
  const finalSeconds = Math.max(1, seconds);
  const score = calcScore(moves, finalSeconds);

  $("end-name").textContent = nickname;
  $("end-score").textContent = score;
  $("end-moves").textContent = moves;
  $("end-time").textContent = formatTime(finalSeconds);
  const status = $("save-status");
  status.className = "save-status";
  status.textContent = "שומר תוצאה…";
  show("end");

  try {
    if (!currentUser) throw new Error("not signed in");
    await addDoc(collection(db, "scores"), {
      uid: currentUser.uid,
      nickname,
      score,
      moves: Math.min(moves, 500),
      seconds: Math.min(finalSeconds, 3600),
      createdAt: serverTimestamp(),
    });
    status.textContent = "✓ התוצאה נשמרה בלוח המובילים";
    status.classList.add("ok");
  } catch (err) {
    console.error(err);
    status.textContent = "לא הצלחנו לשמור את התוצאה. בדקו את החיבור לאינטרנט.";
    status.classList.add("err");
  }
}

$("restart-btn").addEventListener("click", newGame);
$("play-again-btn").addEventListener("click", newGame);

// ---------- Navigation ----------
document.querySelectorAll("[data-goto]").forEach((btn) =>
  btn.addEventListener("click", () => {
    clearInterval(timerId);
    show(btn.dataset.goto);
  })
);

// ---------- Leaderboard (live) ----------
let lastSnap = null;
onAuthStateChanged(auth, () => { if (lastSnap) renderLeaderboard(lastSnap); });

const top10 = query(collection(db, "scores"), orderBy("score", "desc"), limit(10));
onSnapshot(top10, (snap) => { lastSnap = snap; renderLeaderboard(snap); }, (err) => {
  console.error(err);
  $("leaderboard-body").innerHTML = `<tr><td colspan="5" class="muted">לא ניתן לטעון את לוח המובילים</td></tr>`;
});

function renderLeaderboard(snap) {
  const body = $("leaderboard-body");
  if (snap.empty) {
    body.innerHTML = `<tr><td colspan="5" class="muted">עדיין אין תוצאות – היו הראשונים!</td></tr>`;
    return;
  }
  body.innerHTML = snap.docs.map((doc, i) => {
    const d = doc.data();
    const me = currentUser && d.uid === currentUser.uid ? ' class="me"' : "";
    return `<tr${me}><td>${i + 1}</td><td>${escapeHtml(d.nickname)}</td><td>${d.score}</td><td>${d.moves}</td><td>${formatTime(d.seconds)}</td></tr>`;
  }).join("");
}
