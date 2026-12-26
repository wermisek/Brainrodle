import { MAX_TRIES, dailyWord, recordGame, scoreGuess, secondsToNextWord, warsawDate } from "./logic.js";
import { WORDS } from "./words.js";

const $ = (id) => document.getElementById(id);
const el = (tag, props, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

const words = Object.keys(WORDS);
const STATS_KEYS = { daily: "brainrodle_stats", unlimited: "brainrodle_unlimited_stats" };
const PROGRESS_KEY = "brainrodle_daily";

let mode, date, answer, guesses, draft;

// Storage

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is blocked or full: the game still works, it just is not remembered.
  }
}

function loadStats() {
  const saved = load(STATS_KEYS[mode]);
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    lastPlayedDate: null,
    guessDistribution: {},
    ...saved,
    bestStreak: saved.bestStreak ?? saved.maxStreak ?? 0, // maxStreak: name used by older versions
  };
}

// Game

const isWon = () => guesses.at(-1) === answer;
const isOver = () => isWon() || guesses.length === MAX_TRIES;

function start() {
  mode = location.hash === "#unlimited" ? "unlimited" : "daily";
  draft = "";
  guesses = [];

  if (mode === "daily") {
    date = warsawDate();
    answer = dailyWord(date, words);
    const progress = load(PROGRESS_KEY);
    if (progress.date === date && progress.answer === answer) guesses = progress.guesses;
  } else {
    date = null;
    answer = words[Math.floor(Math.random() * words.length)];
  }

  for (const link of document.querySelectorAll("nav a")) {
    link.ariaCurrent = link.hash === `#${mode}` ? "page" : null;
  }
  $("board").style.setProperty("--columns", answer.length);
  $("board").replaceChildren(
    ...Array.from({ length: MAX_TRIES }, () =>
      el("div", { className: "row" }, ...[...answer].map(() => el("span", { className: "tile", role: "img" }))),
    ),
  );
  $("message").textContent = "";
  $("spoken").textContent = "";
  render();
  $("board").focus();
}

function press(key) {
  if (isOver()) {
    if (key === "Enter" && !$("again").hidden) start();
  } else if (key === "Enter") {
    submit();
  } else if (key === "Backspace") {
    draft = draft.slice(0, -1);
    render();
  } else if (/^[a-z]$/i.test(key) && draft.length < answer.length) {
    draft += key.toUpperCase();
    render();
  }
}

function submit() {
  if (draft.length < answer.length) return reject(`This one has ${answer.length} letters`);
  if (!words.includes(draft)) return reject(`${draft} is not in the word list`);

  guesses.push(draft);
  $("message").textContent = "";
  $("spoken").textContent = scoreGuess(draft, answer).map((mark, i) => `${draft[i]} ${mark}`).join(", ");
  draft = "";
  if (mode === "daily") save(PROGRESS_KEY, { date, answer, guesses });
  if (isOver()) save(STATS_KEYS[mode], recordGame(loadStats(), { won: isWon(), tries: guesses.length, date }));
  render();
}

function reject(reason) {
  $("message").textContent = reason;
  $("board").children[guesses.length].animate(
    { translate: ["0", "-6px", "6px", "-4px", "4px", "0"] },
    matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300,
  );
}

// Rendering

function render() {
  const keyMarks = {};

  [...$("board").children].forEach((row, r) => {
    const word = guesses[r] ?? (r === guesses.length ? draft : "");
    const marks = guesses[r] ? scoreGuess(word, answer) : [];
    [...row.children].forEach((tile, c) => {
      const letter = word[c] ?? "";
      const mark = marks[c] ?? (letter ? "typed" : "empty");
      tile.textContent = letter;
      tile.dataset.mark = mark;
      tile.ariaLabel = `${letter} ${mark}`.trim();
      if (marks[c]) keyMarks[letter] = best(keyMarks[letter], mark);
    });
  });

  for (const key of $("keyboard").querySelectorAll("button")) {
    key.dataset.mark = keyMarks[key.value] ?? "";
  }

  $("keyboard").hidden = isOver();
  $("result").hidden = !isOver();
  if (isOver()) {
    $("verdict").textContent = isWon() ? "W" : "L";
    $("result").dataset.won = isWon();
    $("answer").textContent = answer;
    $("meaning").textContent = WORDS[answer];
    tick();
  }
}

function best(a, b) {
  const order = ["absent", "present", "correct"];
  return order.indexOf(a) > order.indexOf(b) ? a : b;
}

function tick() {
  if (!isOver()) return;
  const ready = mode === "unlimited" || date !== warsawDate();
  $("again").hidden = !ready;
  $("countdown").hidden = ready;
  const left = secondsToNextWord();
  const parts = [left / 3600, (left / 60) % 60, left % 60].map((n) => String(Math.floor(n)).padStart(2, "0"));
  $("countdown").textContent = `Next word in ${parts.join(":")}`;
}

function showWords() {
  $("word-list").replaceChildren(
    ...words.map((word) =>
      el("div", { className: word.length === answer.length ? "fits" : "" }, el("dt", {}, word), el("dd", {}, WORDS[word])),
    ),
  );
  $("words").showModal();
}

function showStats() {
  const stats = loadStats();
  const winRate = stats.gamesPlayed ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;
  const totals = { Played: stats.gamesPlayed, Won: `${winRate}%`, Streak: stats.currentStreak, Best: stats.bestStreak };

  $("stats-title").textContent = mode === "daily" ? "Daily stats" : "Unlimited stats";
  $("totals").replaceChildren(
    ...Object.entries(totals).map(([label, value]) => el("div", {}, el("dt", {}, label), el("dd", {}, String(value)))),
  );

  const counts = Array.from({ length: MAX_TRIES }, (_, i) => stats.guessDistribution[i + 1] ?? 0);
  $("distribution").hidden = mode !== "daily";
  $("distribution").replaceChildren(
    ...counts.map((count) => {
      const bar = el("li", {}, el("span", {}, String(count)));
      bar.style.setProperty("--share", count / Math.max(1, ...counts));
      return bar;
    }),
  );
  $("stats").showModal();
}

// Setup

$("keyboard").append(
  ...["QWERTYUIOP", "ASDFGHJKL", "+ZXCVBNM-"].map((row) =>
    el(
      "div",
      { className: "keys" },
      ...[...row].map((char) => {
        const value = { "+": "Enter", "-": "Backspace" }[char] ?? char;
        const label = { "+": "Enter", "-": "Delete" }[char] ?? char;
        return el("button", { type: "button", value }, label);
      }),
    ),
  ),
);
// Keeps focus off clicked keys, so a real Enter submits instead of clicking the last key again.
$("keyboard").addEventListener("mousedown", (event) => event.preventDefault());
$("keyboard").addEventListener("click", (event) => {
  if (event.target.value) press(event.target.value);
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return;
  if (event.key === "Enter" && event.target.closest("a, button")) return;
  press(event.key);
});

$("again").addEventListener("click", start);
$("open-words").addEventListener("click", showWords);
$("open-stats").addEventListener("click", showStats);
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("click", (event) => event.target === dialog && dialog.close());
  dialog.addEventListener("close", () => $("board").focus());
}

window.addEventListener("hashchange", start);
setInterval(tick, 1000);
start();
