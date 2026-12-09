// axes: -1 〜 1 のつまみの値, side: 'L' | 'R'
export default function Vol({ axes, side }) {
  const style = { transform: `rotate(${(axes + 1) * Math.PI}rad)` };
  const sideClass = side === 'L' ? 'vol-l' : 'vol-r';
  return (
    <div className={`vol ${sideClass}`} style={style}>
      |
    </div>
  );
}
