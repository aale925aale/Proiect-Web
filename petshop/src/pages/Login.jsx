import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./AuthPages.css";

const API = "http://localhost:5000/api";

function Login({ darkMode, language, onLogin, user }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();
  const justLoggedIn = useRef(false);

  useEffect(() => {
    if (user && !justLoggedIn.current) {
      navigate(user.role === "admin" ? "/admin" : "/account", { replace: true });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // important pentru cookie de sesiune
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Eroare la autentificare.");
        setLoading(false);
        return;
      }

      onLogin(data.user);
      justLoggedIn.current = true;
      navigate(data.user.role === "admin" ? "/admin" : "/");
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
          {language === "ro" ? "Bine ai revenit!" : "Welcome back!"}
        </h2>
        <p className="auth-subtitle">
          {language === "ro" ? "Conectează-te la contul tău HappyPaws" : "Sign in to your HappyPaws account"}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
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

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading
              ? (language === "ro" ? "Se conectează..." : "Signing in...")
              : (language === "ro" ? "Conectează-te" : "Sign in")}
          </button>
        </form>

        <p className="auth-switch">
          {language === "ro" ? "Nu ai cont? " : "No account? "}
          <Link to="/register">{language === "ro" ? "Înregistrează-te" : "Register"}</Link>
        </p>


      </div>
    </div>
  );
}

export default Login;