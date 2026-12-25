import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AlertMessage from "../components/AlertMessage";
import Loading from "../components/Loading";
import { customerApi, getErrorMessage, productApi, saleApi } from "../services/api";
import { formatMoney } from "../services/format";

export default function NewSale() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const [customerId, setCustomerId] = useState("");
  const [pickProductId, setPickProductId] = useState("");
  const [pickQty, setPickQty] = useState("1");
  const [cart, setCart] = useState([]); // [{ product, quantity }]
  const [discount, setDiscount] = useState("0");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([customerApi.list(), productApi.list()])
      .then(([customerRes, productRes]) => {
        setCustomers(customerRes.data);
        setProducts(productRes.data);
      })
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setLoading(false));
  }, []);

  // ----- Cart helpers -----
  const qtyInCart = (productId) => {
    const line = cart.find((l) => l.product.id === productId);
    return line ? line.quantity : 0;
  };

  const addToCart = () => {
    const product = products.find((p) => String(p.id) === String(pickProductId));
    const qty = parseInt(pickQty, 10);

    if (!product) {
      setMessage({ type: "error", text: "Please select a product." });
      return;
    }
    if (!qty || qty < 1) {
      setMessage({ type: "error", text: "Quantity must be at least 1." });
      return;
    }
    const newQty = qtyInCart(product.id) + qty;
    if (newQty > product.quantity) {
      setMessage({
        type: "error",
        text: `Not enough stock for ${product.name}. Only ${product.quantity} available.`,
      });
      return;
    }

    if (cart.some((l) => l.product.id === product.id)) {
      setCart(cart.map((l) => (l.product.id === product.id ? { ...l, quantity: newQty } : l)));
    } else {
      setCart([...cart, { product, quantity: qty }]);
    }
    setPickProductId("");
    setPickQty("1");
    setMessage(null);
  };

  const changeLineQty = (productId, value) => {
    setCart(
      cart.map((l) => (l.product.id === productId ? { ...l, quantity: value === "" ? "" : parseInt(value, 10) } : l))
    );
  };

  const removeLine = (productId) => setCart(cart.filter((l) => l.product.id !== productId));

  // ----- Totals (calculated automatically) -----
  const subtotal = cart.reduce(
    (sum, l) => sum + Number(l.product.selling_price) * (Number(l.quantity) || 0),
    0
  );
  const discountValue = Math.max(0, Number(discount) || 0);
  const total = Math.max(0, subtotal - discountValue);

  const problems = [];
  cart.forEach((l) => {
    if (!l.quantity || l.quantity < 1) problems.push(`${l.product.name}: quantity must be at least 1.`);
    else if (l.quantity > l.product.quantity)
      problems.push(`${l.product.name}: only ${l.product.quantity} in stock.`);
  });
  if (discountValue > subtotal) problems.push("Discount cannot be more than the subtotal.");

  const canSave = cart.length > 0 && problems.length === 0 && !saving;

  // ----- Save -----
  const handleSave = () => {
    if (!canSave) return;
    setSaving(true);
    saleApi
      .create({
        customer: customerId ? Number(customerId) : null,
        discount: discountValue.toFixed(2),
        note,
        items: cart.map((l) => ({ product: l.product.id, quantity: Number(l.quantity) })),
      })
      .then((res) => {
        navigate(`/sales/${res.data.id}`, {
          state: { message: `Sale ${res.data.invoice_number} saved successfully. Stock has been updated.` },
        });
      })
      .catch((err) => {
        setMessage({ type: "error", text: getErrorMessage(err) });
        setSaving(false);
        // Reload products so the stock numbers on screen are up to date
        productApi.list().then((r) => setProducts(r.data)).catch(() => {});
      });
  };

  if (loading) return <Loading text="Loading products and customers..." />;

  const availableProducts = products.filter((p) => p.quantity > 0);

  return (
    <div>
      <AlertMessage message={message} onClose={() => setMessage(null)} />

      <div className="mb-3">
        <Link to="/sales" className="text-decoration-none">
          <i className="bi bi-arrow-left me-1"></i> Back to sales
        </Link>
      </div>

      <div className="row g-4">
        {/* Left: customer + products */}
        <div className="col-lg-8">
          <div className="card-box mb-4">
            <h2 className="card-box-title mb-3">1. Customer</h2>
            <select className="form-select" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Walk-in Customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} - {c.phone}
                </option>
              ))}
            </select>
            {customers.length === 0 && (
              <div className="form-text">
                No customers yet. You can sell to a walk-in customer, or <Link to="/customers">add customers</Link>.
              </div>
            )}
          </div>

          <div className="card-box">
            <h2 className="card-box-title mb-3">2. Products</h2>

            <div className="row g-2 align-items-end mb-3">
              <div className="col-md-7">
                <label className="form-label">Product</label>
                <select className="form-select" value={pickProductId} onChange={(e) => setPickProductId(e.target.value)}>
                  <option value="">-- Select a product --</option>
                  {availableProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.code}) - {formatMoney(p.selling_price)} - stock: {p.quantity}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-6 col-md-2">
                <label className="form-label">Qty</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  className="form-control"
                  value={pickQty}
                  onChange={(e) => setPickQty(e.target.value)}
                />
              </div>
              <div className="col-6 col-md-3">
                <button type="button" className="btn btn-primary w-100" onClick={addToCart}>
                  <i className="bi bi-cart-plus me-1"></i> Add
                </button>
              </div>
            </div>
            {products.length > 0 && availableProducts.length === 0 && (
              <div className="alert alert-warning">All products are out of stock. Add stock on the Inventory page.</div>
            )}
            {products.length === 0 && (
              <div className="alert alert-info">
                No products yet. <Link to="/products">Add products</Link> first.
              </div>
            )}

            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th className="text-end">Price</th>
                    <th style={{ width: 110 }}>Qty</th>
                    <th className="text-end">Line Total</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {cart.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-muted py-4">
                        No products added yet.
                      </td>
                    </tr>
                  ) : (
                    cart.map((l) => (
                      <tr key={l.product.id}>
                        <td>
                          {l.product.name}
                          <small className="text-muted d-block">In stock: {l.product.quantity}</small>
                        </td>
                        <td className="text-end">{formatMoney(l.product.selling_price)}</td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            max={l.product.quantity}
                            className={`form-control form-control-sm ${
                              !l.quantity || l.quantity > l.product.quantity ? "is-invalid" : ""
                            }`}
                            value={l.quantity}
                            onChange={(e) => changeLineQty(l.product.id, e.target.value)}
                          />
                        </td>
                        <td className="text-end fw-semibold">
                          {formatMoney(Number(l.product.selling_price) * (Number(l.quantity) || 0))}
                        </td>
                        <td className="text-end">
                          <button className="btn btn-sm btn-light text-danger" onClick={() => removeLine(l.product.id)} title="Remove">
                            <i className="bi bi-x-lg"></i>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: summary */}
        <div className="col-lg-4">
          <div className="card-box summary-box">
            <h2 className="card-box-title mb-3">3. Summary</h2>

            <div className="d-flex justify-content-between mb-2">
              <span>Subtotal</span>
              <span>{formatMoney(subtotal)}</span>
            </div>

            <div className="mb-2">
              <label className="form-label mb-1">Discount (amount)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </div>

            <hr />
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="fw-semibold">Total</span>
              <span className="summary-total">{formatMoney(total)}</span>
            </div>

            <div className="mb-3">
              <label className="form-label mb-1">Note (optional)</label>
              <input className="form-control" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Paid in cash" />
            </div>

            {problems.length > 0 && (
              <div className="alert alert-danger py-2 small">
                {problems.map((p) => (
                  <div key={p}>{p}</div>
                ))}
              </div>
            )}

            <button className="btn btn-success w-100 btn-lg" onClick={handleSave} disabled={!canSave}>
              {saving ? (
                "Saving..."
              ) : (
                <>
                  <i className="bi bi-check2-circle me-1"></i> Save Sale
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
