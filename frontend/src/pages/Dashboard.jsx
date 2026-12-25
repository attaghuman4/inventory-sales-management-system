import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import StatCard from "../components/StatCard";
import SalesChart from "../components/SalesChart";
import Loading from "../components/Loading";
import AlertMessage from "../components/AlertMessage";
import { dashboardApi, getErrorMessage } from "../services/api";
import { formatDateTime, formatMoney } from "../services/format";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const loadStats = () => {
    setLoading(true);
    dashboardApi
      .get()
      .then((res) => setStats(res.data))
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading && !stats) return <Loading text="Loading dashboard..." />;

  return (
    <div>
      <AlertMessage message={message} onClose={() => setMessage(null)} />

      {!stats ? (
        <div className="card-box text-center py-5">
          <p className="mb-3">Dashboard data could not be loaded.</p>
          <button className="btn btn-primary" onClick={loadStats}>
            <i className="bi bi-arrow-clockwise me-1"></i> Try again
          </button>
        </div>
      ) : (
        <>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <p className="text-muted mb-0">Overview of your business, updated live.</p>
            <button className="btn btn-outline-primary btn-sm" onClick={loadStats} disabled={loading}>
              <i className="bi bi-arrow-clockwise me-1"></i> Refresh
            </button>
          </div>

          {/* Statistic cards */}
          <div className="stat-grid mb-4">
            <StatCard title="Total Products" value={stats.total_products} icon="bi-box-seam" color="primary" />
            <StatCard title="Total Customers" value={stats.total_customers} icon="bi-people" color="info" />
            <StatCard title="Total Employees" value={stats.total_employees} icon="bi-person-badge" color="secondary" />
            <StatCard
              title="Total Sales"
              value={stats.total_sales}
              subtitle={`Revenue: ${formatMoney(stats.total_revenue)}`}
              icon="bi-receipt"
              color="success"
            />
            <StatCard
              title="Inventory Quantity"
              value={stats.total_inventory_quantity.toLocaleString()}
              subtitle="units in stock"
              icon="bi-boxes"
              color="warning"
            />
          </div>

          <div className="row g-4 mb-4">
            {/* Sales chart */}
            <div className="col-lg-8">
              <div className="card-box h-100">
                <div className="card-box-header">
                  <h2 className="card-box-title">Sales - Last 7 Days</h2>
                </div>
                <SalesChart data={stats.sales_chart} />
              </div>
            </div>

            {/* Low stock */}
            <div className="col-lg-4">
              <div className="card-box h-100">
                <div className="card-box-header">
                  <h2 className="card-box-title">
                    <i className="bi bi-exclamation-triangle text-warning me-1"></i> Low Stock
                  </h2>
                  <Link to="/inventory" className="small">
                    Manage
                  </Link>
                </div>
                {stats.low_stock_products.length === 0 ? (
                  <p className="text-muted mb-0">
                    All products have more than {stats.low_stock_threshold} units.
                  </p>
                ) : (
                  <ul className="list-group list-group-flush">
                    {stats.low_stock_products.map((p) => (
                      <li key={p.id} className="list-group-item d-flex justify-content-between px-0">
                        <span>
                          {p.name}
                          <small className="text-muted d-block">{p.code}</small>
                        </span>
                        <span
                          className={`badge align-self-center ${
                            p.quantity === 0 ? "text-bg-danger" : "text-bg-warning"
                          }`}
                        >
                          {p.quantity} left
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Recent sales */}
          <div className="card-box">
            <div className="card-box-header">
              <h2 className="card-box-title">Recent Sales</h2>
              <Link to="/sales" className="small">
                View all
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th className="text-end">Items</th>
                    <th className="text-end">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_sales.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-muted py-4">
                        No sales yet. <Link to="/sales/new">Create your first sale</Link>
                      </td>
                    </tr>
                  ) : (
                    stats.recent_sales.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <Link to={`/sales/${s.id}`}>{s.invoice_number}</Link>
                        </td>
                        <td>{s.customer_name}</td>
                        <td>{formatDateTime(s.created_at)}</td>
                        <td className="text-end">{s.item_count}</td>
                        <td className="text-end fw-semibold">{formatMoney(s.total)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
