// 合計打鍵数
export default function TotalCounter({ count }) {
  return (
    <div className="total">
      <span className="total-label">TOTAL</span>
      <span className="total-value">{count}</span>
    </div>
  );
}
