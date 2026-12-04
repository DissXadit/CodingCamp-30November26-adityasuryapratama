/**
 * Unit tests for Quick Links UI behaviour
 * Requirements: 6.6, 6.7, 6.10, 6.11
 *
 * Each test sets up the DOM, resets modules, and re-imports script.js so the
 * initLinks IIFE runs fresh against the prepared DOM.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';

// ─── Helper: build the minimal DOM that initLinks requires ───────────────────
function setupLinksDom() {
  document.body.innerHTML = `
    <form id="link-form">
      <input id="link-name" type="text" maxlength="30" />
      <input id="link-url"  type="url"  />
      <button type="submit">Add</button>
    </form>
    <div id="link-list"></div>
  `;
}

// ─── Helper: submit the link form with given values ──────────────────────────
function submitLinkForm(name, url) {
  const nameInput = document.getElementById('link-name');
  const urlInput = document.getElementById('link-url');
  nameInput.value = name;
  urlInput.value = url;
  document.getElementById('link-form').dispatchEvent(
    new Event('submit', { bubbles: true, cancelable: true })
  );
}

describe('Quick Links', () => {

  // Reset modules + DOM before each test so the IIFE always runs fresh
  beforeEach(async () => {
    vi.resetModules();
    localStorage.clear();
    setupLinksDom();
    // Dynamically import AFTER DOM is ready so initLinks IIFE sees the elements
    await import('../script.js');
  });

  // ── 1. Empty-state message ────────────────────────────────────────────────
  it('shows empty-state message when link list is empty', () => {
    // localStorage has no links (cleared in beforeEach)
    // initLinks ran on import and called renderLinks()
    const list = document.getElementById('link-list');
    const emptyEl = list.querySelector('.empty-state');
    expect(emptyEl).not.toBeNull();
  });

  // ── 2. Empty name is ignored ──────────────────────────────────────────────
  it('ignores form submission when name is empty', () => {
    const list = document.getElementById('link-list');

    // Submit with blank name but valid URL
    submitLinkForm('', 'https://example.com');

    // List should still show empty-state (no link added)
    expect(list.querySelector('.empty-state')).not.toBeNull();
    expect(list.querySelectorAll('.link-chip').length).toBe(0);
  });

  // ── 3. Empty URL is ignored ───────────────────────────────────────────────
  it('ignores form submission when URL is empty', () => {
    const list = document.getElementById('link-list');

    // Submit with valid name but blank URL
    submitLinkForm('Example', '');

    // List should still show empty-state (no link added)
    expect(list.querySelector('.empty-state')).not.toBeNull();
    expect(list.querySelectorAll('.link-chip').length).toBe(0);
  });

  // ── 4. Invalid URL after normalisation sets customValidity ────────────────
  it('sets customValidity when URL is invalid after normalisation', () => {
    // 'not a valid url !!!' has no scheme so normaliseUrl prepends 'https://'
    // 'https://not a valid url !!!' then fails new URL(), triggering setCustomValidity
    submitLinkForm('Test', 'not a valid url !!!');

    const urlInput = document.getElementById('link-url');
    // The IIFE calls urlInput.setCustomValidity('Please enter a valid URL.')
    expect(urlInput.validity.customError).toBe(true);
    expect(urlInput.validationMessage).not.toBe('');
  });

  // ── 5. Favicon <img> is removed on onerror ────────────────────────────────
  it('removes favicon img from DOM when it fires an error event', () => {
    // Add a valid link so a chip (and favicon img) are rendered
    submitLinkForm('Example', 'https://example.com');

    const list = document.getElementById('link-list');
    const img = list.querySelector('img.link-chip-favicon');
    expect(img).not.toBeNull(); // sanity-check: img was rendered

    // Simulate the favicon failing to load
    img.dispatchEvent(new Event('error'));

    // The onerror handler calls img.remove(), so it should be gone
    expect(list.querySelector('img.link-chip-favicon')).toBeNull();
  });

  // ── 6. Link chip has correct target and rel attributes ────────────────────
  it('renders link chip with target="_blank" and rel="noopener noreferrer"', () => {
    submitLinkForm('Example', 'https://example.com');

    const list = document.getElementById('link-list');
    const chip = list.querySelector('a.link-chip');
    expect(chip).not.toBeNull();
    expect(chip.target).toBe('_blank');
    expect(chip.rel).toBe('noopener noreferrer');
  });

});
