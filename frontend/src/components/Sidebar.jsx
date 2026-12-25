import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: "bi-speedometer2", end: true },
  { to: "/products", label: "Products", icon: "bi-box-seam" },
  { to: "/inventory", label: "Inventory", icon: "bi-boxes" },
  { to: "/sales", label: "Sales", icon: "bi-receipt" },
  { to: "/customers", label: "Customers", icon: "bi-people" },
  { to: "/employees", label: "Employees", icon: "bi-person-badge" },
];

export default function Sidebar({ open, onClose }) {
  return (
    <aside className={`sidebar no-print ${open ? "open" : ""}`}>
      <div className="sidebar-brand">
        <i className="bi bi-shop"></i>
        <span>SmartStock</span>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            onClick={onClose}
            className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          >
            <i className={`bi ${link.icon}`}></i>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">Inventory &amp; Sales System</div>
    </aside>
  );
}
