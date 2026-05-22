import { useState, useEffect } from "react";
import ConfirmModal from "./ConfirmModal";

const API = "http://localhost:5000/api";

function AdminUsers() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null); // { id }

  const loadUsers = () => {
    fetch(`${API}/users/all`, { credentials: "include" })
      .then(r => r.json())
      .then(data => { setUsers(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadUsers(); }, []);

  const remove = async () => {
    try {
      await fetch(`${API}/users/${confirm.id}`, { method: "DELETE", credentials: "include" });
      setConfirm(null);
      loadUsers();
    } catch (err) {
      setConfirm(null);
    }
  };

  if (loading) return <div style={{ padding: 40, color: "#94a3b8" }}>⏳ Se încarcă utilizatorii...</div>;

  return (
    <div>
      {confirm && (
        <ConfirmModal
          message="Ești sigur că vrei să ștergi acest cont?"
          onConfirm={remove}
          onCancel={() => setConfirm(null)}
        />
      )}

      <div className="adm-toolbar">
        <span>{users.length} utilizatori</span>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Nume</th>
              <th>Email</th>
              <th>Rol</th>
              <th>Înregistrat</th>
              <th>Acțiuni</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td><strong>{u.name}</strong></td>
                <td>{u.email}</td>
                <td><span className={`adm-role adm-role--${u.role}`}>{u.role}</span></td>
                <td>{u.created_at ? new Date(u.created_at).toLocaleDateString("ro-RO") : "—"}</td>
                <td>
                  {u.role !== "admin" && (
                    <button className="adm-del-btn" onClick={() => setConfirm({ id: u.id })}>
                      🗑️ Șterge
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminUsers;