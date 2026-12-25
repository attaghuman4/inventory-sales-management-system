import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import AlertMessage from "../components/AlertMessage";
import Loading from "../components/Loading";
import SearchBar from "../components/SearchBar";
import { getErrorMessage, saleApi } from "../services/api";
import { formatDateTime, formatMoney } from "../services/format";
import useDebounce from "../services/useDebounce";

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    setLoading(true);
    saleApi
      .list(debouncedSearch)
      .then((res) => setSales(res.data))
      .catch((err) => setMessage({ type: "error", text: getErrorMessage(err) }))
      .finally(() => setLoading(false));
  }, [debouncedSearch]);

  const totalShown = sales.reduce((sum, s) => sum + Number(s.total), 0);

  return (
    <div>
      <AlertMessage message={message} onClose={() => setMessage(null)} />

      <div className="card-box">
        <div className="toolbar">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by invoice, customer or product..."
          />
          <Link to="/sales/new" className="btn btn-primary">
            <i className="bi bi-plus-lg me-1"></i> New Sale
          </Link>
        </div>

        {loading ? (
          <Loading />
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th className="text-end">Items</th>
                  <th className="text-end">Discount</th>
                  <th className="text-end">Total</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sales.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted py-4">
                      {search ? "No sales match your search." : "No sales yet. Click \"New Sale\" to create one."}
                    </td>
                  </tr>
                ) : (
                  sales.map((s) => (
                    <tr key={s.id}>
                      <td className="fw-semibold">{s.invoice_number}</td>
                      <td>{s.customer_name}</td>
                      <td className="text-nowrap">{formatDateTime(s.created_at)}</td>
                      <td className="text-end">{s.item_count}</td>
                      <td className="text-end">{formatMoney(s.discount)}</td>
                      <td className="text-end fw-semibold">{formatMoney(s.total)}</td>
                      <td className="text-end text-nowrap">
                        <Link to={`/sales/${s.id}`} className="btn btn-sm btn-light">
                          <i className="bi bi-eye me-1"></i> View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {sales.length > 0 && (
                <tfoot>
                  <tr>
                    <th colSpan="5" className="text-end">
                      Total of {sales.length} sale(s) shown
                    </th>
                    <th className="text-end">{formatMoney(totalShown)}</th>
                    <th></th>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
