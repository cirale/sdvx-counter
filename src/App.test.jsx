import { vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import SDVX from './App';
import { POLL_INTERVAL_MS } from './constants';

// ボタン index 0〜6 と軸 2 本を持つ偽のゲームパッド
const makePad = (pressedIndexes = [], axes = [0, 0]) => ({
  id: 'F2 eAcloud (Vendor: 1ccf Product: 101c)',
  buttons: Array.from({ length: 7 }, (_, i) => ({ pressed: pressedIndexes.includes(i) })),
  axes,
});

let currentPad = null;

beforeEach(() => {
  vi.useFakeTimers();
  currentPad = null;
  navigator.getGamepads = () => [currentPad];
});

afterEach(() => {
  vi.useRealTimers();
  delete navigator.getGamepads;
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.history.replaceState(null, '', '/');
});

const setPad = (pad) => {
  currentPad = pad;
  act(() => {
    vi.advanceTimersByTime(POLL_INTERVAL_MS + 1);
  });
};

const totalOf = (container) => container.querySelector('.total-value').textContent;

test('renders total counter starting at zero', () => {
  const { container } = render(<SDVX />);
  expect(screen.getByText('TOTAL')).toBeInTheDocument();
  expect(totalOf(container)).toBe('0');
});

test('counts a press only on the off -> on transition', () => {
  const { container } = render(<SDVX />);
  const btCounts = () =>
    Array.from(container.querySelectorAll('.bt-count')).map((el) => el.textContent);

  setPad(makePad([1])); // BT-A 押下
  setPad(makePad([1])); // 押しっぱなし: カウントしない
  setPad(makePad([])); // 離す
  setPad(makePad([1, 4])); // BT-A と BT-D 同時押し

  expect(btCounts()).toEqual(['2', '0', '0', '1']);
  expect(totalOf(container)).toBe('3');
  expect(container.querySelectorAll('.bt-on')).toHaveLength(2);
  expect(container.querySelectorAll('.key-bt.key-on')).toHaveLength(2);
});

test('counts FX presses and reflects knob rotation', () => {
  const { container } = render(<SDVX />);

  setPad(makePad([5, 6], [0.5, -1]));

  const fxCounts = Array.from(container.querySelectorAll('.fx-count')).map((el) => el.textContent);
  expect(fxCounts).toEqual(['1', '1']);
  const rotation = (selector) =>
    parseFloat(container.querySelector(selector).style.transform.match(/rotate\(([-\d.]+)rad\)/)[1]);
  expect(rotation('.vol-l .vol-knob')).toBeCloseTo(1.5 * Math.PI, 4);
  expect(rotation('.vol-r .vol-knob')).toBeCloseTo(0, 4);
});

test('knob glows while turning and fades out afterwards', () => {
  const { container } = render(<SDVX />);

  setPad(makePad([], [0.2, 0]));
  expect(container.querySelector('.vol-l')).toHaveClass('vol-active');
  expect(container.querySelector('.vol-r')).not.toHaveClass('vol-active');

  act(() => {
    vi.advanceTimersByTime(300);
  });
  expect(container.querySelector('.vol-l')).not.toHaveClass('vol-active');
});

test('stops polling after unmount', () => {
  const { unmount } = render(<SDVX />);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

test('uses the classic theme by default and switches to neon', () => {
  render(<SDVX />);
  expect(document.documentElement.dataset.theme).toBe('classic');
  expect(screen.getByRole('button', { name: 'CLASSIC' })).toHaveAttribute('aria-pressed', 'true');

  fireEvent.click(screen.getByRole('button', { name: 'NEON' }));

  expect(document.documentElement.dataset.theme).toBe('neon');
  expect(screen.getByRole('button', { name: 'NEON' })).toHaveAttribute('aria-pressed', 'true');
  expect(localStorage.getItem('sdvx-counter:theme')).toBe('neon');
});

test('restores the saved theme', () => {
  localStorage.setItem('sdvx-counter:theme', 'neon');
  render(<SDVX />);
  expect(document.documentElement.dataset.theme).toBe('neon');
});

test('?theme= in the URL takes priority over the saved theme', () => {
  localStorage.setItem('sdvx-counter:theme', 'neon');
  window.history.replaceState(null, '', '/?theme=classic');
  render(<SDVX />);
  expect(document.documentElement.dataset.theme).toBe('classic');
});

test('ignores an unknown theme name', () => {
  window.history.replaceState(null, '', '/?theme=unknown');
  render(<SDVX />);
  expect(document.documentElement.dataset.theme).toBe('classic');
});
