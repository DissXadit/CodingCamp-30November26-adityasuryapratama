/* ===================================================
   Personal Dashboard — script.js
   =================================================== */

const TODO_KEY = 'dashboard_todos';
const LINKS_KEY = 'dashboard_links';
const THEME_KEY = 'dashboard_theme';
const TIMER_DURATION_KEY = 'dashboard_timer_duration';


/* ─────────────────────────────────────────
   SHARED CONSTANTS
   ───────────────────────────────────────── */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];


/* ─────────────────────────────────────────
   GREETING HELPERS
   ───────────────────────────────────────── */
function pad(n) {
  return String(n).padStart(2, '0');
}

function getGreetingText(hour) {
  if (hour >= 5 && hour < 12) return 'Good morning! ☀️';
  if (hour >= 12 && hour < 17) return 'Good afternoon! 🌤️';
  if (hour >= 17 && hour < 21) return 'Good evening! 🌇';
  return 'Good night! 🌙';
}

function formatDate(date) {
  return `${DAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function formatTime12h(date) {
  const h = date.getHours();
  const m = date.getMinutes();
  const s = date.getSeconds();
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${pad(h12)}:${pad(m)}:${pad(s)} ${ampm}`;
}


/* ─────────────────────────────────────────
   THEME & SETTINGS
   ───────────────────────────────────────── */

function getTheme() {
  return localStorage.getItem(THEME_KEY) || 'dark';
}

function setTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
  if (theme === 'light') {
    document.body.classList.add('light-mode');
  } else {
    document.body.classList.remove('light-mode');
  }
  updateThemeToggleButton();
}

function updateThemeToggleButton() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  btn.textContent = getTheme() === 'light' ? '☀️' : '🌙';
}

function getTimerDuration() {
  return parseInt(localStorage.getItem(TIMER_DURATION_KEY)) || 25;
}

function setTimerDuration(minutes) {
  localStorage.setItem(TIMER_DURATION_KEY, minutes);
}


/* ─────────────────────────────────────────
   TIMER HELPERS
   ───────────────────────────────────────── */
function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Factory that returns a testable timer state object.
 * The browser IIFE uses its own private state; this factory
 * is provided purely for property-based tests (Property 2).
 *
 * @param {number} [initial=1500] - starting remaining seconds
 * @returns {{ tick: Function, getRemaining: Function, setRemaining: Function }}
 */
function createTimerState(initial = 1500) {
  let remaining = initial;

  function tick() {
    if (remaining <= 0) return;
    remaining--;
  }

  function getRemaining() {
    return remaining;
  }

  function setRemaining(r) {
    remaining = r;
  }

  return { tick, getRemaining, setRemaining };
}


/* ─────────────────────────────────────────
   TO-DO HELPERS
   ───────────────────────────────────────── */
function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(TODO_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTodos(todos) {
  localStorage.setItem(TODO_KEY, JSON.stringify(todos));
}

/**
 * Toggle the done state of item at `index` in the provided array,
 * save to localStorage, and return the updated array.
 *
 * @param {number} index
 * @param {Array}  [todos] - optional override (uses loadTodos() if omitted)
 * @returns {Array} updated todos
 */
function toggleDone(index, todos) {
  const list = todos !== undefined ? todos : loadTodos();
  list[index].done = !list[index].done;
  saveTodos(list);
  return list;
}

/**
 * Remove the task at `index` from the provided array,
 * save to localStorage, and return the updated array.
 *
 * @param {number} index
 * @param {Array}  [todos] - optional override (uses loadTodos() if omitted)
 * @returns {Array} updated todos
 */
function deleteTask(index, todos) {
  const list = todos !== undefined ? todos : loadTodos();
  list.splice(index, 1);
  saveTodos(list);
  return list;
}


/* ─────────────────────────────────────────
   QUICK LINKS HELPERS
   ───────────────────────────────────────── */
function loadLinks() {
  try {
    return JSON.parse(localStorage.getItem(LINKS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveLinks(links) {
  localStorage.setItem(LINKS_KEY, JSON.stringify(links));
}

function normaliseUrl(raw) {
  if (!/^https?:\/\//i.test(raw)) {
    return 'https://' + raw;
  }
  return raw;
}

function faviconUrl(url) {
  try {
    const origin = new URL(url).origin;
    return `https://www.google.com/s2/favicons?sz=16&domain_url=${encodeURIComponent(origin)}`;
  } catch {
    return null;
  }
}

/**
 * Remove the link at `index` from the provided array,
 * save to localStorage, and return the updated array.
 *
 * @param {number} index
 * @param {Array}  [links] - optional override (uses loadLinks() if omitted)
 * @returns {Array} updated links
 */
function removeLink(index, links) {
  const list = links !== undefined ? links : loadLinks();
  list.splice(index, 1);
  saveLinks(list);
  return list;
}


/* ─────────────────────────────────────────
   GREETING  (IIFE — only runs when DOM elements are present)
   ───────────────────────────────────────── */
(function initGreeting() {
  if (typeof document === 'undefined') return;
  const datetimeEl = document.getElementById('datetime');
  const greetingEl = document.getElementById('greeting');
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (!datetimeEl || !greetingEl) return;

  // Initialize theme
  setTheme(getTheme());

  // Theme toggle
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = getTheme();
      setTheme(currentTheme === 'light' ? 'dark' : 'light');
    });
  }

  function update() {
    const now = new Date();
    datetimeEl.textContent = `${formatDate(now)} · ${formatTime12h(now)}`;
    greetingEl.textContent = getGreetingText(now.getHours());
  }

  update();
  setInterval(update, 1000);
})();


/* ─────────────────────────────────────────
   FOCUS TIMER  (IIFE — only runs when DOM elements are present)
   ───────────────────────────────────────── */
(function initTimer() {
  if (typeof document === 'undefined') return;

  const display = document.getElementById('timer-display');
  const startBtn = document.getElementById('timer-start');
  const stopBtn = document.getElementById('timer-stop');
  const resetBtn = document.getElementById('timer-reset');
  const durationInput = document.getElementById('timer-duration');
  if (!display || !startBtn || !stopBtn || !resetBtn) return;

  let totalSeconds = getTimerDuration() * 60;
  let remaining = totalSeconds;
  let interval = null;
  let isRunning = false;

  if (durationInput) {
    durationInput.value = getTimerDuration();
  }

  function render() {
    display.textContent = formatTime(remaining);

    display.classList.remove('running', 'finished');
    if (remaining === 0) {
      display.classList.add('finished');
    } else if (isRunning) {
      display.classList.add('running');
    }

    startBtn.disabled = isRunning || remaining === 0;
    stopBtn.disabled = !isRunning;
  }

  function tick() {
    if (remaining <= 0) {
      clearInterval(interval);
      isRunning = false;
      render();
      return;
    }
    remaining--;
    render();
  }

  startBtn.addEventListener('click', () => {
    if (isRunning || remaining === 0) return;
    isRunning = true;
    interval = setInterval(tick, 1000);
    render();
  });

  stopBtn.addEventListener('click', () => {
    if (!isRunning) return;
    clearInterval(interval);
    isRunning = false;
    render();
  });

  resetBtn.addEventListener('click', () => {
    clearInterval(interval);
    isRunning = false;
    remaining = totalSeconds;
    render();
  });

  // Duration change handler
  if (durationInput) {
    durationInput.addEventListener('change', () => {
      const newDuration = Math.max(1, Math.min(60, parseInt(durationInput.value) || 25));
      durationInput.value = newDuration;
      setTimerDuration(newDuration);

      if (!isRunning) {
        totalSeconds = newDuration * 60;
        remaining = totalSeconds;
        render();
      }
    });
  }

  render();
})();


/* ─────────────────────────────────────────
   TO-DO LIST  (IIFE — only runs when DOM elements are present)
   ───────────────────────────────────────── */
(function initTodo() {
  if (typeof document === 'undefined') return;
  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const listEl = document.getElementById('todo-list');
  if (!form || !input || !listEl) return;

  /* ── Render ── */
  function renderList() {
    const todos = loadTodos();
    listEl.innerHTML = '';

    if (todos.length === 0) {
      listEl.innerHTML = '<p class="empty-state">No tasks yet. Add one above!</p>';
      return;
    }

    todos.forEach((todo, index) => {
      const li = document.createElement('li');
      li.className = 'todo-item';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = todo.done;
      checkbox.addEventListener('change', () => {
        toggleDone(index);
        renderList();
      });

      const textSpan = document.createElement('span');
      textSpan.className = 'todo-text' + (todo.done ? ' done' : '');
      textSpan.textContent = todo.text;
      textSpan.title = 'Double-click to edit';
      textSpan.addEventListener('dblclick', () => startEdit(index, li, textSpan));

      const actions = document.createElement('div');
      actions.className = 'todo-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'icon-btn';
      editBtn.title = 'Edit';
      editBtn.innerHTML = '✏️';
      editBtn.addEventListener('click', () => startEdit(index, li, textSpan));

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'icon-btn delete';
      deleteBtn.title = 'Delete';
      deleteBtn.innerHTML = '🗑️';
      deleteBtn.addEventListener('click', () => {
        deleteTask(index);
        renderList();
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      li.appendChild(checkbox);
      li.appendChild(textSpan);
      li.appendChild(actions);
      listEl.appendChild(li);
    });
  }

  /* ── Add ── */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    const todos = loadTodos();
    todos.push({ text, done: false });
    saveTodos(todos);
    input.value = '';
    renderList();
  });

  /* ── Inline edit ── */
  function startEdit(index, li, textSpan) {
    if (listEl.querySelector('.todo-edit-input')) return; // at most one edit at a time

    const todos = loadTodos();
    const original = todos[index].text;

    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'todo-edit-input';
    editInput.value = original;
    editInput.maxLength = 120;

    li.replaceChild(editInput, textSpan);
    editInput.focus();
    editInput.select();

    function commitEdit() {
      const newText = editInput.value.trim();
      if (newText && newText !== original) {
        const freshTodos = loadTodos();
        freshTodos[index].text = newText;
        saveTodos(freshTodos);
      }
      renderList();
    }

    editInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') commitEdit();
      if (e.key === 'Escape') renderList(); // cancel
    });

    editInput.addEventListener('blur', commitEdit);
  }

  renderList();
})();


/* ─────────────────────────────────────────
   QUICK LINKS  (IIFE — only runs when DOM elements are present)
   ───────────────────────────────────────── */
(function initLinks() {
  if (typeof document === 'undefined') return;
  const form = document.getElementById('link-form');
  const nameInput = document.getElementById('link-name');
  const urlInput = document.getElementById('link-url');
  const container = document.getElementById('link-list');
  if (!form || !nameInput || !urlInput || !container) return;

  /* ── Render ── */
  function renderLinks() {
    const links = loadLinks();
    container.innerHTML = '';

    if (links.length === 0) {
      container.innerHTML = '<p class="empty-state">No links yet. Add one above!</p>';
      return;
    }

    links.forEach((link, index) => {
      const chip = document.createElement('a');
      chip.className = 'link-chip';
      chip.href = link.url;
      chip.target = '_blank';
      chip.rel = 'noopener noreferrer';
      chip.title = link.url;

      const favicon = faviconUrl(link.url);
      if (favicon) {
        const img = document.createElement('img');
        img.src = favicon;
        img.alt = '';
        img.className = 'link-chip-favicon';
        img.onerror = () => img.remove();
        chip.appendChild(img);
      }

      const label = document.createTextNode(link.name);
      chip.appendChild(label);

      const removeBtn = document.createElement('button');
      removeBtn.className = 'link-remove';
      removeBtn.title = 'Remove';
      removeBtn.innerHTML = '✕';
      removeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        removeLink(index);
        renderLinks();
      });

      chip.appendChild(removeBtn);
      container.appendChild(chip);
    });
  }

  /* ── Add ── */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    let url = urlInput.value.trim();

    if (!name || !url) return;

    url = normaliseUrl(url);

    // Basic URL validation
    try {
      new URL(url);
    } catch {
      urlInput.setCustomValidity('Please enter a valid URL.');
      urlInput.reportValidity();
      return;
    }

    urlInput.setCustomValidity('');

    const links = loadLinks();
    links.push({ name, url });
    saveLinks(links);

    nameInput.value = '';
    urlInput.value = '';
    renderLinks();
  });

  renderLinks();
})();


/* ─────────────────────────────────────────
   EXPORTS  (ES module — consumed by tests)
   ───────────────────────────────────────── */
export {
  // Greeting helpers
  pad,
  getGreetingText,
  formatDate,
  formatTime12h,
  // Timer helpers
  formatTime,
  createTimerState,
  // To-do helpers
  loadTodos,
  saveTodos,
  toggleDone,
  deleteTask,
  // Quick-links helpers
  loadLinks,
  saveLinks,
  normaliseUrl,
  faviconUrl,
  removeLink,
};
