/**
 * Unit tests for To-Do List UI behaviour
 * Requirements: 3.4, 3.5, 3.8
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';

const TODO_FORM_HTML = `
  <form id="todo-form">
    <input id="todo-input" type="text" />
    <button type="submit">Add</button>
  </form>
  <ul id="todo-list"></ul>
`;

describe('Todo List', () => {
  beforeEach(async () => {
    document.body.innerHTML = TODO_FORM_HTML;
    localStorage.clear();
    vi.resetModules();
    await import('../../js/script.js');
  });

  it('submitting an empty (whitespace-only) task does not add an item', () => {
    // Requirement 3.4: blank/whitespace input must be rejected
    const input = document.getElementById('todo-input');
    const form = document.getElementById('todo-form');
    const listEl = document.getElementById('todo-list');

    input.value = '   ';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    // List should still show the empty-state, not an <li>
    const items = listEl.querySelectorAll('li');
    expect(items.length).toBe(0);
  });

  it('clears the input field after a task is successfully added', () => {
    // Requirement 3.5: input resets to empty string on successful add
    const input = document.getElementById('todo-input');
    const form = document.getElementById('todo-form');

    input.value = 'Buy groceries';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(input.value).toBe('');
  });

  it('shows an empty-state message when there are no tasks', () => {
    // Requirement 3.8: empty list must display a placeholder/empty-state element
    const listEl = document.getElementById('todo-list');

    const emptyState = listEl.querySelector('.empty-state');
    expect(emptyState).not.toBeNull();
  });
});
