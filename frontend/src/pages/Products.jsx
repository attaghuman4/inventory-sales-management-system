import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import AlertMessage from "../components/AlertMessage";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import SearchBar from "../components/SearchBar";
import StockBadge from "../components/StockBadge";
import { getErrorMessage, productApi } from "../services/api";
import { formatDateTime, formatMoney } from "../services/format";
import useDebounce from "../services/useDebounce";

const emptyForm = {
  name: "",
  code: "",
  category: "",
  purchase_price: "",
  selling_price: "",
  quantity: "0",
  description: "",
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  // Add / Edit form
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // Details pop-up
  const [viewing, setViewing] = useState(null);

  const loadProducts = () => {
    setLoading(true);
    productApi
      .list(debouncedSearch)
      .then((res) => setProducts(res.data))
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, [debouncedSearch]);

  // Existing categories, offered as suggestions in the form
  const categories = [...new Set(products.map((p) => p.category))].sort();

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      code: product.code,
      category: product.category,
      purchase_price: String(product.purchase_price),
      selling_price: String(product.selling_price),
      quantity: String(product.quantity),
      description: product.description || "",
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);

    const data = {
      name: form.name,
      code: form.code,
      category: form.category,
      purchase_price: form.purchase_price,
      selling_price: form.selling_price,
      description: form.description,
    };
    // Quantity is only sent when creating. Later changes go through Inventory.
    if (!editingId) data.quantity = Number(form.quantity || 0);

    const request = editingId ? productApi.update(editingId, data) : productApi.create(data);

    request
      .then((res) => {
        setShowForm(false);
        setMessage({
          type: "success",
          text: editingId
            ? `Product "${res.data.name}" updated.`
            : `Product "${res.data.name}" added.`,
        });
        loadProducts();
      })
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setSaving(false));
  };

  const handleDelete = (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    productApi
      .remove(product.id)
      .then(() => {
        setMessage({ type: "success", text: `Product "${product.name}" deleted.` });
        loadProducts();
      })
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }));
  };

  return (
    <div>
      <AlertMessage message={message} onClose={() => setMessage(null)} />

      <div className="card-box">
        <div className="toolbar">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name, code or category..." />
          <button className="btn btn-primary" onClick={openAddForm}>
            <i className="bi bi-plus-lg me-1"></i> Add Product
          </button>
        </div>

        {loading ? (
          <Loading />
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Code</th>
                  <th>Category</th>
                  <th className="text-end">Purchase</th>
                  <th className="text-end">Selling</th>
                  <th className="text-end">Qty</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-4">
                      {search ? "No products match your search." : "No products yet. Click \"Add Product\" to start."}
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.id}>
                      <td className="fw-semibold">{p.name}</td>
                      <td>
                        <code>{p.code}</code>
                      </td>
                      <td>{p.category}</td>
                      <td className="text-end">{formatMoney(p.purchase_price)}</td>
                      <td className="text-end">{formatMoney(p.selling_price)}</td>
                      <td className="text-end">{p.quantity}</td>
                      <td>
                        <StockBadge product={p} />
                      </td>
                      <td className="text-end text-nowrap">
                        <button className="btn btn-sm btn-light me-1" title="View" onClick={() => setViewing(p)}>
                          <i className="bi bi-eye"></i>
                        </button>
                        <button className="btn btn-sm btn-light me-1" title="Edit" onClick={() => openEditForm(p)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm btn-light text-danger" title="Delete" onClick={() => handleDelete(p)}>
                          <i className="bi bi-trash"></i>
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

      {/* Add / Edit form */}
      <Modal
        show={showForm}
        title={editingId ? "Edit Product" : "Add Product"}
        onClose={() => setShowForm(false)}
        size="lg"
        footer={
          <>
            <button className="btn btn-light" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" form="product-form" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Product"}
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Product Name *</label>
              <input name="name" className="form-control" value={form.name} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Product Code *</label>
              <input
                name="code"
                className="form-control"
                value={form.code}
                onChange={handleChange}
                placeholder="e.g. PRD-001"
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Category *</label>
              <input
                name="category"
                className="form-control"
                value={form.category}
                onChange={handleChange}
                list="category-options"
                required
              />
              <datalist id="category-options">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div className="col-md-6">
              <label className="form-label">Available Quantity {editingId ? "" : "*"}</label>
              <input
                name="quantity"
                type="number"
                min="0"
                step="1"
                className="form-control"
                value={form.quantity}
                onChange={handleChange}
                disabled={!!editingId}
                required={!editingId}
              />
              {editingId && (
                <div className="form-text">
                  To change stock, use the <Link to="/inventory">Inventory</Link> page.
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label">Purchase Price *</label>
              <input
                name="purchase_price"
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                value={form.purchase_price}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Selling Price *</label>
              <input
                name="selling_price"
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                value={form.selling_price}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                rows="3"
                className="form-control"
                value={form.description}
                onChange={handleChange}
              ></textarea>
            </div>
          </div>
        </form>
      </Modal>

      {/* Product details */}
      <Modal
        show={!!viewing}
        title="Product Details"
        onClose={() => setViewing(null)}
        footer={
          <>
            <Link to={`/inventory?product=${viewing?.id}`} className="btn btn-outline-primary">
              <i className="bi bi-clock-history me-1"></i> Stock History
            </Link>
            <button className="btn btn-primary" onClick={() => setViewing(null)}>
              Close
            </button>
          </>
        }
      >
        {viewing && (
          <dl className="row mb-0 details-list">
            <dt className="col-5">Name</dt>
            <dd className="col-7">{viewing.name}</dd>
            <dt className="col-5">Code</dt>
            <dd className="col-7">
              <code>{viewing.code}</code>
            </dd>
            <dt className="col-5">Category</dt>
            <dd className="col-7">{viewing.category}</dd>
            <dt className="col-5">Purchase Price</dt>
            <dd className="col-7">{formatMoney(viewing.purchase_price)}</dd>
            <dt className="col-5">Selling Price</dt>
            <dd className="col-7">{formatMoney(viewing.selling_price)}</dd>
            <dt className="col-5">Profit per Unit</dt>
            <dd className="col-7">{formatMoney(viewing.selling_price - viewing.purchase_price)}</dd>
            <dt className="col-5">Available Quantity</dt>
            <dd className="col-7">
              {viewing.quantity} <StockBadge product={viewing} />
            </dd>
            <dt className="col-5">Description</dt>
            <dd className="col-7">{viewing.description || <span className="text-muted">-</span>}</dd>
            <dt className="col-5">Added On</dt>
            <dd className="col-7">{formatDateTime(viewing.created_at)}</dd>
          </dl>
        )}
      </Modal>
    </div>
  );
}
