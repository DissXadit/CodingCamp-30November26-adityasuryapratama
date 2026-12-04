# Design Document

## Overview

The Personal Dashboard is a zero-dependency, single-page web application that runs entirely in the browser. It presents four independent widgets — a live date/time greeting, a 25-minute focus timer, a to-do list, and a quick-links launcher — in one screen. All state is persisted in `localStorage`; no server, build step, or transpiler is involved.

The implementation is intentionally minimal: one HTML file, one CSS file, one JavaScript file. Each widget is encapsulated in an Immediately Invoked Function Expression (IIFE) inside `js/script.js`, giving each its own private scope without polluting the global namespace.

### Technology Constraints

- **Language/runtime**: Standard HTML5, CSS3, ECMAScript 2017 — no frameworks, no transpilation
- **Persistence**: `window.localStorage` only
- **Files**: `index.html`, `css/style.css`, `js/script.js` — no additional files
- **Target browsers**: Current releases of Chrome, Firefox, and Edge

---

## Architecture

The application has no server side and no build pipeline. Everything executes at page-load time inside the browser.

```mermaid
graph TD
    Browser["Browser (HTML5)"]
    HTML["index.html\n(structure)"]
    CSS["css/style.css\n(presentation)"]
    JS["js/script.js\n(behaviour)"]
    LS["localStorage\n(persistence)"]

    Browser --> HTML
    HTML --> CSS
    HTML --> JS
    JS -->|read/write| LS

    subgraph "js/script.js IIFEs"
        G["initGreeting()"]
        T["initTimer()"]
        TD["initTodo()"]
        LM["initLinks()"]
    end

    JS --> G
    JS --> T
    JS --> TD
    JS --> LM
```

Each IIFE is fully self-contained:

| IIFE | Owns | Reads from storage | Writes to storage |
|---|---|---|---|
| `initGreeting` | `#datetime`, `#greeting` | — | — |
| `initTimer` | `#timer-display`, `#timer-start`, `#timer-stop`, `#timer-reset` | — | — |
| `initTodo` | `#todo-form`, `#todo-input`, `#todo-list` | `dashboard_todos` | `dashboard_todos` |
| `initLinks` | `#link-form`, `#link-name`, `#link-url`, `#link-list` | `dashboard_links` | `dashboard_links` |

No widget communicates with another. There is no shared state object or event bus.

---

## Components and Interfaces

### 1. Greeting Widget (`initGreeting`)

Runs a 1-second `setInterval` that reads `new Date()` and updates two DOM elements.

**Pure helper functions** (no side effects, unit-testable in isolation):

```
getGreetingText(hour: number): string
  - hour ∈ [5, 11]  → "Good morning! ☀️"
  - hour ∈ [12, 16] → "Good afternoon! 🌤️"
  - hour ∈ [17, 20] → "Good evening! 🌇"
  - hour ∈ [0,4] ∪ [21,23] → "Good night! 🌙"

formatDate(date: Date): string
  → "DayOfWeek, MonthName DD, YYYY"

formatTime12h(date: Date): string
  → "HH:MM:SS AM|PM"  (12-hour, zero-padded)

pad(n: number): string
  → String(n).padStart(2, '0')
```

**Side-effectful entry point**:

```
update(): void
  Calls formatDate, formatTime12h, getGreetingText,
  writes results to datetimeEl.textContent and greetingEl.textContent
```

### 2. Focus Timer (`initTimer`)

A countdown state machine driven by `setInterval`.

**State variables** (private to the IIFE):

| Variable | Type | Initial value |
|---|---|---|
| `remaining` | `number` | `1500` |
| `interval` | `number \| null` | `null` |
| `isRunning` | `boolean` | `false` |

**State transitions**:

```mermaid
stateDiagram-v2
    [*] --> Idle : page load (remaining=1500)
    Idle --> Running : Start clicked (remaining > 0)
    Running --> Paused : Stop clicked
    Paused --> Running : Start clicked
    Running --> Finished : remaining reaches 0
    Paused --> Idle : Reset clicked
    Running --> Idle : Reset clicked
    Finished --> Idle : Reset clicked
```

**Functions**:

```
formatTime(secs: number): string
  → "MM:SS" zero-padded for secs ∈ [0, 1500]

render(): void
  Updates display text, CSS classes (running/finished), button disabled states

tick(): void
  Called each second while running.
  Decrements remaining by 1, calls render().
  If remaining reaches 0, clears interval, sets isRunning=false, calls render().
```

**Button→state mapping**:

| Button | Precondition | Effect |
|---|---|---|
| Start | `!isRunning && remaining > 0` | `isRunning=true`, start interval |
| Stop | `isRunning` | clear interval, `isRunning=false` |
| Reset | any | clear interval, `isRunning=false`, `remaining=1500` |

### 3. To-Do List (`initTodo`)

Manages a persistent array of task objects in `localStorage`.

**Task schema**:

```typescript
interface Task {
  text: string;   // 1–120 characters, non-whitespace
  done: boolean;
}
```

**Storage key**: `"dashboard_todos"`

**Core functions**:

```
loadTodos(): Task[]
  Reads localStorage["dashboard_todos"].
  Returns parsed JSON array, or [] if missing or invalid JSON.

saveTodos(todos: Task[]): void
  Writes JSON.stringify(todos) to localStorage["dashboard_todos"].

renderList(): void
  Calls loadTodos(), clears #todo-list, renders each task as an <li>
  with checkbox, text span, edit button, delete button.
  If empty, shows an empty-state <p>.

toggleDone(index: number): void
  Loads, inverts todos[index].done, saves, re-renders.

deleteTask(index: number): void
  Loads, splices at index, saves, re-renders.

startEdit(index, li, textSpan): void
  Replaces textSpan with an <input> pre-filled with current text.
  Commits on Enter or blur; cancels on Escape.
  Guards against double-entry (checks for existing .todo-edit-input).
```

**Add-task flow**:

```
form submit
  → trim input.value
  → if empty/whitespace: return
  → loadTodos(), push {text, done:false}, saveTodos()
  → input.value = ''
  → renderList()
```

**Edit-commit rules**:
- New text non-empty and different from original → update and save
- New text empty or whitespace-only → discard change, restore original
- Escape before blur → `renderList()` immediately (cancels without save)

### 4. Quick Links (`initLinks`)

Manages a persistent array of link objects in `localStorage`.

**Link schema**:

```typescript
interface Link {
  name: string;  // 1–30 characters
  url:  string;  // valid absolute URL, scheme normalised to https://
}
```

**Storage key**: `"dashboard_links"`

**Core functions**:

```
loadLinks(): Link[]
  Reads localStorage["dashboard_links"].
  Returns parsed JSON array, or [] if missing or invalid JSON.

saveLinks(links: Link[]): void
  Writes JSON.stringify(links) to localStorage["dashboard_links"].

normaliseUrl(raw: string): string
  If raw does not match /^https?:\/\//i, prepend "https://".

renderLinks(): void
  Calls loadLinks(), renders each link as an <a class="link-chip">
  with favicon <img>, label text, and remove button.
  If empty, shows an empty-state <p>.

removeLink(index: number): void
  Loads, splices at index, saves, re-renders.

faviconUrl(url: string): string | null
  Returns Google Favicon Service URL for the origin, or null on parse error.
```

**Add-link flow**:

```
form submit
  → trim name and url inputs
  → if name empty OR url empty: return
  → normaliseUrl(url)
  → try new URL(normalised) — if throws: setCustomValidity, reportValidity, return
  → setCustomValidity('')
  → loadLinks(), push {name, url}, saveLinks()
  → clear both inputs
  → renderLinks()
```

---

## Data Models

### localStorage Layout

Both keys store a JSON array. The dashboard reads each key once per operation and writes back the full array.

**`"dashboard_todos"` — `Task[]`**

```json
[
  { "text": "Review pull request", "done": false },
  { "text": "Write tests",         "done": true  }
]
```

| Field | Type | Constraints |
|---|---|---|
| `text` | string | 1–120 chars, must contain at least one non-whitespace character |
| `done` | boolean | `true` = completed, `false` = pending |

**`"dashboard_links"` — `Link[]`**

```json
[
  { "name": "GitHub", "url": "https://github.com" },
  { "name": "Docs",   "url": "https://developer.mozilla.org" }
]
```

| Field | Type | Constraints |
|---|---|---|
| `name` | string | 1–30 chars |
| `url` | string | valid absolute URL starting with `http://` or `https://` |

### Error Recovery

Both `loadTodos` and `loadLinks` wrap `JSON.parse` in a `try/catch`. Any parse error silently returns `[]`, preventing unhandled exceptions from crashing the page. This matches Requirements 8.5 and 8.6.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Time formatting produces valid MM:SS output

*For any* integer `secs` in the range [0, 1500], `formatTime(secs)` produces a string matching the pattern `MM:SS` where MM is the zero-padded minutes and SS is the zero-padded seconds, and `MM * 60 + SS === secs`.

**Validates: Requirements 2.3**

---

### Property 2: Timer tick decrements remaining by exactly one

*For any* remaining value `r` in the range [1, 1500], calling `tick()` once reduces `remaining` to exactly `r - 1`.

**Validates: Requirements 2.2**

---

### Property 3: Greeting text covers all 24 hours without gaps or overlaps

*For any* integer `hour` in [0, 23], `getGreetingText(hour)` returns exactly one of the four greeting strings, each corresponding to its defined time range: morning [5–11], afternoon [12–16], evening [17–20], night [21–23, 0–4]. No hour produces an unexpected string.

**Validates: Requirements 1.4, 1.5, 1.6, 1.7**

---

### Property 4: Date formatting round-trip preserves date components

*For any* `Date` object, `formatDate(date)` produces a string that contains the correct day-of-week name, full month name, numeric day-of-month, and four-digit year as substrings, all matching the input date's local components.

**Validates: Requirements 1.1**

---

### Property 5: Time formatting preserves 12-hour clock components

*For any* `Date` object, `formatTime12h(date)` produces a string in the form `HH:MM:SS AM|PM` where the hour is correct in 12-hour representation (1–12), minutes and seconds are zero-padded and correct, and the AM/PM indicator matches whether the local hour is below or at/above 12.

**Validates: Requirements 1.2**

---

### Property 6: Adding a valid task grows the list by one

*For any* task list and any non-empty, non-whitespace string `text` of length ≤ 120, adding that text via the add-task operation increases the stored task list length by exactly 1, and the last element has `{ text: trimmed(text), done: false }`.

**Validates: Requirements 3.2**

---

### Property 7: Whitespace-only task submissions are rejected

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), submitting it as a task text leaves the stored task list unchanged.

**Validates: Requirements 3.5**

---

### Property 8: Task persistence round-trip

*For any* array of `Task` objects, calling `saveTodos(tasks)` followed by `loadTodos()` returns an array structurally equivalent to the original (same length, same `text` and `done` values in the same order).

**Validates: Requirements 3.3, 3.7, 8.1**

---

### Property 9: Toggle completion inverts done state and persists

*For any* task list of length ≥ 1 and any valid index `i`, calling `toggleDone(i)` flips `tasks[i].done` to its opposite value, leaves all other tasks unchanged, and `loadTodos()` subsequently reflects the updated state.

**Validates: Requirements 4.1, 4.2**

---

### Property 10: Deleting a task removes exactly that task

*For any* task list of length ≥ 1 and any valid index `i`, calling `deleteTask(i)` reduces the list length by exactly 1, removes the task that was at index `i`, and `loadTodos()` subsequently contains no reference to that task while all others remain.

**Validates: Requirements 4.4, 4.5**

---

### Property 11: Committing a valid edit updates and persists the task text

*For any* task and any non-empty, non-whitespace replacement string `newText` different from the original, committing the edit updates that task's `text` to `trim(newText)` and `loadTodos()` subsequently returns the updated text.

**Validates: Requirements 5.6**

---

### Property 12: Committing whitespace-only text preserves original task text

*For any* task with text `original` and any whitespace-only replacement string, committing the edit leaves the task's `text` equal to `original` in both memory and storage.

**Validates: Requirements 5.7**

---

### Property 13: At most one task is in edit mode at any time

*For any* task list and any two indices `i` and `j`, after initiating edit on task `i` and then on task `j`, the DOM contains exactly one element with the class `todo-edit-input`.

**Validates: Requirements 5.2**

---

### Property 14: Adding a valid link grows the list by one and persists

*For any* link list, any non-empty `name` string of length ≤ 30, and any string that forms a valid URL after scheme normalisation, adding that link increases the stored link list length by exactly 1 and `loadLinks()` subsequently contains an entry with the correct name and normalised URL.

**Validates: Requirements 6.2, 6.3**

---

### Property 15: URL scheme normalisation prepends https:// for schemeless URLs

*For any* URL string that does not begin with `http://` or `https://`, the `normaliseUrl` function returns a string beginning with `"https://"` followed by the original input.

**Validates: Requirements 6.5**

---

### Property 16: Link persistence round-trip

*For any* array of `Link` objects, calling `saveLinks(links)` followed by `loadLinks()` returns an array structurally equivalent to the original.

**Validates: Requirements 6.9, 8.2**

---

### Property 17: Removing a link removes exactly that link and persists

*For any* link list of length ≥ 1 and any valid index `i`, calling `removeLink(i)` reduces the list length by exactly 1 and `loadLinks()` subsequently no longer contains the link that was at index `i`, while all others remain.

**Validates: Requirements 7.2, 7.3**

---

### Property 18: Invalid JSON in localStorage is recovered gracefully

*For any* string that is not valid JSON stored under `"dashboard_todos"` or `"dashboard_links"`, calling `loadTodos()` or `loadLinks()` respectively returns an empty array `[]` without throwing any exception.

**Validates: Requirements 8.5, 8.6**

---

## Error Handling

### localStorage Parse Errors (Requirements 8.5, 8.6)

Both `loadTodos` and `loadLinks` wrap `JSON.parse` in `try/catch`. Any error (including `SyntaxError` from corrupt data) is silently caught and the function returns `[]`. The widget then renders as if no data exists. This prevents a corrupted storage key from crashing any widget.

### URL Validation (Requirements 6.7)

After scheme normalisation, the add-link handler passes the URL through `new URL(url)`. If the constructor throws, `setCustomValidity` marks the URL input invalid and `reportValidity()` shows the browser's native validation UI. The link is not added. The custom validity is cleared on the next valid submission so the input does not remain permanently invalid.

### Timer Boundary (Requirement 2.7)

The `tick` function checks `remaining <= 0` at the start of each call, not just at `remaining === 0`. This guards against any clock drift or multiple rapid calls that could theoretically push `remaining` below zero.

### Edit Mode Guard (Requirement 5.2)

`startEdit` checks for an existing `.todo-edit-input` inside the target `<li>` before creating a new one. If one is already present, the function returns immediately — protecting against double-click races or programmatic calls while an edit is in progress.

### Favicon Load Errors (implicit)

Each `<img>` rendered for a link's favicon attaches an `onerror` handler that removes the image element if the favicon fails to load. This prevents broken-image icons in the UI.

---

## Testing Strategy

### Approach

The testing strategy uses two complementary layers:

1. **Property-based tests** for all universal properties identified above — these exercise each pure function or storage helper with many randomised inputs to surface edge cases that example tests miss.
2. **Example-based unit tests** for specific event-driven behaviours, button state transitions, and UI class applications that do not benefit from input variation.

Integration testing at the browser level (manual or automated with Playwright/WebdriverIO) is used for cross-browser compatibility smoke tests and end-to-end flows.

### Property-Based Testing

The property-based testing library for this project is **[fast-check](https://github.com/dubzzz/fast-check)** (JavaScript), which works in Node.js and in-browser environments without a build step when loaded from a CDN or as an ES module.

Each property test runs a **minimum of 100 iterations**. Configuration example:

```javascript
fc.assert(fc.property(arb, (input) => { /* assertion */ }), { numRuns: 100 });
```

Each test must include a tag comment referencing its design property:

```javascript
// Feature: personal-dashboard, Property 6: Adding a valid task grows the list by one
```

**Property test file**: `js/tests/properties.test.js`

Properties to implement as property-based tests (referencing the Correctness Properties section above):

| Property | Arbitraries needed |
|---|---|
| P1 — formatTime MM:SS | `fc.integer({ min: 0, max: 1500 })` |
| P2 — tick decrements by 1 | `fc.integer({ min: 1, max: 1500 })` |
| P3 — greeting covers all hours | `fc.integer({ min: 0, max: 23 })` |
| P4 — date formatting | `fc.date()` |
| P5 — time formatting 12h | `fc.date()` |
| P6 — adding valid task | `fc.array(taskArb)`, `fc.string(1, 120).filter(s => s.trim().length > 0)` |
| P7 — whitespace task rejected | `fc.string().filter(s => s.trim() === '')` |
| P8 — task persistence round-trip | `fc.array(taskArb)` |
| P9 — toggle inverts done | `fc.array(taskArb, { minLength: 1 })`, `fc.nat()` (mod length) |
| P10 — delete removes exactly one | `fc.array(taskArb, { minLength: 1 })`, `fc.nat()` |
| P11 — valid edit commits | `taskArb`, `fc.string(1,120).filter(s => s.trim().length > 0)` |
| P12 — whitespace edit preserves | `taskArb`, `fc.string().filter(s => s.trim() === '')` |
| P13 — single edit mode | `fc.array(taskArb, { minLength: 2 })`, two indices |
| P14 — adding valid link | `fc.array(linkArb)`, `fc.string(1,30)`, valid URL arb |
| P15 — URL normalisation | `fc.string().filter(s => !/^https?:\/\//i.test(s))` |
| P16 — link persistence round-trip | `fc.array(linkArb)` |
| P17 — removeLink exact removal | `fc.array(linkArb, { minLength: 1 })`, `fc.nat()` |
| P18 — invalid JSON recovery | `fc.string().filter(s => { try { JSON.parse(s); return false; } catch { return true; } })` |

**Arbitraries**:

```javascript
const taskArb = fc.record({
  text: fc.string(1, 120).filter(s => s.trim().length > 0),
  done: fc.boolean()
});

const linkArb = fc.record({
  name: fc.string(1, 30),
  url:  fc.webUrl()   // fast-check built-in
});
```

### Example-Based Unit Tests

**Unit test file**: `js/tests/unit.test.js`

Cover the following behaviours that do not suit PBT:

- Timer initialises with `remaining === 1500` and display shows `"25:00"`
- Start button is disabled when `remaining === 0`
- Stop button is disabled when not running
- CSS class `running` is applied while `isRunning === true` and `remaining > 0`
- CSS class `finished` is applied when `remaining === 0`
- Submitting an empty task does not add an item
- Input is cleared after a task is added
- Empty-state message appears when task list is empty
- Empty-state message appears when link list is empty
- Add-link form with empty name is ignored
- Add-link form with empty URL is ignored
- Add-link with invalid URL after normalisation sets `customValidity`
- Favicon `<img>` is removed on `onerror`
- Link chip opens in `target="_blank"` with `rel="noopener noreferrer"`

### Integration / Smoke Tests

Manual verification in Chrome, Firefox, and Edge for Requirements 10.1–10.4:

1. Open `index.html` directly from the filesystem (`file://` protocol)
2. Confirm all four widgets render without console errors
3. Add a task, reload, confirm it persists
4. Add a link, reload, confirm it persists
5. Run the timer to zero, confirm finished state

No automated browser test infrastructure is required by these requirements; manual testing satisfies Requirement 10.
