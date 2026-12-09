// ボタン本体とその打鍵数 (type: 'BT' | 'FX')
export default function Button({ pressed, type, label, count }) {
  const base = type === 'BT' ? 'bt' : 'fx';
  return (
    <div className={`key key-${base}${pressed ? ' key-on' : ''}`}>
      <div className={`${base} ${base}-${pressed ? 'on' : 'off'}`} aria-label={label} />
      <div className={`count ${base}-count`}>{count}</div>
    </div>
  );
}
