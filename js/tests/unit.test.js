// Feature: personal-dashboard — Unit tests for Timer initialisation and button states

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { formatTime } from '../../js/script.js';

/**
 * Helper: build the four timer DOM elements and attach them to <body>.
 */
function buildTimerDOM() {
  document.body.innerHTML = `
    <div id="timer-display"></div>
    <button id="timer-start">Start</button>
    <button id="timer-stop">Stop</button>
    <button id="timer-reset">Reset</button>
  `;
}

/**
 * Load a fresh copy of the module so the IIFE re-runs against the
 * current DOM. Must be called AFTER buildTimerDOM().
 */
async function loadFreshModule() {
  vi.resetModules();
  await import('../../js/script.js');
}

describe('Timer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    buildTimerDOM();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.resetModules();
    document.body.innerHTML = '';
  });

  // ─── Test 1 ───────────────────────────────────────────────────────────────
  it('shows "25:00" on initialisation (remaining === 1500)', async () => {
    await loadFreshModule();

    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('25:00');

    // Also sanity-check the pure helper used by the IIFE:
    expect(formatTime(1500)).toBe('25:00');
  });

  // ─── Test 2 ───────────────────────────────────────────────────────────────
  it('disables Start button when remaining reaches 0', async () => {
    await loadFreshModule();

    const startBtn = document.getElementById('timer-start');
    const display = document.getElementById('timer-display');

    // Click Start, then run the full 1500 seconds of fake time
    startBtn.click();
    vi.advanceTimersByTime(1500 * 1000);

    // After timer expires the IIFE's render() sets startBtn.disabled = true
    expect(startBtn.disabled).toBe(true);
    expect(display.textContent).toBe('00:00');
  });

  // ─── Test 3 ───────────────────────────────────────────────────────────────
  it('Stop button is disabled in the initial (not-running) state', async () => {
    await loadFreshModule();

    const stopBtn = document.getElementById('timer-stop');
    expect(stopBtn.disabled).toBe(true);
  });

  // ─── Test 4 ───────────────────────────────────────────────────────────────
  it('applies CSS class "running" to display immediately after Start is clicked', async () => {
    await loadFreshModule();

    const startBtn = document.getElementById('timer-start');
    const display = document.getElementById('timer-display');

    expect(display.classList.contains('running')).toBe(false);

    startBtn.click();

    expect(display.classList.contains('running')).toBe(true);
    expect(display.classList.contains('finished')).toBe(false);
  });

  // ─── Test 5 ───────────────────────────────────────────────────────────────
  it('applies CSS class "finished" when remaining reaches 0', async () => {
    await loadFreshModule();

    const startBtn = document.getElementById('timer-start');
    const display = document.getElementById('timer-display');

    // Also verify the pure helper: formatTime(0) === '00:00'
    expect(formatTime(0)).toBe('00:00');

    // Start the timer and fast-forward the full 25 minutes
    startBtn.click();
    vi.advanceTimersByTime(1500 * 1000);

    expect(display.classList.contains('finished')).toBe(true);
    expect(display.classList.contains('running')).toBe(false);
  });
});
