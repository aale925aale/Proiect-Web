import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminLogin.css";

const API = "http://localhost:5000/api";

function AdminLogin({ onAdminLogin, user, isAdmin }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();
  const justLoggedIn = useRef(false);

  useEffect(() => {
    if (!justLoggedIn.current) {
      if (isAdmin) navigate("/admin", { replace: true });
      else if (user) navigate("/", { replace: true });
    }
  }, [user, isAdmin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Credențiale incorecte.");
        setLoading(false);
        return;
      }

      if (data.user?.role !== "admin") {
        setError("Nu ai permisiuni de administrator.");
        setLoading(false);
        return;
      }

      onAdminLogin();
      justLoggedIn.current = true;
      navigate("/admin");
    } catch (err) {
      setError("Eroare de conexiune la server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-logo">🛡️</div>
        <h2>Admin Panel</h2>
        <p>HappyPaws Management</p>

        <form onSubmit={handleSubmit}>
          <div className="adm-field">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="admin@happypaws.ro"
              required
            />
          </div>
          <div className="adm-field">
            <label>Parolă</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {error && <p className="adm-error">{error}</p>}
          <button type="submit" className="adm-login-btn" disabled={loading}>
            {loading ? "Se verifică..." : "Intră în panou"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;