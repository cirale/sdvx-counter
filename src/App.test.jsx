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

test('keeps counts after reloading on the same day', () => {
  vi.setSystemTime(new Date(2026, 11, 10, 22, 0));
  const first = render(<SDVX />);
  setPad(makePad([1]));
  setPad(makePad([]));
  setPad(makePad([5]));
  first.unmount();

  vi.setSystemTime(new Date(2026, 11, 11, 4, 59)); // 翌日の 4:59 はまだ同じ日
  const { container } = render(<SDVX />);
  expect(totalOf(container)).toBe('2');
  expect(container.querySelector('.bt-count')).toHaveTextContent('1');
});

test('resets counts saved before 5:00 when reopened after 5:00', () => {
  vi.setSystemTime(new Date(2026, 11, 11, 4, 59));
  const first = render(<SDVX />);
  setPad(makePad([1]));
  first.unmount();

  vi.setSystemTime(new Date(2026, 11, 11, 5, 0));
  const { container } = render(<SDVX />);
  expect(totalOf(container)).toBe('0');
});

test('resets counts at 5:00 while the page stays open', () => {
  vi.setSystemTime(new Date(2026, 11, 11, 4, 59, 59));
  const { container } = render(<SDVX />);
  setPad(makePad([1]));
  setPad(makePad([]));
  expect(totalOf(container)).toBe('1');

  act(() => {
    vi.advanceTimersByTime(1000); // 5:00:00 を過ぎる
  });
  expect(totalOf(container)).toBe('0');

  setPad(makePad([2]));
  expect(totalOf(container)).toBe('1');
});

test('ignores broken saved counts', () => {
  localStorage.setItem('sdvx-counter:counts', '{broken');
  const { container } = render(<SDVX />);
  expect(totalOf(container)).toBe('0');
});

test('uses the EG theme by default and switches to VW', () => {
  render(<SDVX />);
  expect(document.documentElement.dataset.theme).toBe('eg');
  expect(screen.getByRole('button', { name: 'EG' })).toHaveAttribute('aria-pressed', 'true');

  fireEvent.click(screen.getByRole('button', { name: 'VW' }));

  expect(document.documentElement.dataset.theme).toBe('vw');
  expect(screen.getByRole('button', { name: 'VW' })).toHaveAttribute('aria-pressed', 'true');
  expect(localStorage.getItem('sdvx-counter:theme')).toBe('vw');
});

test('restores the saved theme', () => {
  localStorage.setItem('sdvx-counter:theme', 'vw');
  render(<SDVX />);
  expect(document.documentElement.dataset.theme).toBe('vw');
});

test('?theme= in the URL takes priority over the saved theme', () => {
  localStorage.setItem('sdvx-counter:theme', 'vw');
  window.history.replaceState(null, '', '/?theme=eg');
  render(<SDVX />);
  expect(document.documentElement.dataset.theme).toBe('eg');
});

test('ignores an unknown theme name', () => {
  window.history.replaceState(null, '', '/?theme=unknown');
  render(<SDVX />);
  expect(document.documentElement.dataset.theme).toBe('eg');
});
