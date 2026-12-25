import { formatMoney, shortMoney } from "../services/format";

// Simple bar chart made with plain CSS (no chart library needed).
// data = [{ date, label, total }, ...]
export default function SalesChart({ data }) {
  const max = Math.max(0, ...data.map((d) => d.total));

  if (max === 0) {
    return (
      <div className="text-center text-muted py-5">
        <i className="bi bi-bar-chart fs-1 d-block mb-2"></i>
        No sales in the last 7 days yet.
      </div>
    );
  }

  return (
    <div className="sales-chart">
      {data.map((d) => {
        const percent = (d.total / max) * 100;
        return (
          <div className="chart-col" key={d.date} title={`${d.label}: ${formatMoney(d.total)}`}>
            <div className="chart-value">{d.total > 0 ? shortMoney(d.total) : ""}</div>
            <div className="chart-bar-wrap">
              <div
                className="chart-bar"
                style={{ height: `${d.total > 0 ? Math.max(percent, 4) : 0}%` }}
              ></div>
            </div>
            <div className="chart-label">{d.label}</div>
          </div>
        );
      })}
    </div>
  );
}
