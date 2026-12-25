import { useEffect, useState } from "react";

import AlertMessage from "../components/AlertMessage";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import SearchBar from "../components/SearchBar";
import { customerApi, getErrorMessage } from "../services/api";
import { formatDate } from "../services/format";
import useDebounce from "../services/useDebounce";

const emptyForm = { name: "", phone: "", email: "", address: "" };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadCustomers = () => {
    setLoading(true);
    customerApi
      .list(debouncedSearch)
      .then((res) => setCustomers(res.data))
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCustomers();
  }, [debouncedSearch]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (c) => {
    setEditingId(c.id);
    setForm({ name: c.name, phone: c.phone, email: c.email || "", address: c.address || "" });
    setShowForm(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    const request = editingId ? customerApi.update(editingId, form) : customerApi.create(form);
    request
      .then((res) => {
        setShowForm(false);
        setMessage({
          type: "success",
          text: editingId ? `Customer "${res.data.name}" updated.` : `Customer "${res.data.name}" added.`,
        });
        loadCustomers();
      })
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setSaving(false));
  };

  const handleDelete = (c) => {
    if (!window.confirm(`Delete customer "${c.name}"? Their old sales will be kept.`)) return;
    customerApi
      .remove(c.id)
      .then(() => {
        setMessage({ type: "success", text: `Customer "${c.name}" deleted.` });
        loadCustomers();
      })
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }));
  };

  return (
    <div>
      <AlertMessage message={message} onClose={() => setMessage(null)} />

      <div className="card-box">
        <div className="toolbar">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name, phone, email..." />
          <button className="btn btn-primary" onClick={openAddForm}>
            <i className="bi bi-plus-lg me-1"></i> Add Customer
          </button>
        </div>

        {loading ? (
          <Loading />
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Added</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      {search ? "No customers match your search." : "No customers yet. Click \"Add Customer\" to start."}
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => (
                    <tr key={c.id}>
                      <td className="fw-semibold">{c.name}</td>
                      <td>{c.phone}</td>
                      <td>{c.email || <span className="text-muted">-</span>}</td>
                      <td>{c.address || <span className="text-muted">-</span>}</td>
                      <td className="text-nowrap">{formatDate(c.created_at)}</td>
                      <td className="text-end text-nowrap">
                        <button className="btn btn-sm btn-light me-1" title="Edit" onClick={() => openEditForm(c)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm btn-light text-danger" title="Delete" onClick={() => handleDelete(c)}>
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

      <Modal
        show={showForm}
        title={editingId ? "Edit Customer" : "Add Customer"}
        onClose={() => setShowForm(false)}
        footer={
          <>
            <button className="btn btn-light" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" form="customer-form" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Customer"}
            </button>
          </>
        }
      >
        <form id="customer-form" onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Customer Name *</label>
            <input name="name" className="form-control" value={form.name} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Phone Number *</label>
            <input
              name="phone"
              className="form-control"
              value={form.phone}
              onChange={handleChange}
              placeholder="e.g. 0300-1234567"
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input name="email" type="email" className="form-control" value={form.email} onChange={handleChange} />
          </div>
          <div>
            <label className="form-label">Address</label>
            <textarea name="address" rows="2" className="form-control" value={form.address} onChange={handleChange}></textarea>
          </div>
        </form>
      </Modal>
    </div>
  );
}
