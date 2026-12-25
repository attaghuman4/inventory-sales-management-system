import { useLocation } from "react-router-dom";

const titles = {
  "/": "Dashboard",
  "/products": "Products",
  "/inventory": "Inventory",
  "/sales": "Sales",
  "/customers": "Customers",
  "/employees": "Employees",
};

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation();

  let title = titles["/" + (pathname.split("/")[1] || "")] || "Page not found";
  if (pathname === "/sales/new") title = "New Sale";
  else if (/^\/sales\/\d+/.test(pathname)) title = "Sale Details";

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="topbar no-print">
      <button
        type="button"
        className="btn btn-light d-lg-none me-2"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <i className="bi bi-list"></i>
      </button>
      <h1 className="topbar-title">{title}</h1>
      <div className="ms-auto d-flex align-items-center gap-3">
        <span className="text-muted small d-none d-md-inline">{today}</span>
        <div className="user-chip">
          <i className="bi bi-person-circle"></i> Admin
        </div>
      </div>
    </header>
  );
}
