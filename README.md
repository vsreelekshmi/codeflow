# 🧠 CodeFlow — JavaScript Interview Prep

Domain:
[learnjs-one-tau.vercel.app](https://learnjs-one-tau.vercel.app/)

> An interactive, gamified learning platform to master JavaScript concepts you'll actually be asked about in interviews — with a live in-browser code editor, XP rewards, and real-world context for every topic.

---

## ✨ What is CodeFlow?

CodeFlow is a single-file React application that turns dry JS theory into an engaging, hands-on learning experience. Instead of passively reading docs, you:

- **Read** a concise concept explanation
- **Edit and run** real JavaScript code in the browser
- **Answer** interview-style questions with revealed answers
- **Earn XP** and track progress across 12 topics

No backend. No database. No login. Just open it and learn.

---

## 🎯 Who is this for?

- Developers preparing for frontend/JavaScript interviews
- Bootcamp grads looking to solidify fundamentals
- Self-taught developers filling knowledge gaps
- Anyone who learns better by *doing* than by reading

---

## 📚 Curriculum

CodeFlow covers **12 topics** across three difficulty levels:

### 🟢 Basic
| Topic | What You'll Learn |
|---|---|
| 📦 Variables & Scope | `var` vs `let` vs `const`, hoisting, TDZ |
| 🔤 Types & Coercion | Primitives, `typeof`, `==` vs `===` gotchas |
| 🔒 Closures | Lexical scope, private state, the loop bug |
| 🔗 Prototypes & `this` | Prototype chain, 4 rules of `this` binding |

### 🟣 Intermediate
| Topic | What You'll Learn |
|---|---|
| ⏳ Async JavaScript | Event loop, Promises, `async/await`, combinators |
| 🧰 Higher-Order Functions | `map`, `filter`, `reduce`, currying, composition |
| 📁 Modules & Bundling | ESM vs CJS, tree shaking, dynamic imports |
| 🏗️ Design Patterns | Observer, Factory, Singleton — with React parallels |

### 🔴 Advanced
| Topic | What You'll Learn |
|---|---|
| ⚡ Performance & Memory | Debounce, throttle, memoization, WeakMap caching |
| 🔮 Metaprogramming | Proxy, Reflect, Symbols, property descriptors |
| 🧹 Garbage Collection | V8 GC internals, WeakRef, FinalizationRegistry |
| 🧵 Concurrency Patterns | Web Workers, concurrency control, semaphores |

Each topic has **2–3 steps**, each with runnable code, an explanation, a real-world context note, and an interview Q&A.

---

## 🏗️ Architecture

CodeFlow is intentionally minimal — the entire app lives in **one React file** with zero external dependencies beyond React itself.

```
codeflow/
├── src/
│   ├── App.jsx          ← Mounts the CodeFlow component
│   ├── main.jsx         ← React entry point
│   └── CodeFlow.jsx     ← THE entire application (curriculum + UI + logic)
├── index.html
├── vite.config.js
└── package.json
```

### Key design decisions

**`CURRICULUM` array — the data layer**
All 12 topics live in a plain JavaScript array of objects. Each topic has an `id`, `level`, `icon`, `title`, `desc`, `realWorld` note, and a `steps` array. Adding a new topic is as simple as adding a new object — no config files, no CMS.

```js
{
  id: "closures",
  level: "basic",
  icon: "🔒",
  title: "Closures",
  steps: [
    {
      title: "What is a closure?",
      explanation: "...",
      code: `...runnable JS...`,
      question: "...",
      answer: "..."
    }
  ]
}
```

**`evalCode()` — the sandboxed runner**
JavaScript code is executed using `new Function("console", code)(customConsole)`. This intercepts `console.log` calls and captures output into state, without any server round-trips. It's safe for educational code — the sandbox has no DOM or network access.

```js
function evalCode(code) {
  const logs = [];
  const c = { log: (...a) => logs.push(...) };
  try {
    new Function("console", code)(c);
    return { logs, error: null };
  } catch (e) {
    return { logs, error: e.message };
  }
}
```

**State machine — three screens**
The UI is driven by a single `screen` state variable with three values: `"home"`, `"lesson"`, and `"done"`. No router needed.

```
home  →  (select topic)  →  lesson  →  (complete all steps)  →  done
  ↑_____________________________|___________________________________|
```

**Progress & XP**
Progress is tracked in a `completed` object (keyed by `topicId_stepIndex`). XP is purely additive state — `+20` per step, `+30` per topic completion. No persistence between sessions by design (keeps it simple; localStorage could be added easily).

**Inline styles — no CSS files**
All styling uses JavaScript style objects. This makes the component fully portable — drop `CodeFlow.jsx` into any React project and it works with zero style conflicts.

---

## 🚀 Running Locally

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- npm (comes with Node)

### Steps

**1. Scaffold a Vite + React project**
```bash
npm create vite@latest codeflow -- --template react
cd codeflow
npm install
```

**2. Add the CodeFlow component**

Copy `CodeFlow.jsx` into `src/`. Then update `src/App.jsx`:

```jsx
import CodeFlow from './CodeFlow'

export default function App() {
  return <CodeFlow />
}
```

You can delete `src/App.css` and clear `src/index.css` if you want no extra styles.

**3. Start the dev server**
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — CodeFlow is live.

**4. Build for production**
```bash
npm run build
```

Output goes to `dist/` — ready to deploy anywhere.

---

## ☁️ Deploying to the Web

### Option A — Vercel (recommended, free)
1. Push your repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo
3. Vercel auto-detects Vite — click **Deploy**
4. Live in ~60 seconds at `your-app.vercel.app`

Every `git push` to `main` triggers an automatic redeploy.

### Option B — GitHub Pages
```bash
npm install --save-dev gh-pages
```

Add to `package.json`:
```json
"homepage": "https://YOUR_USERNAME.github.io/codeflow",
"scripts": {
  "predeploy": "npm run build",
  "deploy": "gh-pages -d dist"
}
```

Add `base: '/codeflow/'` to `vite.config.js`, then:
```bash
npm run deploy
```

### Option C — Netlify
Drag and drop your `dist/` folder at [netlify.com/drop](https://app.netlify.com/drop) — live instantly, no account needed.

---

## 🛠️ Extending CodeFlow

Want to add your own topics? It's just a JavaScript object:

```js
{
  id: "generators",           // unique slug
  level: "advanced",          // "basic" | "intermediate" | "advanced"
  icon: "🔁",
  title: "Generators",
  desc: "function*, yield, iterators",
  realWorld: "Used in Redux-Saga for managing complex async side effects.",
  steps: [
    {
      title: "Your first generator",
      explanation: "A generator function returns an iterator...",
      code: `function* count() {
  yield 1;
  yield 2;
  yield 3;
}
console.log([...count()]); // [1, 2, 3]`,
      question: "What's the difference between a generator and a regular function?",
      answer: "Generators can pause execution at yield points and resume later, maintaining local state between calls."
    }
  ]
}
```

Push it into the `CURRICULUM` array and it shows up automatically in the correct level group.

---

## 🤝 Contributing

Contributions are welcome! Some ideas:

- **New topics** — TypeScript basics, React internals, Node.js streams
- **Persistence** — save progress to `localStorage`
- **Streak tracking** — daily learning streaks
- **Dark mode** — toggle between themes
- **Mobile polish** — improved layout for small screens

To contribute:
1. Fork the repo
2. Create a branch: `git checkout -b feature/your-topic`
3. Make your changes and test locally
4. Open a Pull Request with a clear description

---

## 📄 License

MIT — free to use, fork, and build on.

---

<div align="center">
  <p>Built with React + Vite · Zero dependencies · One file</p>
  <p>⭐ Star this repo if it helped you land an interview!</p>
</div>
