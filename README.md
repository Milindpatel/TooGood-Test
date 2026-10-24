# TooGood Test – @mention input

An Angular coding exercise: a text input with **@mention autocomplete**, like tagging someone in a chat.

![CI](https://github.com/Milindpatel/TooGood-Test/actions/workflows/ci.yml/badge.svg)

## How it works

- Type `@` and part of a name to see matching people.
- <kbd>↑</kbd>/<kbd>↓</kbd> move through suggestions (wrapping), <kbd>Enter</kbd> or a click selects, <kbd>Esc</kbd> closes the list.
- Typing a full name exactly (e.g. `@shyam`) selects it immediately.
- Each mention keeps the text typed before it; <kbd>Backspace</kbd> in the empty input removes the last mention and puts that text back.
- People already mentioned are hidden from suggestions.
- Accessible combobox: `role="combobox"`/`listbox`, `aria-activedescendant`, labelled input.

## Tech stack

Angular 22 (standalone, zoneless, signals), Bootstrap 5, Vitest.

## Getting started

Requires Node.js 22.22.3+ or 24+.

```bash
cd tooGood-test
npm install
npm start        # http://localhost:4200
npm test         # unit tests
npm run build
```

The component lives in `tooGood-test/src/app/mention-input/`.
