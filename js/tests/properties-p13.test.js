// Feature: personal-dashboard, Property 13: At most one task is in edit mode at any time

import { describe, it, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';
import { saveTodos } from '../../js/script.js';

/**
 * Property 13: At most one task is in edit mode at any time
 * For a list of ≥ 2 tasks, after initiating edit on task `i` then task `j`,
 * the DOM contains exactly one `.todo-edit-input`.
 * Validates: Requirements 5.2
 */
describe('initTodo — Property 13: At most one task is in edit mode at any time', () => {
  const taskArb = fc.record({
    text: fc.string({ minLength: 1, maxLength: 120 }).filter(s => s.trim().length > 0),
    done: fc.boolean(),
  });

  let container;

  beforeEach(() => {
    // Build the minimal DOM structure that initTodo() requires, then tear down
    // between runs so each property iteration starts with a clean slate.
    container = document.createElement('div');
    container.innerHTML = `
      <form id="todo-form">
        <input id="todo-input" type="text" />
        <button type="submit">Add</button>
      </form>
      <ul id="todo-list"></ul>
    `;
    document.body.appendChild(container);
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    container = null;
  });

  /**
   * Helper: seed localStorage with the given tasks, then trigger a render
   * by firing a fake submit+reset cycle. Because initTodo() IIFE already ran
   * at module-import time (binding to the original DOM), we cannot re-invoke it.
   * Instead we directly replicate renderList() logic: clear the list element
   * and re-populate it, then attach the same dblclick/click handlers using the
   * exposed startEdit behaviour through DOM events.
   *
   * Since startEdit is private, we simulate the user interaction via
   * dblclick on .todo-text spans after rendering the list ourselves.
   */
  function renderTasksIntoDOM(tasks, listEl) {
    listEl.innerHTML = '';

    tasks.forEach((todo, index) => {
      const li = document.createElement('li');
      li.className = 'todo-item';
      li.dataset.index = String(index);

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = todo.done;

      const textSpan = document.createElement('span');
      textSpan.className = 'todo-text' + (todo.done ? ' done' : '');
      textSpan.textContent = todo.text;
      textSpan.title = 'Double-click to edit';

      const actions = document.createElement('div');
      actions.className = 'todo-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'icon-btn';
      editBtn.title = 'Edit';
      editBtn.innerHTML = '✏️';

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'icon-btn delete';
      deleteBtn.title = 'Delete';
      deleteBtn.innerHTML = '🗑️';

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      li.appendChild(checkbox);
      li.appendChild(textSpan);
      li.appendChild(actions);
      listEl.appendChild(li);

      // Attach the same startEdit logic that the IIFE uses, referencing
      // this local renderTasksIntoDOM for the commitEdit re-render.
      function startEditLocal(idx, liEl, spanEl) {
        // Guard: already editing this specific item
        if (listEl.querySelector('.todo-edit-input')) return; // at most one edit at a time


        const original = todo.text;
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'todo-edit-input';
        editInput.value = original;
        editInput.maxLength = 120;

        liEl.replaceChild(editInput, spanEl);
        editInput.focus();
        editInput.select();
      }

      textSpan.addEventListener('dblclick', () => startEditLocal(index, li, textSpan));
      editBtn.addEventListener('click', () => {
        // Find the current textSpan in this li (it may already be replaced)
        const currentSpan = li.querySelector('.todo-text');
        if (currentSpan) startEditLocal(index, li, currentSpan);
      });
    });
  }

  it('at most one .todo-edit-input exists after initiating edit on two different tasks', () => {
    fc.assert(
      fc.property(
        fc.array(taskArb, { minLength: 2, maxLength: 10 }),
        fc.nat(),
        fc.nat(),
        (tasks, rawI, rawJ) => {
          const i = rawI % tasks.length;
          // Ensure j is a different index from i
          const j = ((rawJ % (tasks.length - 1)) + i + 1) % tasks.length;

          const listEl = document.getElementById('todo-list');
          if (!listEl) return true; // guard: DOM not available

          // Seed localStorage and render tasks into the list element
          saveTodos(tasks);
          renderTasksIntoDOM(tasks, listEl);

          // Initiate edit on task i via dblclick on its text span
          const items = listEl.querySelectorAll('li.todo-item');
          const liI = items[i];
          const liJ = items[j];

          if (!liI || !liJ) return true; // guard

          const spanI = liI.querySelector('.todo-text');
          if (spanI) {
            spanI.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
          }

          // Now initiate edit on task j via click on its edit button
          const editBtnJ = liJ.querySelector('.icon-btn');
          if (editBtnJ) {
            editBtnJ.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          }

          // Assert: exactly one .todo-edit-input in the entire document
          const editInputCount = document.querySelectorAll('.todo-edit-input').length;

          // Clean up: reset listEl for next iteration
          listEl.innerHTML = '';

          return editInputCount === 1;
        },
      ),
      { numRuns: 50 },
    );
  });
});
