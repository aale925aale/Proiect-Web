import { useState, useEffect } from "react";
import ConfirmModal from "./ConfirmModal";

const API = "http://localhost:5000/api";
const EMPTY = {
  name_ro: "", name_en: "", category: "dogs", type: "food",
  price: "", image: "", description_ro: "", description_en: "",
  is_promo: false, old_price: ""
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [isNew, setIsNew]       = useState(false);
  const [search, setSearch]     = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterType, setFilterType]         = useState("all");
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState("");
  const [confirm, setConfirm]   = useState(null); // { id }

  // Încarcă produsele din DB
  const loadProducts = () => {
    fetch(`${API}/products`, { credentials: "include" })
      .then(r => r.json())
      .then(data => { setProducts(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadProducts(); }, []);

  const openEdit = (p) => {
    setEditing(p.id);
    setForm({
      name_ro:        p.name_ro        || "",
      name_en:        p.name_en        || "",
      category:       p.category       || "dogs",
      type:           p.type           || "food",
      price:          p.price          || "",
      image:          p.image          || "",
      description_ro: p.description_ro || "",
      description_en: p.description_en || "",
      is_promo:       p.is_promo === 1 || p.is_promo === true,
      old_price:      p.old_price      || "",
    });
    setIsNew(false);
    setError("");
  };

  const openNew = () => {
    setEditing("new");
    setForm(EMPTY);
    setIsNew(true);
    setError("");
  };

  const cancel = () => { setEditing(null); setForm(EMPTY); setError(""); };

  const save = async () => {
    if (!form.name_ro || !form.price) { setError("Completează Nume RO și Preț."); return; }
    setSaving(true);
    try {
      const body = {
        ...form,
        price:     parseFloat(form.price),
        old_price: form.is_promo && form.old_price ? parseFloat(form.old_price) : null,
        is_promo:  form.is_promo ? 1 : 0,
      };

      const res = await fetch(
        isNew ? `${API}/products` : `${API}/products/${editing}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(body),
        }
      );

      if (!res.ok) throw new Error("Eroare server");
      loadProducts();
      cancel();
    } catch (err) {
      setError("Eroare la salvare. Încearcă din nou.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await fetch(`${API}/products/${confirm.id}`, { method: "DELETE", credentials: "include" });
      setConfirm(null);
      loadProducts();
    } catch (err) {
      setConfirm(null);
    }
  };

  const togglePromo = async (p) => {
    const isPromo = p.is_promo === 1 || p.is_promo === true;
    const body = {
      name_ro:        p.name_ro,
      name_en:        p.name_en,
      category:       p.category,
      type:           p.type,
      price:          parseFloat(p.price),
      image:          p.image,
      description_ro: p.description_ro,
      description_en: p.description_en,
      is_promo:       isPromo ? 0 : 1,
      old_price:      isPromo ? null : parseFloat((p.price * 1.3).toFixed(2)),
    };
    try {
      await fetch(`${API}/products/${p.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      loadProducts();
    } catch (err) {
      console.error("Eroare la actualizare promo.");
    }
  };

  const filtered = products.filter(p => {
    const matchSearch =
      (p.name_ro || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.name_en || "").toLowerCase().includes(search.toLowerCase());
    const matchCat  = filterCategory === "all" || p.category === filterCategory;
    const matchType = filterType === "all" || p.type === filterType;
    return matchSearch && matchCat && matchType;
  });

  if (loading) return <div style={{ padding: 40, color: "#94a3b8" }}>⏳ Se încarcă produsele...</div>;

  return (
    <div>
      {confirm && (
        <ConfirmModal
          message="Ești sigur că vrei să ștergi acest produs?"
          onConfirm={remove}
          onCancel={() => setConfirm(null)}
        />
      )}

      <div className="adm-toolbar">
        <span>{filtered.length} / {products.length} produse</span>
        <button className="adm-add-btn" onClick={openNew}>+ Adaugă produs</button>
      </div>

      {/* SEARCH + FILTRE */}
      <div className="adm-filters">
        <input className="adm-search" type="text" placeholder="🔍 Caută produs..."
          value={search} onChange={e => setSearch(e.target.value)} />
        <select className="adm-select" value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
          <option value="all">Toate categoriile</option>
          <option value="dogs">Câini</option>
          <option value="cats">Pisici</option>
          <option value="birds">Păsări</option>
          <option value="rodents">Rozătoare</option>
        </select>
        <select className="adm-select" value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="all">Toate tipurile</option>
          <option value="food">Hrană</option>
          <option value="accessory">Accesoriu</option>
          <option value="toy">Jucărie</option>
        </select>
        {(search || filterCategory !== "all" || filterType !== "all") && (
          <button className="adm-clear-btn" onClick={() => { setSearch(""); setFilterCategory("all"); setFilterType("all"); }}>
            ✕ Resetează
          </button>
        )}
      </div>

      {/* FORMULAR EDITARE / ADĂUGARE */}
      {editing && (
        <div className="adm-form-card">
          <h3>{isNew ? "Produs nou" : "Editează produsul"}</h3>
          {error && <p style={{ color: "#f87171", marginBottom: 8 }}>⚠️ {error}</p>}
          <div className="adm-form-grid">
            <div className="adm-form-field">
              <label>Nume RO *</label>
              <input value={form.name_ro} onChange={e => setForm({ ...form, name_ro: e.target.value })} />
            </div>
            <div className="adm-form-field">
              <label>Nume EN</label>
              <input value={form.name_en} onChange={e => setForm({ ...form, name_en: e.target.value })} />
            </div>
            <div className="adm-form-field">
              <label>Categorie</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                <option value="dogs">Câini</option>
                <option value="cats">Pisici</option>
                <option value="birds">Păsări</option>
                <option value="rodents">Rozătoare</option>
              </select>
            </div>
            <div className="adm-form-field">
              <label>Tip</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="food">Hrană</option>
                <option value="accessory">Accesoriu</option>
                <option value="toy">Jucărie</option>
              </select>
            </div>
            <div className="adm-form-field">
              <label>Preț (RON) *</label>
              <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="adm-form-field">
              <label>URL Imagine</label>
              <input value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} placeholder="/images/produs.jpg" />
            </div>
            <div className="adm-form-field">
              <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input type="checkbox" checked={form.is_promo}
                  onChange={e => setForm({ ...form, is_promo: e.target.checked })} />
                🔥 Produs la promoție
              </label>
            </div>
            {form.is_promo && (
              <div className="adm-form-field">
                <label>Preț vechi (RON)</label>
                <input type="number" value={form.old_price}
                  onChange={e => setForm({ ...form, old_price: e.target.value })}
                  placeholder="ex: 49.99" />
              </div>
            )}
            <div className="adm-form-field full">
              <label>Descriere RO</label>
              <textarea value={form.description_ro} onChange={e => setForm({ ...form, description_ro: e.target.value })} rows={2} />
            </div>
            <div className="adm-form-field full">
              <label>Descriere EN</label>
              <textarea value={form.description_en} onChange={e => setForm({ ...form, description_en: e.target.value })} rows={2} />
            </div>
          </div>
          <div className="adm-form-actions">
            <button className="adm-save-btn" onClick={save} disabled={saving}>
              {saving ? "Se salvează..." : "💾 Salvează"}
            </button>
            <button className="adm-cancel-btn" onClick={cancel}>Anulează</button>
          </div>
        </div>
      )}

      {/* TABEL PRODUSE */}
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Imagine</th>
              <th>Nume</th>
              <th>Categorie</th>
              <th>Tip</th>
              <th>Preț</th>
              <th>Promo</th>
              <th>Acțiuni</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id}>
                <td><img src={p.image} alt={p.name_ro} className="adm-product-img" /></td>
                <td>
                  <p className="adm-pname">{p.name_ro}</p>
                  <p className="adm-pname-en">{p.name_en}</p>
                </td>
                <td><span className={`adm-cat adm-cat--${p.category}`}>{p.category}</span></td>
                <td>{p.type}</td>
                <td className="adm-price">{parseFloat(p.price).toFixed(2)} RON</td>
                <td>
                  <button
                    className={`adm-promo-toggle${(p.is_promo === 1 || p.is_promo === true) ? " on" : ""}`}
                    onClick={() => togglePromo(p)}
                    title="Toggle promoție"
                  >
                    {(p.is_promo === 1 || p.is_promo === true) ? "🔥 DA" : "—"}
                  </button>
                </td>
                <td className="adm-actions">
                  <button className="adm-edit-btn" onClick={() => openEdit(p)}>✏️ Edit</button>
                  <button className="adm-del-btn" onClick={() => setConfirm({ id: p.id })}>🗑️ Șterge</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminProducts;