export default function StatCard({ title, value, icon, color = "primary", subtitle }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon bg-${color}-subtle text-${color}`}>
        <i className={`bi ${icon}`}></i>
      </div>
      <div>
        <div className="stat-title">{title}</div>
        <div className="stat-value">{value}</div>
        {subtitle && <div className="stat-subtitle">{subtitle}</div>}
      </div>
    </div>
  );
}
