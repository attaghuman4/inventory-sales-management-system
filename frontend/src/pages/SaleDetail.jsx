import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import AlertMessage from "../components/AlertMessage";
import Loading from "../components/Loading";
import { getErrorMessage, saleApi } from "../services/api";
import { formatDateTime, formatMoney } from "../services/format";

export default function SaleDetail() {
  const { id } = useParams();
  const location = useLocation();

  const [sale, setSale] = useState(null);
  const [loading, setLoading] = useState(true);
  // Shows "Sale saved" when we arrive here from the New Sale page
  const [message, setMessage] = useState(
    location.state?.message ? { type: "success", text: location.state.message } : null
  );

  useEffect(() => {
    setLoading(true);
    saleApi
      .get(id)
      .then((res) => setSale(res.data))
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading text="Loading sale..." />;

  return (
    <div>
      <AlertMessage message={message} onClose={() => setMessage(null)} />

      <div className="d-flex justify-content-between align-items-center mb-3 no-print">
        <Link to="/sales" className="text-decoration-none">
          <i className="bi bi-arrow-left me-1"></i> Back to sales
        </Link>
        {sale && (
          <div className="d-flex gap-2">
            <Link to="/sales/new" className="btn btn-outline-primary">
              <i className="bi bi-plus-lg me-1"></i> New Sale
            </Link>
            <button className="btn btn-primary" onClick={() => window.print()}>
              <i className="bi bi-printer me-1"></i> Print Invoice
            </button>
          </div>
        )}
      </div>

      {sale && (
        <div className="card-box invoice">
          <div className="invoice-header">
            <div>
              <div className="invoice-brand">
                <i className="bi bi-shop me-2"></i>SmartStock
              </div>
              <div className="text-muted small">Inventory &amp; Sales System</div>
            </div>
            <div className="text-end">
              <div className="invoice-title">INVOICE</div>
              <div className="fw-semibold">{sale.invoice_number}</div>
              <div className="text-muted small">{formatDateTime(sale.created_at)}</div>
            </div>
          </div>

          <div className="invoice-customer">
            <div className="text-muted small text-uppercase mb-1">Bill To</div>
            <div className="fw-semibold">{sale.customer_name}</div>
            {sale.customer_phone && <div>{sale.customer_phone}</div>}
            {sale.customer_email && <div>{sale.customer_email}</div>}
            {sale.customer_address && <div>{sale.customer_address}</div>}
          </div>

          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th>Code</th>
                  <th className="text-end">Unit Price</th>
                  <th className="text-end">Qty</th>
                  <th className="text-end">Amount</th>
                </tr>
              </thead>
              <tbody>
                {sale.items.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>{item.product_name}</td>
                    <td>{item.product_code}</td>
                    <td className="text-end">{formatMoney(item.unit_price)}</td>
                    <td className="text-end">{item.quantity}</td>
                    <td className="text-end">{formatMoney(item.line_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="invoice-totals">
            <div className="d-flex justify-content-between">
              <span>Subtotal</span>
              <span>{formatMoney(sale.subtotal)}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span>Discount</span>
              <span>- {formatMoney(sale.discount)}</span>
            </div>
            <div className="d-flex justify-content-between invoice-grand-total">
              <span>Total</span>
              <span>{formatMoney(sale.total)}</span>
            </div>
          </div>

          {sale.note && (
            <p className="mt-3 mb-0">
              <span className="text-muted">Note:</span> {sale.note}
            </p>
          )}
          <p className="text-center text-muted small mt-4 mb-0">Thank you for your business!</p>
        </div>
      )}
    </div>
  );
}
