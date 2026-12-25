import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import AlertMessage from "../components/AlertMessage";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import SearchBar from "../components/SearchBar";
import StockBadge from "../components/StockBadge";
import { getErrorMessage, productApi, stockApi } from "../services/api";
import { formatDateTime } from "../services/format";

const emptyForm = { product: "", movement_type: "IN", quantity: "", note: "" };

const typeBadge = {
  IN: "text-bg-success",
  OUT: "text-bg-warning",
  SALE: "text-bg-primary",
};

export default function Inventory() {
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [search, setSearch] = useState("");

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [productFilter, setProductFilter] = useState(searchParams.get("product") || "");
  const [typeFilter, setTypeFilter] = useState("");

  const [message, setMessage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadProducts = () => {
    setLoadingProducts(true);
    productApi
      .list()
      .then((res) => setProducts(res.data))
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setLoadingProducts(false));
  };

  const loadHistory = () => {
    setLoadingHistory(true);
    const params = {};
    if (productFilter) params.product = productFilter;
    if (typeFilter) params.type = typeFilter;
    stockApi
      .list(params)
      .then((res) => setHistory(res.data))
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setLoadingHistory(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    loadHistory();
  }, [productFilter, typeFilter]);

  const lowStock = products.filter((p) => p.is_low_stock);
  const term = search.trim().toLowerCase();
  const visibleProducts = products.filter(
    (p) =>
      !term ||
      p.name.toLowerCase().includes(term) ||
      p.code.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term)
  );
  const selectedProduct = products.find((p) => String(p.id) === String(form.product));

  const openForm = (type, productId = "") => {
    setForm({ ...emptyForm, movement_type: type, product: productId ? String(productId) : "" });
    setShowForm(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    stockApi
      .create({
        product: Number(form.product),
        movement_type: form.movement_type,
        quantity: Number(form.quantity),
        note: form.note,
      })
      .then((res) => {
        const m = res.data;
        const action = m.movement_type === "IN" ? "Added" : "Reduced";
        setMessage({
          type: "success",
          text: `${action} ${m.quantity} unit(s) of ${m.product_name}. New stock: ${m.quantity_after}.`,
        });
        setShowForm(false);
        loadProducts();
        loadHistory();
      })
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setSaving(false));
  };

  return (
    <div>
      <AlertMessage message={message} onClose={() => setMessage(null)} />

      {/* Low-stock alert */}
      {lowStock.length > 0 && (
        <div className="alert alert-warning d-flex gap-2">
          <i className="bi bi-exclamation-triangle-fill mt-1"></i>
          <div>
            <strong>{lowStock.length} product(s) are low on stock:</strong>{" "}
            {lowStock.map((p) => `${p.name} (${p.quantity})`).join(", ")}
          </div>
        </div>
      )}

      {/* Current stock */}
      <div className="card-box mb-4">
        <div className="card-box-header">
          <h2 className="card-box-title">Current Stock</h2>
        </div>
        <div className="toolbar">
          <SearchBar value={search} onChange={setSearch} placeholder="Search products..." />
          <div className="d-flex gap-2">
            <button className="btn btn-success" onClick={() => openForm("IN")}>
              <i className="bi bi-plus-circle me-1"></i> Add Stock
            </button>
            <button className="btn btn-outline-danger" onClick={() => openForm("OUT")}>
              <i className="bi bi-dash-circle me-1"></i> Reduce Stock
            </button>
          </div>
        </div>

        {loadingProducts ? (
          <Loading />
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Code</th>
                  <th>Category</th>
                  <th className="text-end">Quantity</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleProducts.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      {products.length === 0 ? "No products yet. Add products on the Products page." : "No products match your search."}
                    </td>
                  </tr>
                ) : (
                  visibleProducts.map((p) => (
                    <tr key={p.id}>
                      <td className="fw-semibold">{p.name}</td>
                      <td>
                        <code>{p.code}</code>
                      </td>
                      <td>{p.category}</td>
                      <td className="text-end fw-semibold">{p.quantity}</td>
                      <td>
                        <StockBadge product={p} />
                      </td>
                      <td className="text-end text-nowrap">
                        <button className="btn btn-sm btn-light text-success me-1" title="Add stock" onClick={() => openForm("IN", p.id)}>
                          <i className="bi bi-plus-lg"></i>
                        </button>
                        <button className="btn btn-sm btn-light text-danger me-1" title="Reduce stock" onClick={() => openForm("OUT", p.id)}>
                          <i className="bi bi-dash-lg"></i>
                        </button>
                        <button className="btn btn-sm btn-light" title="Show history" onClick={() => setProductFilter(String(p.id))}>
                          <i className="bi bi-clock-history"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Stock history */}
      <div className="card-box">
        <div className="card-box-header">
          <h2 className="card-box-title">Stock History</h2>
        </div>
        <div className="toolbar">
          <div className="d-flex flex-wrap gap-2">
            <select
              className="form-select filter-select"
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
            >
              <option value="">All products</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.code})
                </option>
              ))}
            </select>
            <select
              className="form-select filter-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">All types</option>
              <option value="IN">Stock Added</option>
              <option value="OUT">Stock Reduced</option>
              <option value="SALE">Sold</option>
            </select>
            {(productFilter || typeFilter) && (
              <button
                className="btn btn-light"
                onClick={() => {
                  setProductFilter("");
                  setTypeFilter("");
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {loadingHistory ? (
          <Loading />
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Type</th>
                  <th className="text-end">Quantity</th>
                  <th className="text-end">Stock After</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      No stock history found.
                    </td>
                  </tr>
                ) : (
                  history.map((h) => (
                    <tr key={h.id}>
                      <td className="text-nowrap">{formatDateTime(h.created_at)}</td>
                      <td>
                        {h.product_name} <small className="text-muted">({h.product_code})</small>
                      </td>
                      <td>
                        <span className={`badge ${typeBadge[h.movement_type]}`}>{h.movement_type_display}</span>
                      </td>
                      <td className="text-end fw-semibold">
                        {h.movement_type === "IN" ? "+" : "-"}
                        {h.quantity}
                      </td>
                      <td className="text-end">{h.quantity_after}</td>
                      <td>{h.note || <span className="text-muted">-</span>}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Reduce stock form */}
      <Modal
        show={showForm}
        title={form.movement_type === "IN" ? "Add Stock" : "Reduce Stock"}
        onClose={() => setShowForm(false)}
        footer={
          <>
            <button className="btn btn-light" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button
              type="submit"
              form="stock-form"
              className={`btn ${form.movement_type === "IN" ? "btn-success" : "btn-danger"}`}
              disabled={saving}
            >
              {saving ? "Saving..." : form.movement_type === "IN" ? "Add Stock" : "Reduce Stock"}
            </button>
          </>
        }
      >
        <form id="stock-form" onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Action</label>
            <div className="btn-group w-100">
              <button
                type="button"
                className={`btn ${form.movement_type === "IN" ? "btn-success" : "btn-outline-success"}`}
                onClick={() => setForm({ ...form, movement_type: "IN" })}
              >
                Add Stock
              </button>
              <button
                type="button"
                className={`btn ${form.movement_type === "OUT" ? "btn-danger" : "btn-outline-danger"}`}
                onClick={() => setForm({ ...form, movement_type: "OUT" })}
              >
                Reduce Stock
              </button>
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label">Product *</label>
            <select name="product" className="form-select" value={form.product} onChange={handleChange} required>
              <option value="">-- Select a product --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.code}) - in stock: {p.quantity}
                </option>
              ))}
            </select>
            {selectedProduct && (
              <div className="form-text">Current stock: {selectedProduct.quantity}</div>
            )}
          </div>
          <div className="mb-3">
            <label className="form-label">Quantity *</label>
            <input
              name="quantity"
              type="number"
              min="1"
              step="1"
              max={form.movement_type === "OUT" && selectedProduct ? selectedProduct.quantity : undefined}
              className="form-control"
              value={form.quantity}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="form-label">Note</label>
            <input
              name="note"
              className="form-control"
              value={form.note}
              onChange={handleChange}
              placeholder={form.movement_type === "IN" ? "e.g. New delivery from supplier" : "e.g. Damaged items"}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
