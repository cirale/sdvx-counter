import { act, render, screen } from '@testing-library/react';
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
  jest.useFakeTimers();
  currentPad = null;
  navigator.getGamepads = () => [currentPad];
});

afterEach(() => {
  jest.useRealTimers();
  delete navigator.getGamepads;
});

const setPad = (pad) => {
  currentPad = pad;
  act(() => {
    jest.advanceTimersByTime(POLL_INTERVAL_MS + 1);
  });
};

test('renders total counter starting at zero', () => {
  render(<SDVX />);
  expect(screen.getByText('Total: 0')).toBeInTheDocument();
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
  expect(screen.getByText('Total: 3')).toBeInTheDocument();
  expect(container.querySelectorAll('.bt-on')).toHaveLength(2);
});

test('counts FX presses and reflects knob rotation', () => {
  const { container } = render(<SDVX />);

  setPad(makePad([5, 6], [0.5, -1]));

  const fxCounts = Array.from(container.querySelectorAll('.fx-count')).map((el) => el.textContent);
  expect(fxCounts).toEqual(['1', '1']);
  expect(container.querySelector('.vol-l').style.transform).toBe(`rotate(${1.5 * Math.PI}rad)`);
  expect(container.querySelector('.vol-r').style.transform).toBe('rotate(0rad)');
});

test('stops polling after unmount', () => {
  const { unmount } = render(<SDVX />);
  unmount();
  expect(jest.getTimerCount()).toBe(0);
});
