import assert from "node:assert/strict";
import { test } from "node:test";
import { dailyWord, recordGame, scoreGuess, secondsToNextWord, warsawDate } from "./logic.js";
import { WORDS } from "./words.js";

const words = Object.keys(WORDS);
const marks = (guess, answer) => scoreGuess(guess, answer).map((mark) => mark[0]).join("");

test("scores repeated letters only as often as the answer has them", () => {
  assert.equal(marks("RIZZ", "RIZZ"), "cccc");
  assert.equal(marks("OPPS", "SLAY"), "aaap");
  assert.equal(marks("AHH", "HUH"), "apc");
  assert.equal(marks("BAKA", "AURA"), "apac");
});

test("the day changes at midnight in Warsaw", () => {
  assert.equal(warsawDate(new Date("2026-01-10T22:59:59Z")), "2026-01-10");
  assert.equal(warsawDate(new Date("2026-01-10T23:00:00Z")), "2026-01-11");
  assert.equal(warsawDate(new Date("2026-07-10T22:00:00Z")), "2026-07-11");
  assert.equal(secondsToNextWord(new Date("2026-01-10T22:59:59Z")), 1);
});

test("every word comes up once before any repeats", () => {
  const start = Date.parse("2026-12-26");
  const run = words.map((_, i) => dailyWord(new Date(start + i * 86_400_000).toISOString().slice(0, 10), words));
  assert.equal(new Set(run).size, words.length);
});

test("all words are 3 to 5 capital letters", () => {
  for (const word of words) assert.match(word, /^[A-Z]{3,5}$/);
});

test("streaks grow daily, reset after a missed day or a loss, and count a day once", () => {
  const empty = { gamesPlayed: 0, gamesWon: 0, currentStreak: 0, bestStreak: 0, lastPlayedDate: null, guessDistribution: {} };
  const one = recordGame(empty, { won: true, tries: 3, date: "2026-02-28" });
  const two = recordGame(one, { won: true, tries: 3, date: "2026-03-01" });
  assert.equal(two.currentStreak, 2);
  assert.deepEqual(two.guessDistribution, { 3: 2 });
  assert.equal(recordGame(two, { won: true, tries: 1, date: "2026-03-01" }), two);
  assert.equal(recordGame(two, { won: true, tries: 1, date: "2026-03-03" }).currentStreak, 1);

  const lost = recordGame(two, { won: false, tries: 6, date: "2026-03-02" });
  assert.equal(lost.currentStreak, 0);
  assert.equal(lost.bestStreak, 2);
  assert.equal(lost.gamesPlayed, 3);
});
