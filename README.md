# Brainrodle

A Wordle-style game with Gen Z slang. Six tries to guess the word.

**[Play it](https://wermisek.github.io/Brainrodle/)** · Vanilla JavaScript, HTML and CSS. No framework, no backend, no build step.

<img src="screenshot.png" width="480" alt="A game in progress: two guesses scored in green, yellow and grey above an on-screen keyboard">

## Modes

- **Daily:** one word a day, the same for everyone. Changes at midnight Warsaw time, and no word repeats until the whole list has been used.
- **Unlimited:** random words, as many rounds as you like.

Statistics and today's progress are saved in the browser with `localStorage`.

## How to play

Type a word from the list and press Enter. Each tile then shows:

- 🟩 right letter, right place
- 🟨 right letter, wrong place
- ⬛ letter not in the word

## Run it locally

The scripts are ES modules, so the page needs a local server:

```sh
python -m http.server
```

Then open http://localhost:8000. Tests need Node.js 22 or later and nothing else:

```sh
npm test
```

| File | Purpose |
|---|---|
| `logic.js` | Scoring, daily word and statistics, with no access to the page |
| `logic.test.js` | Tests for the above |
| `app.js` | Input, rendering and storage |
| `words.js` | Word list with meanings |

## License

[MIT](LICENSE)
