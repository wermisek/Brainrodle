# Brainrodle

A Wordle-style game with Gen Z slang. Six tries to guess the word.

**[Play it](https://wermisek.github.io/Brainrodle/)** · Vanilla JavaScript, HTML and CSS. No framework, no backend, no build step.

## Modes

- **Daily:** one word a day, the same for everyone. Resets at midnight Warsaw time.
- **Unlimited:** random words, as many rounds as you like.

Statistics are saved in the browser with `localStorage`.

## How to play

Type a word from the list and press Enter. Each tile then shows:

- 🟩 right letter, right place
- 🟨 right letter, wrong place
- ⬛ letter not in the word

## Run it locally

Open `index.html` in a browser.

| File | Purpose |
|---|---|
| `index.html`, `script.js` | Daily mode |
| `unlimited.html`, `unlimited.js` | Unlimited mode |
| `styles.css` | Styles |

## License

[MIT](LICENSE)
