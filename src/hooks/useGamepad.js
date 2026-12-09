import { useEffect, useRef, useState } from 'react';
import { AXES, BUTTONS, POLL_INTERVAL_MS, PREFERRED_GAMEPAD_ID } from '../constants';

const mapButtons = (fn) =>
  Object.fromEntries(BUTTONS.map((b) => [b.key, fn(b)]));

const initialPressed = () => mapButtons(() => false);
const initialCounts = () => mapButtons(() => 0);
const initialAxes = () => ({ VOL_L: 0, VOL_R: 0 });

// 優先IDのコントローラがあればそれを、なければ最後に見つかったものを使う
const findGamepad = () => {
  const pads = Array.from(navigator.getGamepads?.() ?? []).filter(Boolean);
  return (
    pads.find((p) => p.id.includes(PREFERRED_GAMEPAD_ID)) ??
    pads[pads.length - 1] ??
    null
  );
};

/**
 * ゲームパッドを一定間隔でポーリングし、ボタンの押下状態・打鍵数・つまみの値を返す。
 */
export default function useGamepad() {
  const [pressed, setPressed] = useState(initialPressed);
  const [counts, setCounts] = useState(initialCounts);
  const [axes, setAxes] = useState(initialAxes);
  const prevPressed = useRef(initialPressed());

  useEffect(() => {
    const poll = () => {
      const pad = findGamepad();
      if (!pad) return;

      const next = mapButtons((b) => pad.buttons[b.index]?.pressed ?? false);
      const prev = prevPressed.current;

      // 押されていない -> 押された の変化を1打鍵としてカウント
      const newlyPressed = BUTTONS.filter((b) => !prev[b.key] && next[b.key]);
      if (newlyPressed.length > 0) {
        setCounts((c) => {
          const updated = { ...c };
          newlyPressed.forEach((b) => {
            updated[b.key] += 1;
          });
          return updated;
        });
      }

      if (BUTTONS.some((b) => prev[b.key] !== next[b.key])) {
        setPressed(next);
      }
      prevPressed.current = next;

      const volL = pad.axes[AXES.VOL_L] ?? 0;
      const volR = pad.axes[AXES.VOL_R] ?? 0;
      setAxes((a) =>
        a.VOL_L === volL && a.VOL_R === volR ? a : { VOL_L: volL, VOL_R: volR }
      );
    };

    const id = setInterval(poll, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  return { pressed, counts, total, axes };
}
