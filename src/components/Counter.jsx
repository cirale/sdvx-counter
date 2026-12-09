// ボタンごとの打鍵数 (type: 'BT' | 'FX')
export function ButtonCounter({ count, type }) {
  const base = type === 'BT' ? 'bt' : 'fx';
  return <div className={`${base} ${base}-count`}>{count}</div>;
}

// 合計打鍵数
export function TotalCounter({ label, count }) {
  return <div className="total">{`${label}: ${count}`}</div>;
}
