# ⊢ Chomsky.viz — Formal Language Hierarchy

An interactive, zero-dependency visualization tool for the Chomsky Hierarchy — built with vanilla HTML, CSS, and JavaScript. No build step, no frameworks, no installation required.

![Chomsky Hierarchy](https://img.shields.io/badge/Formal%20Language%20Theory-1956-blue)
![Vanilla JS](https://img.shields.io/badge/Vanilla-JS%20%7C%20HTML%20%7C%20CSS-yellow)
![No Dependencies](https://img.shields.io/badge/Dependencies-None-brightgreen)

---

## Overview

Chomsky.viz is a fully client-side educational tool for exploring the four levels of the Chomsky Hierarchy — Regular (Type-3), Context-Free (Type-2), Context-Sensitive (Type-1), and Recursively Enumerable (Type-0) languages. It covers formal grammar rules, abstract machine models, closure properties, pumping lemmas, decidability, and canonical examples — all with live animations and interactive classification.

---

## Features

### 🗂 Hierarchy Page
- Animated **lamp hero** intro with type badges
- Clickable **interactive SVG Venn diagram** showing set containment (REG ⊊ CFL ⊊ CSL ⊊ RE)
- Detailed side panel for each ring with grammar form, machine definition, closure properties, pumping lemma, and canonical examples
- **Expandable layer cards** for all four types with formal definitions
- Inline **"Try it" tester** per layer — type a string and see accept/reject with step trace
- **Live machine animations** for every canonical example:
  - TM simulation of the Halting Problem and PCP tile search
  - LBA passes for aⁿbⁿcⁿ, ww copy language, and prime-length strings
  - PDA stack push/pop for aⁿbⁿ, balanced parentheses, and palindromes
  - DFA token trace for (ab)*, even-a parity, and strings ending in "ab"

### 🧪 Grammar Sandbox
- Paste any production grammar and get instant **Chomsky type classification**
- Supports `→` and `|` notation with `#` comments
- Shows **derivation trace** — which rules fired, in what order
- Identifies invalid grammars with specific error messages

### ⚖️ Compare Page
- Side-by-side comparison table across all four types covering:
  - Grammar production form
  - Recognizing machine
  - Decidability status
  - Complexity class
  - Closure properties
  - Pumping lemma availability
- Strict containment diagram (REG ⊊ CFL ⊊ CSL ⊊ RE ⊊ Undecidable)

### 🧠 Quiz Page
- Randomized multiple-choice questions testing classification knowledge
- Covers grammar forms, machine types, canonical examples, and closure properties
- Immediate feedback with correct-answer explanations

### 🔍 Identify Page
- Type any language description and get a full **Chomsky type classification**
- Accepts multiple input formats:
  - Regular expressions: `a*b+`, `(ab)*`, `[a-z][0-9]*`
  - Mathematical notation: `aⁿbⁿ`, `aⁿbᵐcⁿ`, `aⁿbⁿcⁿdⁿ`
  - Production rules: `S → aSb | ε`
  - Plain English: `balanced parentheses`, `halting problem`, `palindrome`, `ww`
- Result card with five tabs: **Why?**, **Formal Definition**, **Machine**, **Edge Cases**, **Related**
- **"Why not the other types?"** section — for each of the three excluded types, a formal explanation of why the language cannot belong there (citing pumping lemmas, machine limitations, decidability)
- Confidence rating (Definite / High / Medium / Low)
- **Virtual keyboard** with letter/digit keys, regex operators, formal notation symbols (ⁿ, ᵐ, ε, Σ, →, ∈, ∪), and quick-load example chips
- `Ctrl+Enter` shortcut to classify

### 🌗 Theme
- Dark mode (default) and light mode toggle, persisted across sessions

---

## Getting Started

No installation, no build step, no package manager.

```bash
git clone https://github.com/your-username/chomsky-viz.git
cd chomsky-viz
```

Then just open `index.html` in any modern browser:

```bash
# macOS
open index.html

# Linux
xdg-open index.html

# Windows
start index.html
```

Or serve it locally if you prefer:

```bash
# Python 3
python -m http.server 8080

# Node.js (npx)
npx serve .
```

Then visit `http://localhost:8080`.

---

## File Structure

```
chomsky-viz/
├── index.html   # All pages and markup (Hierarchy, Sandbox, Compare, Quiz, Identify)
├── script.js    # All logic — classifiers, animations, quiz engine, venn diagram
├── style.css    # All styles — dark/light theme, animations, responsive layout
└── README.md
```

The entire app is three files. There are no compiled assets, no node_modules, no configuration files.

---

## Browser Support

Works in any modern browser. No polyfills needed.

| Browser | Support |
|---|---|
| Chrome / Edge | ✅ Full |
| Firefox | ✅ Full |
| Safari | ✅ Full |
| Mobile (iOS / Android) | ✅ Responsive |

---

## External Resources

The only external dependency is Google Fonts, loaded via CDN for three typefaces:

- **Fira Code** — monospace, used for grammar rules and formal notation
- **Playfair Display** — serif, used for the hero heading
- **DM Sans** — sans-serif, used for body text

The tool works offline if you substitute local font files and remove the Google Fonts `<link>` tags from `index.html`.

---

## Topics Covered

| Topic | Detail |
|---|---|
| Type-3 · Regular | DFA/NFA, regular grammars, regex, Myhill-Nerode, Regular Pumping Lemma |
| Type-2 · Context-Free | CFG, NPDA/DPDA, CYK algorithm, CNF, CFL Pumping Lemma, ambiguity |
| Type-1 · Context-Sensitive | Monotone grammars, LBA, PSPACE-completeness, Savitch's theorem |
| Type-0 · Recursively Enumerable | Unrestricted TM, semi-decidability, Rice's theorem, Church-Turing thesis |
| Undecidability | Halting problem, Post Correspondence Problem, co-RE separation |
| Closure properties | Union, intersection, concatenation, complement, Kleene star per class |

---

## Contributing

Pull requests are welcome. Some ideas for extension:

- Add a **string membership tester** for user-defined grammars
- Expand the **Identify classifier** with more language patterns
- Add a **minimization visualizer** for DFAs (Hopcroft's algorithm)
- Add **CYK parse tree** visualization for CFGs
- Offline font support / PWA manifest

---

## License

MIT — free to use, modify, and distribute.
