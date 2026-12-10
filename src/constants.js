// コントローラ(FAUCE TWO / F2 eAcloud)のボタン・アナログ軸の割り当て

export const BUTTONS = [
  { key: 'BT_A', label: 'BT-A', type: 'BT', index: 1 },
  { key: 'BT_B', label: 'BT-B', type: 'BT', index: 2 },
  { key: 'BT_C', label: 'BT-C', type: 'BT', index: 3 },
  { key: 'BT_D', label: 'BT-D', type: 'BT', index: 4 },
  { key: 'FX_L', label: 'FX-L', type: 'FX', index: 5 },
  { key: 'FX_R', label: 'FX-R', type: 'FX', index: 6 },
];

export const AXES = {
  VOL_L: 0,
  VOL_R: 1,
};

// 優先して使用するコントローラのID(部分一致)
export const PREFERRED_GAMEPAD_ID = 'F2 eAcloud';

// 見た目のテーマ (index.css の [data-theme] と対応)
export const THEMES = [
  { id: 'eg', label: 'EG' },
  { id: 'vw', label: 'VW' },
  { id: 'simple', label: 'SIMPLE' },
  { id: 'simple-light', label: 'SIMPLE LIGHT' },
];
export const DEFAULT_THEME = 'eg';

// 打鍵数を毎日リセットする時刻 (ローカル時刻の時)
export const COUNT_RESET_HOUR = 5;

// ポーリング間隔 (4ms = 約250Hz)
// Chrome / Firefox はコントローラーの値を 4ms ごとに更新するので、それに合わせる
export const POLL_INTERVAL_MS = 4;
