import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Account.css";

const API = "http://localhost:5000/api";

const AVATARS = [
  { id: "dog",    src: "/images/dog_icon.jpg",    label: "Câine" },
  { id: "cat",    src: "/images/cat_icon.jpg",    label: "Pisică" },
  { id: "bird",   src: "/images/bird_icon.jpg",   label: "Papagal" },
  { id: "rodent", src: "/images/rodent_icon.jpg", label: "Hamster" },
  { id: "human1", src: "/images/avatar_human1.png", label: "Uman 1" },
  { id: "human2", src: "/images/avatar_human2.png", label: "Uman 2" },
];

function Account({ darkMode, language, user, setUser, sessionLoaded }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (sessionLoaded && !user) navigate("/login");
  }, [user, sessionLoaded]);

  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar]     = useState("dog");
  const [address, setAddress]   = useState("");
  const [saved, setSaved]       = useState(false);
  const [tab, setTab]           = useState("profile");
  const [orders, setOrders]     = useState([]);
  const [reviews, setReviews]   = useState([]);
  const [loading, setLoading]   = useState(true);

  // Schimbare parola
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState({ text: "", ok: false });

  // Stergere cont
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteMsg, setDeleteMsg] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Încarcă profilul din DB
  useEffect(() => {
    if (!user) return;
    fetch(`${API}/users/profile`, { credentials: "include" })
      .then(r => r.json())
      .then(data => {
        setNickname(data.nickname || user.name || "");
        setAvatar(data.avatar || "dog");
        setAddress(data.address || "");
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user]);

  // Încarcă comenzile din DB
  useEffect(() => {
    if (!user) return;
    fetch(`${API}/orders/my`, { credentials: "include" })
      .then(r => r.json())
      .then(data => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]));
  }, [user]);

  // Încarcă recenziile din DB
  useEffect(() => {
    if (!user) return;
    fetch(`${API}/reviews/user`, { credentials: "include" })
      .then(r => r.json())
      .then(data => setReviews(Array.isArray(data) ? data : []))
      .catch(() => setReviews([]));
  }, [user]);

  const handleChangePassword = async () => {
    setPasswordMsg({ text: "", ok: false });
    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordMsg({ text: language === "ro" ? "Completează toate câmpurile." : "Fill in all fields.", ok: false });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ text: language === "ro" ? "Parolele nu coincid." : "Passwords don't match.", ok: false });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMsg({ text: language === "ro" ? "Parola trebuie să aibă minim 6 caractere." : "Password must be at least 6 characters.", ok: false });
      return;
    }
    try {
      const res = await fetch(`${API}/users/profile/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) { setPasswordMsg({ text: data.error, ok: false }); return; }
      setPasswordMsg({ text: language === "ro" ? "✓ Parola a fost schimbată!" : "✓ Password changed!", ok: true });
      setOldPassword(""); setNewPassword(""); setConfirmPassword("");
    } catch {
      setPasswordMsg({ text: language === "ro" ? "Eroare de conexiune." : "Connection error.", ok: false });
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) { setDeleteMsg(language === "ro" ? "Introdu parola." : "Enter your password."); return; }
    try {
      const res = await fetch(`${API}/users/profile/me`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password: deletePassword }),
      });
      const data = await res.json();
      if (!res.ok) { setDeleteMsg(data.error); return; }
      // Delogheaza userul si redirecteaza
      setUser(null);
      navigate("/");
    } catch {
      setDeleteMsg(language === "ro" ? "Eroare de conexiune." : "Connection error.");
    }
  };

  const handleSave = async () => {
    try {
      await fetch(`${API}/users/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nickname, avatar, address }),
      });
      setUser({ ...user, name: nickname || user.name });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error("Eroare salvare profil:", err);
    }
  };

  const currentAvatar = AVATARS.find(a => a.id === avatar) || AVATARS[0];

  if (!user || loading) return (
    <div className={`account-page${darkMode ? " dark" : ""}`}>
      <div style={{ textAlign: "center", padding: "80px" }}>⏳ Se încarcă...</div>
    </div>
  );

  return (
    <div className={`account-page${darkMode ? " dark" : ""}`}>
      <div className="account-container">

        {/* HEADER PROFIL */}
        <div className="account-hero">
          <img src={currentAvatar.src} alt="avatar" className="account-avatar-big" />
          <div>
            <h2 className="account-name">{nickname || user.name}</h2>
            <p className="account-email">{user.email}</p>
          </div>
        </div>

        {/* TABS */}
        <div className="account-tabs">
          <button className={`acc-tab${tab === "profile" ? " active" : ""}`} onClick={() => setTab("profile")}>
            {language === "ro" ? "Profilul meu" : "My profile"}
          </button>
          <button className={`acc-tab${tab === "reviews" ? " active" : ""}`} onClick={() => setTab("reviews")}>
            {language === "ro" ? "Recenziile mele" : "My reviews"}
          </button>
          <button className={`acc-tab${tab === "orders" ? " active" : ""}`} onClick={() => setTab("orders")}>
            {language === "ro" ? "Comenzile mele" : "My orders"}
          </button>
          <button className={`acc-tab${tab === "settings" ? " active" : ""}`} onClick={() => setTab("settings")}>
            {language === "ro" ? "Setări cont" : "Account settings"}
          </button>
        </div>

        {/* TAB PROFIL */}
        {tab === "profile" && (
          <div className="account-card">
            <div className="section-block">
              <h3>{language === "ro" ? "Alege avatarul" : "Choose avatar"}</h3>
              <div className="avatar-grid">
                {AVATARS.map(av => (
                  <div key={av.id} className={`avatar-option${avatar === av.id ? " selected" : ""}`} onClick={() => setAvatar(av.id)}>
                    <img src={av.src} alt={av.label} />
                    <span>{av.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="section-block">
              <h3>Nickname</h3>
              <input
                className={`acc-input${darkMode ? " dark" : ""}`}
                type="text"
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                placeholder={language === "ro" ? "Cum vrei să te strige alții?" : "What should others call you?"}
              />
            </div>

            <div className="section-block">
              <h3>{language === "ro" ? "Adresă de livrare" : "Delivery address"}</h3>
              <textarea
                className={`acc-input acc-textarea${darkMode ? " dark" : ""}`}
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder={language === "ro" ? "Strada, număr, oraș, județ..." : "Street, number, city, county..."}
                rows={3}
              />
            </div>

            <button className="acc-save-btn" onClick={handleSave}>
              {saved
                ? (language === "ro" ? "✓ Salvat!" : "✓ Saved!")
                : (language === "ro" ? "Salvează modificările" : "Save changes")}
            </button>
          </div>
        )}

        {/* TAB RECENZII */}
        {tab === "reviews" && (
          <div className="account-card">
            {reviews.length === 0 ? (
              <div className="no-reviews">
                <span>⭐</span>
                <p>{language === "ro" ? "Nu ai lăsat nicio recenzie încă." : "You haven't left any reviews yet."}</p>
              </div>
            ) : (
              reviews.map((r, i) => (
                <div key={i} className="review-item">
                  <div className="review-header">
                    <strong>{r.product_name || r.productName}</strong>
                    <span className="review-stars">{"⭐".repeat(r.rating)}</span>
                  </div>
                  <p>{r.comment}</p>
                  <small>{new Date(r.created_at).toLocaleDateString("ro-RO")}</small>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB COMENZI */}
        {tab === "orders" && (
          <div className="account-card">
            {orders.length === 0 ? (
              <div className="no-reviews">
                <span>📦</span>
                <p>{language === "ro" ? "Nu ai nicio comandă încă." : "No orders yet."}</p>
              </div>
            ) : (
              orders.map(order => (
                <div key={order.id} className="order-item">
                  <div className="order-header">
                    <span className="order-date">📅 {order.date}</span>
                    <span className="order-total">💰 {parseFloat(order.total).toFixed(2)} RON</span>
                  </div>
                  <p className="order-address">📍 {order.address}</p>
                  <div className="order-products">
                    {order.items?.map((item, i) => (
                      <div key={i} className="order-product-row">
                        <span>{language === "ro" ? item.nameRO : item.nameEN}</span>
                        <span>x{item.qty} — {(item.price * item.qty).toFixed(2)} RON</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB SETARI */}
        {tab === "settings" && (
          <div className="account-card">
            {/* SCHIMBARE PAROLA */}
            <div className="section-block">
              <h3>🔒 {language === "ro" ? "Schimbă parola" : "Change password"}</h3>
              <input
                className={`acc-input${darkMode ? " dark" : ""}`}
                type="password" placeholder={language === "ro" ? "Parola veche" : "Old password"}
                value={oldPassword} onChange={e => setOldPassword(e.target.value)}
              />
              <input
                className={`acc-input${darkMode ? " dark" : ""}`}
                type="password" placeholder={language === "ro" ? "Parola nouă" : "New password"}
                value={newPassword} onChange={e => setNewPassword(e.target.value)}
                style={{ marginTop: 10 }}
              />
              <input
                className={`acc-input${darkMode ? " dark" : ""}`}
                type="password" placeholder={language === "ro" ? "Confirmă parola nouă" : "Confirm new password"}
                value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                style={{ marginTop: 10 }}
              />
              {passwordMsg.text && (
                <p style={{ color: passwordMsg.ok ? "#28a745" : "#e53e3e", marginTop: 8, fontSize: "0.9rem" }}>
                  {passwordMsg.text}
                </p>
              )}
              <button className="acc-save-btn" onClick={handleChangePassword} style={{ marginTop: 12 }}>
                {language === "ro" ? "Schimbă parola" : "Change password"}
              </button>
            </div>

            {/* STERGERE CONT */}
            <div className="section-block" style={{ marginTop: 32, borderTop: "1px solid #eee", paddingTop: 24 }}>
              <h3 style={{ color: "#e53e3e" }}>⚠️ {language === "ro" ? "Șterge contul" : "Delete account"}</h3>
              <p style={{ color: "#888", fontSize: "0.9rem", marginBottom: 12 }}>
                {language === "ro"
                  ? "Această acțiune este ireversibilă. Toate datele tale vor fi șterse."
                  : "This action is irreversible. All your data will be deleted."}
              </p>
              {!showDeleteConfirm ? (
                <button onClick={() => setShowDeleteConfirm(true)} style={{
                  padding: "10px 20px", background: "transparent", border: "2px solid #e53e3e",
                  color: "#e53e3e", borderRadius: 10, cursor: "pointer", fontWeight: 600
                }}>
                  {language === "ro" ? "Șterge contul" : "Delete account"}
                </button>
              ) : (
                <>
                  <input
                    className={`acc-input${darkMode ? " dark" : ""}`}
                    type="password"
                    placeholder={language === "ro" ? "Introdu parola pentru confirmare" : "Enter password to confirm"}
                    value={deletePassword} onChange={e => setDeletePassword(e.target.value)}
                  />
                  {deleteMsg && <p style={{ color: "#e53e3e", fontSize: "0.9rem", marginTop: 8 }}>{deleteMsg}</p>}
                  <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                    <button onClick={handleDeleteAccount} style={{
                      padding: "10px 20px", background: "#e53e3e", border: "none",
                      color: "#fff", borderRadius: 10, cursor: "pointer", fontWeight: 600
                    }}>
                      {language === "ro" ? "Confirmă ștergerea" : "Confirm deletion"}
                    </button>
                    <button onClick={() => { setShowDeleteConfirm(false); setDeletePassword(""); setDeleteMsg(""); }} style={{
                      padding: "10px 20px", background: "transparent", border: "1px solid #aaa",
                      color: "#888", borderRadius: 10, cursor: "pointer"
                    }}>
                      {language === "ro" ? "Anulează" : "Cancel"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default Account;