import { useEffect, useState } from 'react';
import { DEFAULT_THEME, THEMES } from '../constants';

const STORAGE_KEY = 'sdvx-counter:theme';

const isTheme = (id) => THEMES.some((t) => t.id === id);

// URL の ?theme= を最優先し、なければ前回選んだテーマ、それもなければ既定のテーマ
const readInitialTheme = () => {
  const fromUrl = new URLSearchParams(window.location.search).get('theme');
  if (isTheme(fromUrl)) return fromUrl;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isTheme(saved)) return saved;
  } catch {
    // ストレージが使えない環境では保存しない
  }
  return DEFAULT_THEME;
};

/**
 * 現在のテーマを <html data-theme="..."> に反映し、選択をブラウザに保存する。
 */
export default function useTheme() {
  const [theme, setTheme] = useState(readInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ストレージが使えない環境では保存しない
    }
  }, [theme]);

  return [theme, setTheme];
}
