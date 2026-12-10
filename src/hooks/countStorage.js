import { BUTTONS, COUNT_RESET_HOUR } from '../constants';

const STORAGE_KEY = 'sdvx-counter:counts';

export const emptyCounts = () => Object.fromEntries(BUTTONS.map((b) => [b.key, 0]));

// 打鍵数の「1日」を表すキー。毎日 COUNT_RESET_HOUR 時 (ローカル時刻) に切り替わる。
// 例: リセットが5時なら、12/10 4:59 は "2026-12-09"、12/10 5:00 は "2026-12-10"
export const countDay = (now = new Date()) => {
  const d = new Date(now);
  d.setHours(d.getHours() - COUNT_RESET_HOUR);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// 保存された打鍵数を読み込む。日付が変わっていた場合や壊れている場合は 0 から始める
export const loadCounts = (day) => {
  const counts = emptyCounts();
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (saved?.day !== day) return counts;
    BUTTONS.forEach((b) => {
      const n = saved.counts?.[b.key];
      if (Number.isInteger(n) && n >= 0) counts[b.key] = n;
    });
  } catch {
    // ストレージが使えない・中身が壊れている場合は 0 から始める
  }
  return counts;
};

export const saveCounts = (day, counts) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ day, counts }));
  } catch {
    // ストレージが使えない環境では保存しない
  }
};
