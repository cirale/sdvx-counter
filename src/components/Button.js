// type: 'BT' | 'FX'
export default function Button({ pressed, type }) {
  const base = type === 'BT' ? 'bt' : 'fx';
  return <div className={`${base} ${base}-${pressed ? 'on' : 'off'}`}></div>;
}
