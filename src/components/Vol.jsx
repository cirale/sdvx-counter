import { useEffect, useRef, useState } from 'react';

// つまみを回してからグローが消えるまでの時間
const ACTIVE_MS = 200;

// axes: -1 〜 1 のつまみの値, side: 'L' | 'R'
export default function Vol({ axes, side, label }) {
  const [active, setActive] = useState(false);
  const prev = useRef(axes);

  useEffect(() => {
    if (prev.current === axes) return undefined;
    prev.current = axes;
    setActive(true);
    const id = setTimeout(() => setActive(false), ACTIVE_MS);
    return () => clearTimeout(id);
  }, [axes]);

  const sideClass = side === 'L' ? 'vol-l' : 'vol-r';
  const style = { transform: `rotate(${(axes + 1) * Math.PI}rad)` };

  return (
    <div className={`vol ${sideClass}${active ? ' vol-active' : ''}`}>
      <div className="vol-ring">
        <div className="vol-knob" style={style}>
          <div className="vol-indicator" />
        </div>
      </div>
      <span className="vol-label">{label}</span>
    </div>
  );
}
