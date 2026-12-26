export const MAX_TRIES = 6;

const DAY_MS = 86_400_000;
const TIME_ZONE = "Europe/Warsaw";

/** Marks each letter of a guess as "correct", "present" or "absent". */
export function scoreGuess(guess, answer) {
  const unmatched = [...answer].filter((letter, i) => guess[i] !== letter);
  return [...guess].map((letter, i) => {
    if (letter === answer[i]) return "correct";
    const at = unmatched.indexOf(letter);
    if (at === -1) return "absent";
    unmatched.splice(at, 1);
    return "present";
  });
}

/** The current date in Warsaw as YYYY-MM-DD, wherever the player is. */
export function warsawDate(now = new Date()) {
  // en-CA is the locale that formats dates as YYYY-MM-DD.
  return now.toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
}

const dayNumber = (date) => Date.parse(date) / DAY_MS;

/** Same word for everyone on a given date, with no repeats until the list runs out. */
export function dailyWord(date, words) {
  // 17 shares no factor with the list length, so the steps visit every word.
  return words[(dayNumber(date) * 17) % words.length];
}

export function secondsToNextWord(now = new Date()) {
  const [h, m, s] = now.toLocaleTimeString("en-GB", { timeZone: TIME_ZONE }).split(":").map(Number);
  // shortcut: up to an hour off on the two clock-change days a year.
  return DAY_MS / 1000 - (h * 3600 + m * 60 + s);
}

/** Returns new stats with one finished game added. `date` is only set for daily games. */
export function recordGame(stats, { won, tries, date }) {
  if (date && stats.lastPlayedDate === date) return stats;

  const missedDay = date && stats.lastPlayedDate && dayNumber(date) - dayNumber(stats.lastPlayedDate) > 1;
  const currentStreak = won ? (missedDay ? 0 : stats.currentStreak) + 1 : 0;
  const next = {
    ...stats,
    gamesPlayed: stats.gamesPlayed + 1,
    gamesWon: stats.gamesWon + (won ? 1 : 0),
    currentStreak,
    bestStreak: Math.max(stats.bestStreak, currentStreak),
  };
  if (date) {
    next.lastPlayedDate = date;
    if (won) next.guessDistribution = { ...stats.guessDistribution, [tries]: (stats.guessDistribution[tries] ?? 0) + 1 };
  }
  return next;
}
