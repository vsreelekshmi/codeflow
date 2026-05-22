import { useState } from "react";

const LEVELS = {
  basic: { label: "Basic", color: "#1D9E75", bg: "#E1F5EE", dark: "#085041" },
  intermediate: { label: "Intermediate", color: "#7F77DD", bg: "#EEEDFE", dark: "#26215C" },
  advanced: { label: "Advanced", color: "#D85A30", bg: "#FAECE7", dark: "#4A1B0C" },
};

const CURRICULUM = [
  {
    id: "vars", level: "basic", icon: "📦", title: "Variables & Scope",
    desc: "var, let, const — and where they live",
    realWorld: "Config flags, counters, API responses stored in appropriately scoped variables prevent accidental overwrites in large codebases.",
    steps: [
      {
        title: "var vs let vs const",
        explanation: "var is function-scoped and hoisted. let and const are block-scoped. const prevents reassignment but not mutation of objects/arrays.",
        code: `var x = 1;
let y = 2;
const z = { count: 0 };

// var leaks out of blocks
if (true) { var a = "leaked"; let b = "safe"; }
console.log(a); // "leaked"
// console.log(b); // ReferenceError

// const object can be mutated
z.count = 5;
console.log(z.count); // 5`,
        question: "Why does var leak out of an if block but let doesn't?",
        answer: "var is scoped to the nearest function (or global). Blocks like if/for don't create a new scope for var. let/const are block-scoped, so they're confined to {}"
      },
      {
        title: "Hoisting",
        explanation: "var declarations are hoisted and initialized to undefined. let/const are hoisted but stay in the Temporal Dead Zone until declared. Function declarations are fully hoisted.",
        code: `console.log(a); // undefined (hoisted)
var a = 5;

// console.log(b); // ReferenceError (TDZ)
let b = 10;

greet(); // works — function declaration hoisted
function greet() { console.log("Hello!"); }

// sayHi(); // TypeError — arrow in const not hoisted
const sayHi = () => console.log("Hi!");`,
        question: "What is the Temporal Dead Zone?",
        answer: "The TDZ is the time between entering scope and the let/const declaration line. Accessing the variable in this window throws a ReferenceError, even though it's technically 'hoisted'."
      }
    ]
  },
  {
    id: "types", level: "basic", icon: "🔤", title: "Types & Coercion",
    desc: "Primitives, type coercion, typeof, equality",
    realWorld: "Comparing user input (always a string from forms) to numbers without coercion awareness causes subtle bugs in validation logic.",
    steps: [
      {
        title: "Primitives vs Objects",
        explanation: "7 primitives: string, number, bigint, boolean, undefined, null, symbol. Everything else is an object. Primitives are compared by value; objects by reference.",
        code: `console.log(typeof "hello");   // string
console.log(typeof 42);       // number
console.log(typeof null);     // object (famous bug!)
console.log(typeof undefined);// undefined
console.log(typeof {});       // object
console.log(typeof []);       // object (not "array"!)

// Reference equality
const a = { x: 1 };
const b = { x: 1 };
console.log(a === b); // false — different references
console.log(a === a); // true`,
        question: "How do you reliably check if something is an array?",
        answer: "Use Array.isArray(value). typeof [] returns 'object' which is not useful for arrays."
      },
      {
        title: "Type coercion & ==",
        explanation: "== triggers implicit coercion. === does not. Knowing coercion rules prevents bugs in comparisons.",
        code: `console.log(0 == false);   // true  (coercion)
console.log(0 === false);  // false (strict)
console.log("" == false);  // true
console.log(null == undefined); // true
console.log(null === undefined);// false

// Gotchas
console.log([] + []);   // ""
console.log([] + {});   // "[object Object]"
console.log({} + []);   // "[object Object]"`,
        question: "When is null == undefined true but null === undefined false?",
        answer: "== has a special rule: null only loosely equals undefined (and vice versa), nothing else. === requires same type AND value — null and undefined are different types."
      }
    ]
  },
  {
    id: "closures", level: "basic", icon: "🔒", title: "Closures",
    desc: "Functions remembering their outer scope",
    realWorld: "Used everywhere: React useState internals, memoization, private module state, event handler factories, debounce/throttle.",
    steps: [
      {
        title: "What is a closure?",
        explanation: "A closure is a function that retains access to its outer scope even after that scope has finished executing.",
        code: `function makeCounter() {
  let count = 0; // private state
  return {
    increment() { count++; },
    decrement() { count--; },
    value() { return count; }
  };
}

const counter = makeCounter();
counter.increment();
counter.increment();
counter.decrement();
console.log(counter.value()); // 1
// count is not accessible from outside!`,
        question: "How do closures enable private state in JavaScript?",
        answer: "Variables declared inside a function can't be accessed from outside. Returning inner functions that reference those variables gives controlled access — the functions 'close over' them."
      },
      {
        title: "Classic closure loop bug",
        explanation: "var in loops shares one binding. let creates a new binding per iteration. This is a top interview question.",
        code: `// Bug with var
const funcs = [];
for (var i = 0; i < 3; i++) {
  funcs.push(() => console.log(i));
}
funcs.forEach(f => f()); // 3 3 3 — all share same i

// Fix 1: let (new binding per iteration)
const funcs2 = [];
for (let j = 0; j < 3; j++) {
  funcs2.push(() => console.log(j));
}
funcs2.forEach(f => f()); // 0 1 2

// Fix 2: IIFE
const funcs3 = [];
for (var k = 0; k < 3; k++) {
  funcs3.push(((k) => () => console.log(k))(k));
}
funcs3.forEach(f => f()); // 0 1 2`,
        question: "Why do all functions log 3 with var in the loop?",
        answer: "var is function-scoped, so all 3 arrow functions close over the same i variable. By the time they're called, the loop has ended and i is 3. let creates a fresh binding each iteration."
      }
    ]
  },
  {
    id: "proto", level: "basic", icon: "🔗", title: "Prototypes & this",
    desc: "Prototype chain, this binding rules",
    realWorld: "Every JS object lookup traverses the prototype chain. Understanding this binding is critical for class methods, event handlers, and library code.",
    steps: [
      {
        title: "Prototype chain",
        explanation: "When you access a property, JS looks on the object, then up the prototype chain. Classes in JS are syntactic sugar over prototype-based inheritance.",
        code: `function Animal(name) {
  this.name = name;
}
Animal.prototype.speak = function() {
  return this.name + " makes a sound.";
};

function Dog(name) {
  Animal.call(this, name);
}
Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog;
Dog.prototype.speak = function() {
  return this.name + " barks.";
};

const d = new Dog("Rex");
console.log(d.speak());             // Rex barks.
console.log(d instanceof Dog);      // true
console.log(d instanceof Animal);   // true`,
        question: "What does Object.create(Animal.prototype) do vs new Animal()?",
        answer: "Object.create sets up the prototype chain without calling the constructor, so Dog.prototype inherits Animal.prototype methods without executing Animal's constructor logic."
      },
      {
        title: "this binding rules",
        explanation: "this is determined by how a function is called: implicit (obj.fn()), explicit (call/apply/bind), new, arrow (lexical). Arrow functions don't have their own this.",
        code: `const obj = {
  name: "CodeFlow",
  regular: function() { return this.name; },
  arrow: () => "arrow has no own this: " + typeof this
};

console.log(obj.regular()); // CodeFlow
console.log(obj.arrow());   // arrow has no own this: undefined

// Explicit binding
function greet(greeting) {
  return greeting + ", " + this.name;
}
console.log(greet.call({ name: "Alex" }, "Hello")); // Hello, Alex
console.log(greet.bind({ name: "Sam" })("Hi"));     // Hi, Sam`,
        question: "Why do arrow functions not work as methods that use this?",
        answer: "Arrow functions capture this from their enclosing lexical scope at definition time. When used as object methods, this refers to the outer scope (often undefined in strict mode), not the object."
      }
    ]
  },
  {
    id: "async", level: "intermediate", icon: "⏳", title: "Async JavaScript",
    desc: "Event loop, Promises, async/await",
    realWorld: "Every API call, file read, database query, and timer in Node.js/browser is async. Mastering this prevents race conditions and callback hell.",
    steps: [
      {
        title: "Event loop & call stack",
        explanation: "JS is single-threaded. The event loop picks tasks from the queue when the call stack is empty. Microtasks (Promises) run before macrotasks (setTimeout).",
        code: `console.log("1 - sync");

setTimeout(() => console.log("2 - macrotask"), 0);

Promise.resolve().then(() => console.log("3 - microtask"));

console.log("4 - sync");

// Output order: 1, 4, 3, 2
// Sync first → microtasks → macrotasks`,
        question: "Why does the Promise callback run before setTimeout with 0ms?",
        answer: "Promise callbacks go into the microtask queue, which is drained completely after each task before picking the next macrotask. setTimeout(fn, 0) queues a macrotask."
      },
      {
        title: "Promise chaining vs async/await",
        explanation: "async/await is syntactic sugar over Promises — it makes async code read like sync code. Always handle errors with try/catch or .catch().",
        code: `// Simulated fetch
const fetchUser = (id) => Promise.resolve({ id, name: "Alex" });
const fetchPosts = (userId) => Promise.resolve([
  { id: 1, title: "JS Tips" }
]);

// Promise chain
fetchUser(1)
  .then(user => fetchPosts(user.id))
  .then(posts => console.log("Posts:", posts.length))
  .catch(err => console.error(err));

// async/await equivalent
async function loadData() {
  try {
    const user = await fetchUser(1);
    const posts = await fetchPosts(user.id);
    console.log("User:", user.name, "Posts:", posts.length);
  } catch (err) {
    console.error("Error:", err);
  }
}
loadData();`,
        question: "What's wrong with using await in a loop for independent requests?",
        answer: "await in a for loop runs requests sequentially. Use Promise.all() to run independent async operations in parallel: await Promise.all(ids.map(id => fetchUser(id)))"
      },
      {
        title: "Promise.all, race, allSettled",
        explanation: "Different combinators for different needs: all (all must succeed), race (first to settle wins), allSettled (wait for all regardless of outcome).",
        code: `const p1 = Promise.resolve("data-1");
const p2 = new Promise(res => setTimeout(() => res("data-2"), 100));
const p3 = Promise.reject("error!");

// all — fails fast if any rejects
Promise.all([p1, p2])
  .then(results => console.log("all:", results));

// allSettled — never rejects
Promise.allSettled([p1, p2, p3])
  .then(results => results.forEach(r =>
    console.log(r.status, r.value || r.reason)
  ));

// race — resolves/rejects with first settled
Promise.race([p1, p2])
  .then(first => console.log("race winner:", first));`,
        question: "When would you use Promise.allSettled over Promise.all?",
        answer: "Use allSettled when you need to handle all results regardless of failures — e.g. batch API calls where partial success is acceptable. Promise.all short-circuits on first rejection."
      }
    ]
  },
  {
    id: "hof", level: "intermediate", icon: "🧰", title: "Higher-Order Functions",
    desc: "map, filter, reduce, composition, currying",
    realWorld: "Data transformation pipelines in React (transforming API data for UI), Node.js middleware chains, and functional utilities all rely on HOFs.",
    steps: [
      {
        title: "map, filter, reduce",
        explanation: "The functional trio for transforming data. reduce is the most powerful — map and filter can be implemented with it.",
        code: `const orders = [
  { id: 1, amount: 120, status: "paid" },
  { id: 2, amount: 45,  status: "pending" },
  { id: 3, amount: 200, status: "paid" },
];

// Total of paid orders
const totalPaid = orders
  .filter(o => o.status === "paid")
  .map(o => o.amount)
  .reduce((sum, amt) => sum + amt, 0);

console.log("Total paid:", totalPaid); // 320

// Group by status using reduce
const grouped = orders.reduce((acc, order) => {
  if (!acc[order.status]) acc[order.status] = [];
  acc[order.status].push(order);
  return acc;
}, {});
console.log("Pending count:", grouped.pending.length);`,
        question: "Implement map using reduce.",
        answer: "arr.reduce((acc, item) => { acc.push(transform(item)); return acc; }, []). This shows reduce is a general fold operation from which map/filter are derived."
      },
      {
        title: "Currying & partial application",
        explanation: "Currying transforms fn(a,b,c) into fn(a)(b)(c). Enables partial application — pre-filling arguments to create specialized functions.",
        code: `// Curried function
const multiply = a => b => a * b;
const double = multiply(2);
const triple = multiply(3);

console.log(double(5));  // 10
console.log(triple(5));  // 15

// Real-world: configurable logger
const log = level => prefix => msg =>
  console.log("[" + level + "][" + prefix + "] " + msg);

const warn = log("WARN");
const warnAuth = warn("Auth");
warnAuth("Token expired"); // [WARN][Auth] Token expired

// Generic curry utility
const curry = fn => {
  const arity = fn.length;
  return function curried(...args) {
    return args.length >= arity
      ? fn(...args)
      : (...more) => curried(...args, ...more);
  };
};`,
        question: "What's the difference between currying and partial application?",
        answer: "Currying always produces unary (single-argument) functions. Partial application pre-fills some (but not necessarily one) arguments at a time. All curried functions use partial application, but not vice versa."
      }
    ]
  },
  {
    id: "modules", level: "intermediate", icon: "📁", title: "Modules & Bundling",
    desc: "ES Modules, CommonJS, tree shaking",
    realWorld: "Every modern web app uses modules. Understanding ES Module semantics matters for tree shaking, circular deps, and SSR/Node interop.",
    steps: [
      {
        title: "ESM vs CommonJS",
        explanation: "ES Modules are statically analyzed (enabling tree shaking). CommonJS is dynamic. Mixing them causes common errors in Node.js projects.",
        code: `// ESM syntax  (top-level, static — enables tree shaking)
//   export const add = (a, b) => a + b;
//   export default function main() {}
//   [import] { add } [from] [your-package];  // static, top-level only

// CommonJS syntax (traditional Node.js)
//   module.exports = { add };
//   const { add } = require([your-package]); // dynamic, anywhere

// Key differences:
const differences = [
  "ESM: static imports => enables tree shaking",
  "ESM: live bindings — imported values reflect updates",
  "CJS: dynamic — require() can be called anywhere",
  "CJS: synchronous — blocks until module is loaded",
  "ESM: strict mode by default",
];
differences.forEach(d => console.log(d));`,
        question: "Why can't you use require() in an ES Module file?",
        answer: "require() is a Node.js CJS runtime function, not part of the JS language spec. ESM files use import/export. You can use createRequire() from 'module' to use require in ESM if needed."
      },
      {
        title: "Dynamic imports & code splitting",
        explanation: "import() returns a Promise, enabling lazy loading. Critical for performance — only load code when needed.",
        code: `// Static load — bundled upfront (pseudo-syntax, not real JS here):
//   [import] { heavyLib } [from] './heavy.js';

// Dynamic load — returns a Promise, loads on demand:
//   const { Chart } = await [import]('./chart.js');

// Real-world patterns (shown as strings — not executed):
const patterns = {
  "Route splitting":    "React.lazy(() => dynImport('./Dashboard'))",
  "Polyfill on demand": "if (!window.X) await dynImport('x-polyfill')",
  "Feature flags":      "if (flag) { const m = await dynImport('./featureA'); }",
};

for (const [name, example] of Object.entries(patterns)) {
  console.log(name + ":");
  console.log("  " + example);
}

console.log("\\nAll dynamic imports return a Promise.");`,
        question: "How does tree shaking work and what enables it?",
        answer: "Tree shaking removes unused exports at build time. It requires ESM because static import/export syntax lets bundlers (Webpack, Rollup) statically analyze which exports are used without executing code."
      }
    ]
  },
  {
    id: "patterns", level: "intermediate", icon: "🏗️", title: "Design Patterns",
    desc: "Observer, Factory, Singleton, Module pattern",
    realWorld: "React's Context API is Observer. React hooks use Factory. Redux store is Singleton. Understanding patterns helps you design scalable systems.",
    steps: [
      {
        title: "Observer pattern (EventEmitter)",
        explanation: "Objects subscribe to events and get notified when they occur. Foundation of event-driven architecture.",
        code: `class EventEmitter {
  constructor() { this.events = {}; }

  on(event, listener) {
    if (!this.events[event]) this.events[event] = [];
    this.events[event].push(listener);
    return () => this.off(event, listener);
  }

  off(event, listener) {
    this.events[event] = (this.events[event] || [])
      .filter(l => l !== listener);
  }

  emit(event, ...args) {
    (this.events[event] || []).forEach(l => l(...args));
  }
}

const bus = new EventEmitter();
const unsub = bus.on("login", user => console.log("User logged in:", user));
bus.emit("login", "Alex");   // User logged in: Alex
bus.emit("login", "Jordan"); // User logged in: Jordan
unsub();                     // unsubscribe
bus.emit("login", "Sam");    // (no output)`,
        question: "How does this relate to React's useEffect dependency on external stores?",
        answer: "useSyncExternalStore follows this exact pattern — subscribe returns an unsubscribe function. Redux, Zustand, and custom stores all implement this subscribe/notify contract."
      },
      {
        title: "Factory & Singleton",
        explanation: "Factory creates objects without exposing construction logic. Singleton ensures one instance exists — useful for shared resources.",
        code: `// Factory pattern
function createUser(role) {
  const base = { canRead: true };
  if (role === "admin") return { ...base, canWrite: true, canDelete: true };
  if (role === "editor") return { ...base, canWrite: true };
  return base;
}
console.log(createUser("admin").canDelete); // true
console.log(createUser("viewer").canWrite); // undefined

// Singleton pattern
class Database {
  static instance = null;
  constructor(url) { this.url = url; this.connected = false; }

  static getInstance(url) {
    if (!Database.instance) {
      Database.instance = new Database(url);
    }
    return Database.instance;
  }
}
const db1 = Database.getInstance("postgres://localhost");
const db2 = Database.getInstance("postgres://other");
console.log(db1 === db2); // true — same instance`,
        question: "What's the risk of the Singleton pattern in tests?",
        answer: "Singletons carry state between tests. You need a way to reset the instance (e.g. a static reset() method or dependency injection) to avoid test pollution."
      }
    ]
  },
  {
    id: "perf", level: "advanced", icon: "⚡", title: "Performance & Memory",
    desc: "Debounce, throttle, memoization, memory leaks",
    realWorld: "Debounce search inputs, throttle scroll handlers, memoize expensive computations — essential skills for production-grade UIs.",
    steps: [
      {
        title: "Debounce & Throttle",
        explanation: "Debounce: delay execution until activity stops (search input). Throttle: limit execution rate (scroll/resize handlers).",
        code: `function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function throttle(fn, interval) {
  let lastTime = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastTime >= interval) {
      lastTime = now;
      return fn.apply(this, args);
    }
  };
}

const debouncedSearch = debounce(q => console.log("Search:", q), 300);
const throttledScroll = throttle(pos => console.log("Scroll:", pos), 100);

// Simulate rapid calls
debouncedSearch("j");
debouncedSearch("ja");
debouncedSearch("jav"); // only this fires (after 300ms)

throttledScroll(100);
throttledScroll(200); // skipped
throttledScroll(300); // skipped (within 100ms)`,
        question: "What's the key difference between debounce and throttle?",
        answer: "Debounce collapses rapid calls into one that fires after inactivity ends — good for 'wait until done typing'. Throttle ensures a function fires at most once per interval — good for 'don't overload during continuous events'."
      },
      {
        title: "Memoization & memory leaks",
        explanation: "Memoization caches results of expensive function calls. WeakMap-based caches prevent memory leaks by holding weak references.",
        code: `// Memoize with Map
function memoize(fn) {
  const cache = new Map();
  return function(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      console.log("Cache hit!");
      return cache.get(key);
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

const slowFib = n => n <= 1 ? n : slowFib(n-1) + slowFib(n-2);
const fastFib = memoize(slowFib);

console.log(fastFib(10)); // 55 (computed)
console.log(fastFib(10)); // Cache hit! 55

// Memory leak prevention with WeakMap
const domCache = new WeakMap();
function getMetadata(element) {
  if (!domCache.has(element)) {
    domCache.set(element, { processed: true, ts: Date.now() });
  }
  return domCache.get(element);
}
console.log("WeakMap entries are GC'd with their key object");`,
        question: "Why does WeakMap prevent memory leaks better than Map for DOM caching?",
        answer: "Map holds strong references — elements stay in memory even after removal from DOM. WeakMap holds weak references, so when the element is garbage-collected, its cache entry is too."
      }
    ]
  },
  {
    id: "meta", level: "advanced", icon: "🔮", title: "Metaprogramming",
    desc: "Proxy, Reflect, Symbols, property descriptors",
    realWorld: "Vue 3's reactivity system uses Proxy. Reflect ensures correct default behavior. Symbols enable library authors to add non-colliding properties.",
    steps: [
      {
        title: "Proxy & Reflect",
        explanation: "Proxy intercepts fundamental operations on objects (get, set, delete). Reflect provides the default behavior. Together they enable reactive systems.",
        code: `function reactive(obj) {
  return new Proxy(obj, {
    get(target, key, receiver) {
      console.log("Getting: " + String(key));
      return Reflect.get(target, key, receiver);
    },
    set(target, key, value, receiver) {
      console.log("Setting " + String(key) + " = " + value);
      const result = Reflect.set(target, key, value, receiver);
      return result;
    }
  });
}

const state = reactive({ count: 0, name: "App" });
state.count;       // Getting: count
state.count = 5;   // Setting count = 5
state.name;        // Getting: name`,
        question: "Why use Reflect.get() inside a Proxy instead of target[key]?",
        answer: "Reflect.get correctly handles the receiver (this binding) for getters. target[key] bypasses receiver, causing incorrect this inside getter functions. Always use Reflect methods in Proxy traps."
      },
      {
        title: "Symbols & property descriptors",
        explanation: "Symbols are unique keys that don't appear in for..in or JSON.stringify. Property descriptors control enumerable, writable, configurable behavior.",
        code: `// Symbol as unique key
const ID = Symbol("id");
const user = { name: "Alex", [ID]: 12345 };

console.log(user[ID]);          // 12345
console.log(Object.keys(user)); // ["name"] — Symbol hidden
console.log(JSON.stringify(user)); // {"name":"Alex"}

// Property descriptor
const config = {};
Object.defineProperty(config, "MAX_RETRIES", {
  value: 3,
  writable: false,
  enumerable: true,
  configurable: false
});
config.MAX_RETRIES = 99; // silently fails
console.log(config.MAX_RETRIES); // 3

// Well-known symbols
class Range {
  constructor(start, end) { this.start = start; this.end = end; }
  [Symbol.iterator]() {
    let curr = this.start;
    const end = this.end;
    return { next: () => curr <= end
      ? { value: curr++, done: false }
      : { done: true } };
  }
}
console.log([...new Range(1, 4)]); // [1, 2, 3, 4]`,
        question: "How do well-known Symbols let you customize language behavior?",
        answer: "Well-known Symbols (Symbol.iterator, Symbol.toPrimitive, Symbol.hasInstance etc.) are hooks the JS engine checks. Implementing them on your class changes how built-in operations (for..of, type coercion, instanceof) behave."
      }
    ]
  },
  {
    id: "gc", level: "advanced", icon: "🧹", title: "Garbage Collection & WeakRefs",
    desc: "GC algorithms, WeakRef, FinalizationRegistry",
    realWorld: "Large SPAs leak memory through forgotten event listeners, closures holding DOM refs, and growing caches. WeakRef enables safe caching without preventing GC.",
    steps: [
      {
        title: "How GC works in V8",
        explanation: "V8 uses generational GC: minor (Scavenger) for short-lived objects in young generation, major (Mark-Sweep/Compact) for old generation. Understanding this helps write GC-friendly code.",
        code: `// Common memory leak patterns

// 1. Detached DOM nodes (conceptual)
// let detachedEl;
// function createLeak() {
//   const el = document.createElement("div");
//   detachedEl = el; // reference survives DOM removal
// }

// 2. Forgotten timers — leak: interval never cleared
// setInterval(() => console.log("polling"), 1000);
// Fix: const id = setInterval(...); clearInterval(id) on cleanup

// 3. Closures holding large data
function processData(largeArray) {
  const summary = largeArray.length; // only need this
  return function report() {
    // largeArray is NOT captured here — good practice!
    return "Total: " + summary;
  };
}

const report = processData([1, 2, 3, 4, 5]);
console.log(report()); // Total: 5
console.log("Identify: timers, closures, DOM refs, event listeners");`,
        question: "What are the main causes of memory leaks in SPAs?",
        answer: "1) Uncleared timers/intervals. 2) Event listeners not removed when components unmount. 3) Closures unintentionally holding references to large data or DOM nodes. 4) Growing caches without eviction. 5) Circular references (less of an issue with modern mark-sweep GC)."
      },
      {
        title: "WeakRef & FinalizationRegistry",
        explanation: "WeakRef holds a weak reference — GC can collect the target. FinalizationRegistry runs a callback after an object is collected. Use sparingly — GC timing is non-deterministic.",
        code: `// WeakRef — safe reference that doesn't prevent GC
class ImageCache {
  constructor() { this.cache = new Map(); }

  set(key, image) {
    this.cache.set(key, new WeakRef(image));
  }

  get(key) {
    const ref = this.cache.get(key);
    if (!ref) return null;
    const img = ref.deref(); // null if GC'd
    if (!img) {
      this.cache.delete(key); // clean stale entry
      return null;
    }
    return img;
  }
}

// FinalizationRegistry — cleanup on GC
const registry = new FinalizationRegistry((heldValue) => {
  console.log("Cleaned up:", heldValue);
});

let resource = { data: "large buffer" };
registry.register(resource, "resource-cleanup-token");

console.log("WeakRef.deref() returns null after GC");
console.log("FinalizationRegistry callback fires post-GC");`,
        question: "Why shouldn't you rely on FinalizationRegistry for critical cleanup?",
        answer: "GC timing is non-deterministic and implementation-specific. The callback may run much later than expected, or not at all before process exit. Use it only for opportunistic cleanup, never for correctness-critical code."
      }
    ]
  },
  {
    id: "concurrency", level: "advanced", icon: "🧵", title: "Concurrency Patterns",
    desc: "Web Workers, SharedArrayBuffer, concurrency control",
    realWorld: "CPU-bound tasks (image processing, large data transforms) should run in Web Workers to avoid blocking the main thread. Concurrency control prevents API flood.",
    steps: [
      {
        title: "Web Workers",
        explanation: "Web Workers run JS in a separate thread with no DOM access. Communicate via postMessage. Shared state via SharedArrayBuffer + Atomics.",
        code: `// main.js
// const worker = new Worker('worker.js');
// worker.postMessage({ type: 'COMPUTE', data: largeArray });
// worker.onmessage = (e) => console.log('Result:', e.data);

// worker.js (runs in separate thread)
// self.onmessage = (e) => {
//   if (e.data.type === 'COMPUTE') {
//     const result = heavyComputation(e.data.data);
//     self.postMessage(result);
//   }
// };

// Simulating the concept:
function heavyComputation(n) {
  let result = 0;
  for (let i = 0; i < n; i++) result += i;
  return result;
}

// Without worker: blocks UI
console.log("Result:", heavyComputation(1000));
console.log("Web Workers run this off the main thread");`,
        question: "What can't Web Workers access and why?",
        answer: "Web Workers can't access the DOM, window, document, or parent scope variables. They're in a separate thread with no shared memory (except SharedArrayBuffer). Communication is only via postMessage (structured clone)."
      },
      {
        title: "Concurrency control: semaphore & queue",
        explanation: "Limit parallel async operations to avoid overwhelming APIs or servers. Essential for batch processing.",
        code: `// Limit concurrent async operations
async function pLimit(tasks, limit) {
  const results = [];
  const executing = new Set();

  for (const task of tasks) {
    const p = Promise.resolve().then(task);
    results.push(p);
    executing.add(p);
    p.finally(() => executing.delete(p));

    if (executing.size >= limit) {
      await Promise.race(executing);
    }
  }
  return Promise.all(results);
}

// Usage: max 3 concurrent API calls
const userIds = [1, 2, 3, 4, 5, 6, 7, 8];
const tasks = userIds.map(id => async () => {
  console.log("Fetching user", id);
  return id;
});

pLimit(tasks, 3).then(results =>
  console.log("All done:", results.length, "users")
);`,
        question: "Why is Promise.all with no limit risky for large arrays?",
        answer: "Promise.all fires all promises simultaneously. With 1000 items, you'd make 1000 concurrent requests — exhausting connections, hitting rate limits, or OOMing the server. Concurrency control (p-limit pattern) caps parallel ops."
      }
    ]
  }
];

function evalCode(code) {
  const logs = [];
  const c = {
    log: (...a) => logs.push(a.map(v => typeof v === "object" ? JSON.stringify(v) : String(v)).join(" ")),
    error: (...a) => logs.push("ERROR: " + a.map(v => String(v)).join(" ")),
  };
  try {
    new Function("console", code)(c);
    return { logs, error: null };
  } catch (e) {
    return { logs, error: e.message };
  }
}

const levelOrder = ["basic", "intermediate", "advanced"];

export default function CodeFlow() {
  const [screen, setScreen] = useState("home");
  const [activeTopic, setActiveTopic] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [completed, setCompleted] = useState({});
  const [xp, setXp] = useState(0);
  const [code, setCode] = useState("");
  const [output, setOutput] = useState([]);
  const [err, setErr] = useState(null);
  const [ran, setRan] = useState(false);
  const [showQ, setShowQ] = useState(false);
  const [showA, setShowA] = useState(false);
  const [flash, setFlash] = useState(false);
  const [filterLevel, setFilterLevel] = useState("all");

  const topic = activeTopic ? CURRICULUM.find(t => t.id === activeTopic) : null;
  const step = topic?.steps[activeStep];
  const lv = topic ? LEVELS[topic.level] : null;
  const totalTopics = CURRICULUM.length;
  const doneTopics = Object.keys(completed).filter(k => k.endsWith("_done")).length;

  const filtered = filterLevel === "all" ? CURRICULUM : CURRICULUM.filter(t => t.level === filterLevel);
  const grouped = levelOrder.reduce((acc, l) => {
    acc[l] = filtered.filter(t => t.level === l);
    return acc;
  }, {});

  function openTopic(id) {
    const t = CURRICULUM.find(x => x.id === id);
    setActiveTopic(id);
    setActiveStep(0);
    setCode(t.steps[0].code);
    setOutput([]); setErr(null); setRan(false);
    setShowQ(false); setShowA(false);
    setScreen("lesson");
  }

  function runCode() {
    const { logs, error } = evalCode(code);
    setOutput(logs); setErr(error); setRan(true);
  }

  function markDone() {
    const key = `${topic.id}_${activeStep}`;
    const isNew = !completed[key];
    if (isNew) {
      setCompleted(c => ({ ...c, [key]: true }));
      setXp(x => x + 20);
      setFlash(true);
      setTimeout(() => setFlash(false), 1000);
    }
    if (activeStep < topic.steps.length - 1) {
      const n = activeStep + 1;
      setActiveStep(n);
      setCode(topic.steps[n].code);
      setOutput([]); setErr(null); setRan(false);
      setShowQ(false); setShowA(false);
    } else {
      const doneKey = `${topic.id}_done`;
      if (!completed[doneKey]) {
        setCompleted(c => ({ ...c, [doneKey]: true }));
        setXp(x => x + 30);
      }
      setScreen("done");
    }
  }

  function topicProgress(id) {
    const t = CURRICULUM.find(x => x.id === id);
    if (!t) return 0;
    const d = t.steps.filter((_, i) => completed[`${id}_${i}`]).length;
    return Math.round((d / t.steps.length) * 100);
  }

  const s = {
    wrap: { fontFamily: "system-ui, sans-serif", minHeight: 400, background: "var(--color-background-primary, #fff)", color: "var(--color-text-primary, #111)" },
    hdr: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderBottom: "1px solid #e5e7eb" },
    logo: { fontWeight: 600, fontSize: 16, color: "var(--color-text-primary, #111)" },
    pill: (bg, color) => ({ background: bg, color, borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 500 }),
    btn: { border: "1px solid #d1d5db", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, background: "var(--color-background-primary, #fff)", color: "var(--color-text-primary, #111)", fontWeight: 500 },
    btnPrimary: (bg) => ({ background: bg, color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontSize: 14, fontWeight: 500 }),
    card: { background: "var(--color-background-primary, #fff)", border: "1px solid #e5e7eb", borderRadius: 12, padding: "14px 16px", cursor: "pointer" },
    editor: { width: "100%", minHeight: 160, fontFamily: "monospace", fontSize: 12.5, border: "1px solid #e5e7eb", borderRadius: 8, padding: 10, background: "#f9fafb", color: "#111", resize: "vertical", boxSizing: "border-box", lineHeight: 1.6 },
    output: { background: "#1e1e1e", borderRadius: 8, padding: "10px 12px", minHeight: 40, fontFamily: "monospace", fontSize: 12.5, color: "#C0DD97", marginTop: 8, lineHeight: 1.6 },
  };

  if (screen === "home") return (
    <div style={s.wrap}>
      <div style={s.hdr}>
        <div style={s.logo}>🧠 CodeFlow <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 400 }}>— JS Interview Prep</span></div>
        <div style={{ display: "flex", gap: 6 }}>
          <span style={s.pill("#E1F5EE", "#085041")}>⚡ {xp} XP</span>
          <span style={s.pill("#EEEDFE", "#26215C")}>{doneTopics}/{totalTopics} done</span>
        </div>
      </div>

      <div style={{ padding: "10px 14px 6px" }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
          {["all", ...levelOrder].map(l => (
            <button key={l} style={{ ...s.btn, background: filterLevel === l ? "#7F77DD" : "var(--color-background-primary, #fff)", color: filterLevel === l ? "#fff" : "var(--color-text-primary, #111)", border: filterLevel === l ? "none" : "1px solid #d1d5db" }} onClick={() => setFilterLevel(l)}>
              {l === "all" ? "All topics" : LEVELS[l].label}
            </button>
          ))}
        </div>
        <div style={{ height: 6, borderRadius: 6, background: "#e5e7eb", overflow: "hidden", marginBottom: 14 }}>
          <div style={{ height: "100%", width: `${Math.round((doneTopics / totalTopics) * 100)}%`, background: "#7F77DD", borderRadius: 6, transition: "width 0.4s" }} />
        </div>
      </div>

      {levelOrder.map(level => grouped[level].length > 0 && (
        <div key={level} style={{ padding: "0 14px 14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 500, ...s.pill(LEVELS[level].bg, LEVELS[level].dark) }}>{LEVELS[level].label}</span>
            <span style={{ fontSize: 12, color: "#6b7280" }}>{grouped[level].filter(t => completed[`${t.id}_done`]).length}/{grouped[level].length} completed</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
            {grouped[level].map(t => {
              const pct = topicProgress(t.id);
              const done = completed[`${t.id}_done`];
              return (
                <div key={t.id} style={{ ...s.card, borderColor: done ? LEVELS[t.level].color : "#e5e7eb", background: done ? LEVELS[t.level].bg : "var(--color-background-primary, #fff)" }} onClick={() => openTopic(t.id)}>
                  <div style={{ fontSize: 22, marginBottom: 4 }}>{t.icon}</div>
                  <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 2 }}>{t.title}</div>
                  <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 8, lineHeight: 1.4 }}>{t.desc}</div>
                  <div style={{ height: 3, borderRadius: 3, background: "#e5e7eb", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: LEVELS[t.level].color, borderRadius: 3 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  if (screen === "done") return (
    <div style={s.wrap}>
      <div style={s.hdr}>
        <button style={s.btn} onClick={() => setScreen("home")}>← Map</button>
        <span style={s.pill("#E1F5EE", "#085041")}>⚡ {xp} XP</span>
      </div>
      <div style={{ padding: 24, textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>{topic.icon}</div>
        <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Topic complete!</div>
        <div style={{ fontSize: 14, color: "#6b7280", marginBottom: 4 }}>{topic.title} — {LEVELS[topic.level].label}</div>
        <div style={{ fontSize: 13, color: "#1D9E75", fontWeight: 500, marginBottom: 20 }}>+50 XP earned</div>
        <div style={{ background: lv.bg, borderRadius: 8, padding: "10px 14px", fontSize: 13, color: lv.dark, marginBottom: 20, textAlign: "left" }}>
          <strong>Real-world:</strong> {topic.realWorld}
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
          {CURRICULUM.indexOf(topic) < CURRICULUM.length - 1 && (
            <button style={s.btnPrimary(lv.color)} onClick={() => { const next = CURRICULUM[CURRICULUM.indexOf(topic) + 1]; openTopic(next.id); }}>
              Next: {CURRICULUM[CURRICULUM.indexOf(topic) + 1].title} →
            </button>
          )}
          <button style={s.btn} onClick={() => setScreen("home")}>Back to map</button>
        </div>
      </div>
    </div>
  );

  // Lesson screen
  return (
    <div style={s.wrap}>
      {flash && (
        <div style={{ position: "fixed", top: "38%", left: "50%", transform: "translate(-50%,-50%)", background: lv.color, color: "#fff", borderRadius: 12, padding: "14px 28px", fontSize: 18, fontWeight: 600, zIndex: 999, pointerEvents: "none" }}>
          ✨ +20 XP
        </div>
      )}
      <div style={s.hdr}>
        <button style={s.btn} onClick={() => setScreen("home")}>← Map</button>
        <div style={{ flex: 1, margin: "0 10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#6b7280", marginBottom: 3 }}>
            <span>{topic.icon} {topic.title}</span>
            <span>{activeStep + 1}/{topic.steps.length}</span>
          </div>
          <div style={{ height: 5, borderRadius: 5, background: "#e5e7eb", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${((activeStep + 1) / topic.steps.length) * 100}%`, background: lv.color, borderRadius: 5, transition: "width 0.4s" }} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <span style={s.pill(lv.bg, lv.dark)}>{LEVELS[topic.level].label}</span>
          <span style={s.pill("#E1F5EE", "#085041")}>⚡ {xp}</span>
        </div>
      </div>

      <div style={{ padding: "12px 14px" }}>
        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 6 }}>{step.title}</div>

        <div style={{ background: lv.bg, borderLeft: `3px solid ${lv.color}`, borderRadius: 8, padding: "9px 13px", fontSize: 13, lineHeight: 1.65, marginBottom: 10 }}>
          {step.explanation}
        </div>

        <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 6, fontWeight: 500 }}>
          Real-world context: <span style={{ fontWeight: 400 }}>{topic.realWorld}</span>
        </div>

        <textarea style={s.editor} value={code} onChange={e => setCode(e.target.value)} spellCheck={false} rows={9} />

        <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
          <button style={s.btnPrimary("#1D9E75")} onClick={runCode}>▶ Run</button>
          <button style={s.btn} onClick={() => { setCode(step.code); setOutput([]); setErr(null); setRan(false); }}>Reset</button>
          <button style={{ ...s.btn, marginLeft: "auto" }} onClick={() => { setShowQ(q => !q); setShowA(false); }}>
            {showQ ? "Hide" : "Show"} question
          </button>
        </div>

        {ran && (
          <div style={s.output}>
            {err
              ? <span style={{ color: "#F09595" }}>Error: {err}</span>
              : output.length === 0
                ? <span style={{ color: "#888" }}>No output</span>
                : output.map((l, i) => <div key={i}>{l}</div>)
            }
          </div>
        )}

        {showQ && (
          <div style={{ marginTop: 10, background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: 8, padding: "10px 14px" }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Interview question</div>
            <div style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 8 }}>{step.question}</div>
            <button style={{ ...s.btn, fontSize: 12 }} onClick={() => setShowA(a => !a)}>
              {showA ? "Hide answer" : "Reveal answer"}
            </button>
            {showA && (
              <div style={{ marginTop: 8, background: lv.bg, borderRadius: 8, padding: "8px 12px", fontSize: 13, color: lv.dark, lineHeight: 1.65 }}>
                {step.answer}
              </div>
            )}
          </div>
        )}

        {ran && !err && (
          <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end" }}>
            <button style={s.btnPrimary(lv.color)} onClick={markDone}>
              {activeStep < topic.steps.length - 1 ? "Next →" : "Complete topic 🎉"}
            </button>
          </div>
        )}
      </div>
      <div style={{ height: 16 }} />
    </div>
  );
}