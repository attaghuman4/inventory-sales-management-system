import { useEffect, useState } from "react";

import AlertMessage from "../components/AlertMessage";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import SearchBar from "../components/SearchBar";
import { employeeApi, getErrorMessage } from "../services/api";
import { formatDate, formatMoney } from "../services/format";
import useDebounce from "../services/useDebounce";

const emptyForm = {
  name: "",
  employee_id: "",
  phone: "",
  email: "",
  designation: "",
  salary: "",
  joining_date: "",
};

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadEmployees = () => {
    setLoading(true);
    employeeApi
      .list(debouncedSearch)
      .then((res) => setEmployees(res.data))
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEmployees();
  }, [debouncedSearch]);

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm, joining_date: new Date().toISOString().slice(0, 10) });
    setShowForm(true);
  };

  const openEditForm = (emp) => {
    setEditingId(emp.id);
    setForm({
      name: emp.name,
      employee_id: emp.employee_id,
      phone: emp.phone,
      email: emp.email || "",
      designation: emp.designation,
      salary: String(emp.salary),
      joining_date: emp.joining_date,
    });
    setShowForm(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    const request = editingId ? employeeApi.update(editingId, form) : employeeApi.create(form);
    request
      .then((res) => {
        setShowForm(false);
        setMessage({
          type: "success",
          text: editingId ? `Employee "${res.data.name}" updated.` : `Employee "${res.data.name}" added.`,
        });
        loadEmployees();
      })
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setSaving(false));
  };

  const handleDelete = (emp) => {
    if (!window.confirm(`Delete employee "${emp.name}"? This cannot be undone.`)) return;
    employeeApi
      .remove(emp.id)
      .then(() => {
        setMessage({ type: "success", text: `Employee "${emp.name}" deleted.` });
        loadEmployees();
      })
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }));
  };

  return (
    <div>
      <AlertMessage message={message} onClose={() => setMessage(null)} />

      <div className="card-box">
        <div className="toolbar">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name, ID, designation..." />
          <button className="btn btn-primary" onClick={openAddForm}>
            <i className="bi bi-plus-lg me-1"></i> Add Employee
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
                  <th>Employee ID</th>
                  <th>Designation</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th className="text-end">Salary</th>
                  <th>Joined</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-4">
                      {search ? "No employees match your search." : "No employees yet. Click \"Add Employee\" to start."}
                    </td>
                  </tr>
                ) : (
                  employees.map((emp) => (
                    <tr key={emp.id}>
                      <td className="fw-semibold">{emp.name}</td>
                      <td>
                        <code>{emp.employee_id}</code>
                      </td>
                      <td>{emp.designation}</td>
                      <td>{emp.phone}</td>
                      <td>{emp.email || <span className="text-muted">-</span>}</td>
                      <td className="text-end">{formatMoney(emp.salary)}</td>
                      <td className="text-nowrap">{formatDate(emp.joining_date)}</td>
                      <td className="text-end text-nowrap">
                        <button className="btn btn-sm btn-light me-1" title="Edit" onClick={() => openEditForm(emp)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm btn-light text-danger" title="Delete" onClick={() => handleDelete(emp)}>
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
        title={editingId ? "Edit Employee" : "Add Employee"}
        onClose={() => setShowForm(false)}
        size="lg"
        footer={
          <>
            <button className="btn btn-light" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" form="employee-form" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Employee"}
            </button>
          </>
        }
      >
        <form id="employee-form" onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Employee Name *</label>
              <input name="name" className="form-control" value={form.name} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Employee ID *</label>
              <input
                name="employee_id"
                className="form-control"
                value={form.employee_id}
                onChange={handleChange}
                placeholder="e.g. EMP-001"
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Phone Number *</label>
              <input name="phone" className="form-control" value={form.phone} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Email</label>
              <input name="email" type="email" className="form-control" value={form.email} onChange={handleChange} />
            </div>
            <div className="col-md-6">
              <label className="form-label">Designation *</label>
              <input
                name="designation"
                className="form-control"
                value={form.designation}
                onChange={handleChange}
                placeholder="e.g. Sales Manager"
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Salary *</label>
              <input
                name="salary"
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                value={form.salary}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Joining Date *</label>
              <input
                name="joining_date"
                type="date"
                className="form-control"
                value={form.joining_date}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
