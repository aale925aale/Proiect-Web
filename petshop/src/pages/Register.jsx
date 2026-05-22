import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./AuthPages.css";

const API = "http://localhost:5000/api";

function Register({ darkMode, language, onLogin, user }) {
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();
  const justRegistered = useRef(false);

  useEffect(() => {
    if (user && !justRegistered.current) {
      navigate("/account", { replace: true });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError(language === "ro" ? "Parolele nu coincid." : "Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError(language === "ro" ? "Parola trebuie să aibă minim 6 caractere." : "Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Eroare la înregistrare.");
        setLoading(false);
        return;
      }

      onLogin(data.user);
      justRegistered.current = true;
      navigate("/");
    } catch (err) {
      setError(language === "ro" ? "Eroare de conexiune." : "Connection error.");
      setLoading(false);
    }
  };

  return (
    <div className={`auth-page${darkMode ? " dark" : ""}`}>
      <div className={`auth-card${darkMode ? " dark" : ""}`}>
        <div className="auth-logo">🐾</div>
        <h2 className="auth-title">
          {language === "ro" ? "Creează un cont" : "Create an account"}
        </h2>
        <p className="auth-subtitle">
          {language === "ro" ? "Alătură-te comunității HappyPaws" : "Join the HappyPaws community"}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field">
            <label>{language === "ro" ? "Nume complet" : "Full name"}</label>
            <input
              type="text"
              placeholder={language === "ro" ? "Ion Popescu" : "John Doe"}
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className={darkMode ? "dark" : ""}
            />
          </div>

          <div className="auth-field">
            <label>{language === "ro" ? "Adresă email" : "Email address"}</label>
            <input
              type="email"
              placeholder="exemplu@email.ro"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className={darkMode ? "dark" : ""}
            />
          </div>

          <div className="auth-field">
            <label>{language === "ro" ? "Parolă" : "Password"}</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className={darkMode ? "dark" : ""}
            />
          </div>

          <div className="auth-field">
            <label>{language === "ro" ? "Confirmă parola" : "Confirm password"}</label>
            <input
              type="password"
              placeholder="••••••••"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              required
              className={darkMode ? "dark" : ""}
            />
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading
              ? (language === "ro" ? "Se înregistrează..." : "Registering...")
              : (language === "ro" ? "Înregistrează-te" : "Register")}
          </button>
        </form>

        <p className="auth-switch">
          {language === "ro" ? "Ai deja cont? " : "Already have an account? "}
          <Link to="/login">{language === "ro" ? "Conectează-te" : "Sign in"}</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;