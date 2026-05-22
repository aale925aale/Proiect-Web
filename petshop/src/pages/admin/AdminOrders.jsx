import React, { useState, useEffect } from "react";

const API = "http://localhost:5000/api";

const STATUS_LABELS = {
  "pending":   { label: "În așteptare", color: "#f59e0b", icon: "⏳" },
  "preparing": { label: "În pregătire", color: "#6366f1", icon: "📦" },
  "shipped":   { label: "Expediată",    color: "#10b981", icon: "🚚" },
  "cancelled": { label: "Anulată",      color: "#f87171", icon: "❌" },
};

function AdminOrders() {
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState("all");
  const [expanded, setExpanded] = useState(null);

  const loadOrders = () => {
    fetch(`${API}/orders/all`, { credentials: "include" })
      .then(r => r.json())
      .then(data => { setOrders(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadOrders(); }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API}/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
      setOrders(prev => prev.map(o =>
        o.id === orderId ? { ...o, status: newStatus } : o
      ));
    } catch (err) {
      alert("Eroare la actualizarea statusului.");
    }
  };

  const filtered = filter === "all"
    ? orders
    : orders.filter(o => o.status === filter);

  if (loading) return <div style={{ padding: 40, color: "#94a3b8" }}>⏳ Se încarcă comenzile...</div>;

  return (
    <div>
      <div className="adm-toolbar">
        <span>{filtered.length} / {orders.length} comenzi</span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["all", "pending", "preparing", "shipped", "cancelled"].map(s => (
            <button
              key={s}
              className="adm-select"
              style={{
                cursor: "pointer",
                fontWeight: filter === s ? 700 : 400,
                borderColor: filter === s ? "#6366f1" : undefined,
                color: filter === s ? "#6366f1" : undefined,
              }}
              onClick={() => setFilter(s)}
            >
              {s === "all" ? "Toate" : STATUS_LABELS[s]?.icon + " " + STATUS_LABELS[s]?.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="adm-empty">🛒 Nicio comandă găsită.</div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Client</th>
                <th>Data</th>
                <th>Total</th>
                <th>Status</th>
                <th>Schimbă status</th>
                <th>Detalii</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => (
                <React.Fragment key={order.id}>
                  <tr>
                    <td><strong>#{order.id}</strong></td>
                    <td>
                      <p style={{ margin: 0, fontWeight: 600 }}>{order.userName || "—"}</p>
                      <small style={{ color: "#94a3b8" }}>{order.userEmail || "—"}</small>
                    </td>
                    <td>{order.date}</td>
                    <td className="adm-price">{parseFloat(order.total).toFixed(2)} RON</td>
                    <td>
                      <span style={{
                        padding: "4px 10px",
                        borderRadius: 20,
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        background: (STATUS_LABELS[order.status]?.color || "#888") + "22",
                        color: STATUS_LABELS[order.status]?.color || "#888",
                      }}>
                        {STATUS_LABELS[order.status]?.icon} {STATUS_LABELS[order.status]?.label || order.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="adm-select"
                        value={order.status || "pending"}
                        onChange={e => updateStatus(order.id, e.target.value)}
                        style={{ fontSize: "0.82rem" }}
                      >
                        <option value="pending">⏳ În așteptare</option>
                        <option value="preparing">📦 În pregătire</option>
                        <option value="shipped">🚚 Expediată</option>
                        <option value="cancelled">❌ Anulată</option>
                      </select>
                    </td>
                    <td>
                      <button
                        className="adm-edit-btn"
                        onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                      >
                        {expanded === order.id ? "▲ Ascunde" : "▼ Produse"}
                      </button>
                    </td>
                  </tr>
                  {expanded === order.id && (
                    <tr>
                      <td colSpan={7} style={{ background: "#0f172a", padding: "12px 24px" }}>
                        <p style={{ margin: "0 0 8px", color: "#94a3b8", fontSize: "0.82rem" }}>
                          📍 Adresă: {order.address}
                        </p>
                        <table style={{ width: "100%", fontSize: "0.85rem" }}>
                          <thead>
                            <tr style={{ color: "#64748b" }}>
                              <th style={{ textAlign: "left",    padding: "4px 8px" }}>Produs</th>
                              <th style={{ textAlign: "center",  padding: "4px 8px" }}>Cantitate</th>
                              <th style={{ textAlign: "right",   padding: "4px 8px" }}>Preț</th>
                              <th style={{ textAlign: "right",   padding: "4px 8px" }}>Subtotal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {order.items?.map((item, i) => (
                              <tr key={i} style={{ color: "#e2e8f0" }}>
                                <td style={{ padding: "4px 8px" }}>{item.nameRO}</td>
                                <td style={{ textAlign: "center", padding: "4px 8px" }}>x{item.qty}</td>
                                <td style={{ textAlign: "right",  padding: "4px 8px" }}>{parseFloat(item.price).toFixed(2)} RON</td>
                                <td style={{ textAlign: "right",  padding: "4px 8px", fontWeight: 600, color: "#10b981" }}>
                                  {(item.price * item.qty).toFixed(2)} RON
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;