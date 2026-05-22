import { useState, useEffect } from "react";

const API = "http://localhost:5000/api";

function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading]   = useState(true);

  const loadMessages = () => {
    fetch(`${API}/contact`, { credentials: "include" })
      .then(r => r.json())
      .then(data => { setMessages(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadMessages(); }, []);

  const markRead = async (id) => {
    try {
      await fetch(`${API}/contact/${id}/read`, { method: "PUT", credentials: "include" });
      setMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: 1 } : m));
    } catch (err) {}
  };

  const remove = async (id) => {
    if (!window.confirm("Ștergi mesajul?")) return;
    try {
      await fetch(`${API}/contact/${id}`, { method: "DELETE", credentials: "include" });
      setMessages(prev => prev.filter(m => m.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch (err) {
      alert("Eroare la ștergere.");
    }
  };

  const unreadCount = messages.filter(m => !m.is_read).length;

  if (loading) return <div style={{ padding: 40, color: "#94a3b8" }}>⏳ Se încarcă mesajele...</div>;

  return (
    <div>
      <div className="adm-toolbar">
        <span>
          {messages.length} mesaje
          {unreadCount > 0 && <span className="msg-unread-badge">{unreadCount} necitite</span>}
        </span>
      </div>

      {messages.length === 0 ? (
        <div className="adm-empty">✉️ Niciun mesaj încă.</div>
      ) : (
        <div className="messages-layout">
          {/* LISTA MESAJE */}
          <div className="messages-list">
            {messages.map(m => (
              <div
                key={m.id}
                className={`message-item${m.is_read ? "" : " unread"}${selected?.id === m.id ? " active" : ""}`}
                onClick={() => { setSelected(m); if (!m.is_read) markRead(m.id); }}
              >
                <div className="message-item-header">
                  <strong>{m.name}</strong>
                  <span className="message-date">
                    {m.created_at ? new Date(m.created_at).toLocaleDateString("ro-RO") : "—"}
                  </span>
                </div>
                <p className="message-email">{m.email}</p>
                <p className="message-preview">
                  {m.message?.slice(0, 60)}{m.message?.length > 60 ? "..." : ""}
                </p>
              </div>
            ))}
          </div>

          {/* DETALIU MESAJ */}
          <div className="message-detail">
            {selected ? (
              <>
                <div className="message-detail-header">
                  <div>
                    <h3>{selected.name}</h3>
                    <p>{selected.email} · {selected.created_at ? new Date(selected.created_at).toLocaleDateString("ro-RO") : ""}</p>
                  </div>
                  <button className="adm-del-btn" onClick={() => remove(selected.id)}>
                    🗑️ Șterge
                  </button>
                </div>
                <div className="message-detail-body">
                  <p>{selected.message}</p>
                </div>
                <a href={`mailto:${selected.email}`} className="message-reply-btn">
                  ✉️ Răspunde prin email
                </a>
              </>
            ) : (
              <div className="message-empty">
                <span>📨</span>
                <p>Selectează un mesaj pentru a-l citi</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminMessages;