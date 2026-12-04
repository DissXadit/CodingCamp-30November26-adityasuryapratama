# Implementation Plan: Personal Dashboard

## Overview

Verify and complete the existing implementation (`index.html`, `css/style.css`, `js/script.js`) against the requirements and design documents. The four JavaScript IIFEs are already in place; the tasks below confirm correctness, fill any gaps, and add property-based and unit tests for all 18 correctness properties defined in the design.

## Tasks

- [x] 1. Verify and complete HTML structure in index.html
  - Confirm the greeting section exposes `#datetime` and `#greeting` elements matching the design's `initGreeting` DOM contract
  - Confirm the timer section exposes `#timer-display`, `#timer-start`, `#timer-stop`, `#timer-reset` matching the design's `initTimer` DOM contract
  - Confirm the to-do section exposes `#todo-form`, `#todo-input`, `#todo-list` matching the design's `initTodo` DOM contract
  - Confirm the quick-links section exposes `#link-form`, `#link-name`, `#link-url`, `#link-list` matching the design's `initLinks` DOM contract
  - Confirm `<input id="todo-input">` has `maxlength="120"` and `<input id="link-name">` has `maxlength="30"` per Requirements 3.6 and 6.8
  - Confirm `<script src="js/script.js">` loads the single JS file per Requirement 9.5
  - _Requirements: 1.1, 2.1, 3.1, 6.1, 9.4, 9.5_

- [x] 2. Verify and complete CSS styling in css/style.css
  - Confirm dark-theme CSS custom properties (`--bg`, `--surface`, `--accent`, etc.) are defined on `:root` per Requirement 9.3
  - Confirm `.dashboard` uses `grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))` per Requirements 9.1 and 9.2
  - Confirm `.timer-display.running` applies the success colour and `.timer-display.finished` applies the danger colour per Requirements 2.9 and 2.10
  - Confirm `.todo-text.done` applies `text-decoration: line-through` per Requirement 4.3
  - Confirm `.link-chip` opens correctly in CSS (no blocking styles on `target` behaviour) and `.link-remove` button is styled per Requirements 7.1 and 7.4
  - Confirm `.empty-state` class is defined for both widgets per Requirements 3.8 and 6.10
  - _Requirements: 2.9, 2.10, 4.3, 9.1, 9.2, 9.3, 9.4_

- [x] 3. Set up the test infrastructure
  - Create the directory `js/tests/`
  - Create `js/tests/setup.js` that provides a lightweight `localStorage` mock (a plain `Map`-backed object) so tests can run in Node.js without a browser DOM
  - Install `fast-check` as a dev dependency via `npm init -y` (if no `package.json` exists) then `npm install --save-dev fast-check vitest`
  - Create `vitest.config.js` at the workspace root that points the test environment to `jsdom` and includes the setup file
  - _Requirements: (testing infrastructure — no direct requirement number, enables Properties 1–18)_

- [x] 4. Extract and export pure helper functions from js/script.js
  - Extract `getGreetingText`, `formatDate`, `formatTime12h`, and `pad` from `initGreeting` so they are importable in tests (export them or move to a `js/utils.js` module)
  - Extract `formatTime` from `initTimer` and export it
  - Extract `loadTodos`, `saveTodos`, `toggleDone`, `deleteTask` logic and `loadLinks`, `saveLinks`, `removeLink`, `normaliseUrl`, `faviconUrl` logic into exportable functions — either as standalone exports inside `script.js` (using `if (typeof module !== 'undefined')`) or in a separate `js/utils.js` file that `script.js` imports
  - Confirm the page still functions identically in the browser after the refactor
  - _Requirements: 1.1, 1.2, 1.4–1.7, 2.3, 3.2, 3.3, 3.7, 4.1, 4.4, 5.6, 6.2, 6.3, 6.5, 6.9, 7.2, 8.1, 8.2_

- [x] 5. Write property-based tests for greeting and date/time formatting (Properties 1–5)
  - [x] 5.1 Write property test for `formatTime` (timer) — Property 1
    - **Property 1: Time formatting produces valid MM:SS output**
    - For `fc.integer({ min: 0, max: 1500 })`, assert result matches `/^\d{2}:\d{2}$/` and `MM * 60 + SS === secs`
    - **Validates: Requirements 2.3**

  - [x] 5.2 Write property test for `tick` decrement — Property 2
    - **Property 2: Timer tick decrements remaining by exactly one**
    - For `fc.integer({ min: 1, max: 1500 })`, call `tick()` once and assert `remaining === r - 1`
    - **Validates: Requirements 2.2**

  - [x] 5.3 Write property test for `getGreetingText` — Property 3
    - **Property 3: Greeting text covers all 24 hours without gaps or overlaps**
    - For `fc.integer({ min: 0, max: 23 })`, assert result is exactly one of the four defined greeting strings with no unexpected value
    - **Validates: Requirements 1.4, 1.5, 1.6, 1.7**

  - [x] 5.4 Write property test for `formatDate` — Property 4
    - **Property 4: Date formatting round-trip preserves date components**
    - For `fc.date()`, assert the output contains the correct day name, month name, day number, and four-digit year as substrings
    - **Validates: Requirements 1.1**

  - [x] 5.5 Write property test for `formatTime12h` — Property 5
    - **Property 5: Time formatting preserves 12-hour clock components**
    - For `fc.date()`, assert result matches `HH:MM:SS AM|PM` with correct hour (1–12), padded minutes/seconds, and correct AM/PM
    - **Validates: Requirements 1.2**

- [x] 6. Write property-based tests for the to-do list (Properties 6–13)
  - [x] 6.1 Write property test for adding a valid task — Property 6
    - **Property 6: Adding a valid task grows the list by one**
    - For `fc.array(taskArb)` and a non-empty non-whitespace string, assert list length increases by exactly 1 and last element has `{ text: trimmed, done: false }`
    - **Validates: Requirements 3.2**

  - [x] 6.2 Write property test for whitespace task rejection — Property 7
    - **Property 7: Whitespace-only task submissions are rejected**
    - For `fc.string().filter(s => s.trim() === '')`, assert the stored list is unchanged after submission attempt
    - **Validates: Requirements 3.5**

  - [x] 6.3 Write property test for task persistence round-trip — Property 8
    - **Property 8: Task persistence round-trip**
    - For `fc.array(taskArb)`, assert `loadTodos()` after `saveTodos()` returns a structurally equivalent array
    - **Validates: Requirements 3.3, 3.7, 8.1**

  - [x] 6.4 Write property test for toggle completion — Property 9
    - **Property 9: Toggle completion inverts done state and persists**
    - For `fc.array(taskArb, { minLength: 1 })` and a valid index, assert `toggleDone(i)` flips exactly `tasks[i].done` and all others are unchanged
    - **Validates: Requirements 4.1, 4.2**

  - [x] 6.5 Write property test for task deletion — Property 10
    - **Property 10: Deleting a task removes exactly that task**
    - For `fc.array(taskArb, { minLength: 1 })` and a valid index, assert list length decreases by 1 and the deleted task is gone while all others remain
    - **Validates: Requirements 4.4, 4.5**

  - [x] 6.6 Write property test for valid edit commit — Property 11
    - **Property 11: Committing a valid edit updates and persists the task text**
    - For a task and a non-empty non-whitespace `newText`, assert the stored task's `text` equals `trim(newText)` after commit
    - **Validates: Requirements 5.6**

  - [x] 6.7 Write property test for whitespace edit preservation — Property 12
    - **Property 12: Committing whitespace-only text preserves original task text**
    - For a task with `original` text and a whitespace-only replacement, assert stored text remains `original`
    - **Validates: Requirements 5.7**

  - [x] 6.8 Write property test for single edit mode — Property 13
    - **Property 13: At most one task is in edit mode at any time**
    - For a list of ≥ 2 tasks, after initiating edit on task `i` then task `j`, assert the DOM contains exactly one `.todo-edit-input`
    - **Validates: Requirements 5.2**

- [x] 7. Write property-based tests for quick links (Properties 14–18)
  - [x] 7.1 Write property test for adding a valid link — Property 14
    - **Property 14: Adding a valid link grows the list by one and persists**
    - For `fc.array(linkArb)`, a non-empty name ≤ 30 chars, and a valid URL, assert list grows by 1 and `loadLinks()` contains the entry
    - **Validates: Requirements 6.2, 6.3**

  - [x] 7.2 Write property test for URL scheme normalisation — Property 15
    - **Property 15: URL scheme normalisation prepends https:// for schemeless URLs**
    - For `fc.string().filter(s => !/^https?:\/\//i.test(s))`, assert `normaliseUrl(s)` starts with `"https://"`
    - **Validates: Requirements 6.5**

  - [x] 7.3 Write property test for link persistence round-trip — Property 16
    - **Property 16: Link persistence round-trip**
    - For `fc.array(linkArb)`, assert `loadLinks()` after `saveLinks()` returns a structurally equivalent array
    - **Validates: Requirements 6.9, 8.2**

  - [x] 7.4 Write property test for link removal — Property 17
    - **Property 17: Removing a link removes exactly that link and persists**
    - For `fc.array(linkArb, { minLength: 1 })` and a valid index, assert list length decreases by 1 and the removed link is gone
    - **Validates: Requirements 7.2, 7.3**

  - [x] 7.5 Write property test for invalid JSON recovery — Property 18
    - **Property 18: Invalid JSON in localStorage is recovered gracefully**
    - For `fc.string().filter(s => { try { JSON.parse(s); return false; } catch { return true; } })`, assert `loadTodos()` and `loadLinks()` each return `[]` without throwing
    - **Validates: Requirements 8.5, 8.6**

- [x] 8. Checkpoint — Run all property-based tests
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Write example-based unit tests in js/tests/unit.test.js
  - [x] 9.1 Write unit tests for timer initialisation and button states
    - Assert `remaining === 1500` and display shows `"25:00"` on init
    - Assert Start button is disabled when `remaining === 0`
    - Assert Stop button is disabled when not running
    - Assert CSS class `running` applied while `isRunning === true` and `remaining > 0`
    - Assert CSS class `finished` applied when `remaining === 0`
    - _Requirements: 2.1, 2.4, 2.8, 2.9, 2.10_

  - [x] 9.2 Write unit tests for to-do list UI behaviour
    - Assert submitting an empty task does not add an item
    - Assert input is cleared after a task is added
    - Assert empty-state message appears when task list is empty
    - _Requirements: 3.4, 3.5, 3.8_

  - [x] 9.3 Write unit tests for quick links UI behaviour
    - Assert empty-state message appears when link list is empty
    - Assert add-link form with empty name is ignored
    - Assert add-link form with empty URL is ignored
    - Assert add-link with invalid URL after normalisation sets `customValidity`
    - Assert favicon `<img>` is removed on `onerror`
    - Assert link chip has `target="_blank"` and `rel="noopener noreferrer"`
    - _Requirements: 6.6, 6.7, 6.10, 6.11_

- [x] 10. Final checkpoint — Ensure all tests pass
  - Run `npx vitest --run` and confirm all property-based and unit tests pass with zero failures.
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Sub-tasks marked with `*` are optional and can be skipped for a faster MVP pass
- Each task references specific requirements for traceability
- The existing implementation in `index.html`, `css/style.css`, and `js/script.js` is the starting point — tasks 1 and 2 are verification/completion, not rewrites
- Task 4 (extracting pure functions) is a prerequisite for all property test tasks; the extraction must not change browser behaviour
- Property tests use **fast-check** as specified in the design; each test runs a minimum of 100 iterations
- Each property test file must include a tag comment: `// Feature: personal-dashboard, Property N: <title>`
- Unit tests live in `js/tests/unit.test.js`; property tests live in `js/tests/properties.test.js`
- Checkpoints in tasks 8 and 10 gate forward progress on a clean test run

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "2"] },
    { "id": 1, "tasks": ["3"] },
    { "id": 2, "tasks": ["4"] },
    { "id": 3, "tasks": ["5.1", "5.3", "6.1", "6.2", "6.3", "6.4", "6.5", "7.1", "7.2", "7.3", "7.4", "7.5"] },
    { "id": 4, "tasks": ["5.2", "5.4", "5.5", "6.6", "6.7", "6.8"] },
    { "id": 5, "tasks": ["8"] },
    { "id": 6, "tasks": ["9.1", "9.2", "9.3"] },
    { "id": 7, "tasks": ["10"] }
  ]
}
```
