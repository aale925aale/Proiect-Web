import { useState, useEffect } from "react";
import ConfirmModal from "./ConfirmModal";

const API = "http://localhost:5000/api";

function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null); // { id }

  const loadReviews = () => {
    fetch(`${API}/reviews/all`, { credentials: "include" })
      .then(r => r.json())
      .then(data => { setReviews(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadReviews(); }, []);

  const remove = async () => {
    try {
      await fetch(`${API}/reviews/${confirm.id}`, { method: "DELETE", credentials: "include" });
      setConfirm(null);
      loadReviews();
    } catch (err) {
      setConfirm(null);
    }
  };

  if (loading) return <div style={{ padding: 40, color: "#94a3b8" }}>⏳ Se încarcă recenziile...</div>;

  return (
    <div>
      {confirm && (
        <ConfirmModal
          message="Ești sigur că vrei să ștergi această recenzie?"
          onConfirm={remove}
          onCancel={() => setConfirm(null)}
        />
      )}

      <div className="adm-toolbar">
        <span>{reviews.length} recenzii</span>
      </div>

      {reviews.length === 0 ? (
        <div className="adm-empty">⭐ Nicio recenzie încă.</div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Produs</th>
                <th>User</th>
                <th>Rating</th>
                <th>Comentariu</th>
                <th>Data</th>
                <th>Acțiuni</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map(r => (
                <tr key={r.id}>
                  <td><strong>{r.product_name}</strong></td>
                  <td>{r.user_name}</td>
                  <td>{"⭐".repeat(r.rating)}</td>
                  <td>{r.comment || "—"}</td>
                  <td>{r.created_at ? new Date(r.created_at).toLocaleDateString("ro-RO") : "—"}</td>
                  <td>
                    <button className="adm-del-btn" onClick={() => setConfirm({ id: r.id })}>
                      🗑️ Șterge
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminReviews;