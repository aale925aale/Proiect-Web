import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminProducts from "./admin/AdminProducts";
import AdminUsers    from "./admin/AdminUsers";
import AdminReviews  from "./admin/AdminReviews";
import AdminStats    from "./admin/AdminStats";
import AdminMessages from "./admin/AdminMessages";
import AdminOrders   from "./admin/AdminOrders";
import "./Admin.css";

const MENU = [
  { key: "stats",    icon: "📊", label: "Dashboard"  },
  { key: "products", icon: "📦", label: "Produse"     },
  { key: "orders",   icon: "🛒", label: "Comenzi"     },
  { key: "users",    icon: "👥", label: "Utilizatori" },
  { key: "reviews",  icon: "⭐", label: "Recenzii"    },
  { key: "messages", icon: "✉️", label: "Mesaje"      },
];

function Admin({ onAdminLogout, user }) {
  const [section, setSection] = useState("stats");
  const navigate = useNavigate();

  const handleLogout = () => {
    onAdminLogout();
    navigate("/");
  };

  return (
    <div className="admin-layout">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>🛡️</span>
          <div>
            <p className="brand-title">HappyPaws</p>
            <p className="brand-sub">Admin Panel</p>
          </div>
        </div>

        <nav className="admin-nav">
          {MENU.map(item => (
            <button
              key={item.key}
              className={`admin-nav-btn${section === item.key ? " active" : ""}`}
              onClick={() => setSection(item.key)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <button className="admin-back-btn" onClick={async () => { try { await fetch('http://localhost:5000/api/auth/logout', { method: 'POST', credentials: 'include' }); } catch(e){} onAdminLogout(); navigate('/'); }}>
            ← Înapoi la site
          </button>
          <button className="admin-logout-btn" onClick={handleLogout}>
            🚪 Deconectare
          </button>
        </div>
      </aside>

      {/* CONȚINUT */}
      <main className="admin-main">
        <div className="admin-topbar">
          <h1 className="admin-page-title">
            {MENU.find(m => m.key === section)?.icon}{" "}
            {MENU.find(m => m.key === section)?.label}
          </h1>
          <span className="admin-badge">👤 admin@happypaws.ro</span>
        </div>

        <div className="admin-content">
          {/* 
            Folosim style display în loc de unmount (&&)
            ca să păstrăm state-ul componentelor între tab-uri
            (ex: mesajul selectat în inbox nu dispare când schimbi tab-ul)
          */}
          <div style={{ display: section === "stats"    ? "block" : "none" }}><AdminStats /></div>
          <div style={{ display: section === "products" ? "block" : "none" }}><AdminProducts /></div>
          <div style={{ display: section === "orders"   ? "block" : "none" }}><AdminOrders /></div>
          <div style={{ display: section === "users"    ? "block" : "none" }}><AdminUsers /></div>
          <div style={{ display: section === "reviews"  ? "block" : "none" }}><AdminReviews /></div>
          <div style={{ display: section === "messages" ? "block" : "none" }}><AdminMessages /></div>
        </div>
      </main>
    </div>
  );
}

export default Admin;