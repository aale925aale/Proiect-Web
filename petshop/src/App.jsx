import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import Header from "./components/Header";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Account from "./pages/Account";
import CartSidebar from "./components/CartSidebar";
import Checkout from "./pages/Checkout";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import Footer from "./components/Footer";
import Contact from "./pages/Contact";
import SocialButtons from "./components/SocialButtons";

function AppContent({ darkMode, toggleDarkMode, language, toggleLanguage, user, setUser,
  handleLogin, handleLogout, cart, setCart, cartOpen, setCartOpen,
  addToCart, removeFromCart, updateQty, clearCart,
  isAdmin, handleAdminLogin, handleAdminLogout, sessionLoaded }) {

  const location = useLocation();
  const isAdminPanel = location.pathname === "/admin" || location.pathname === "/admin-login";

  return (
    <div className={darkMode ? "app dark-mode" : "app"}>
      {!isAdminPanel && (
        <Header
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
          language={language}
          toggleLanguage={toggleLanguage}
          user={user}
          onLogout={handleLogout}
          cartCount={cart.reduce((s, i) => s + i.qty, 0)}
          onCartClick={() => setCartOpen(true)}
        />
      )}
      {!isAdminPanel && (
        <CartSidebar
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          cart={cart}
          updateQty={updateQty}
          removeFromCart={removeFromCart}
          darkMode={darkMode}
          language={language}
        />
      )}
      <main style={{ paddingTop: isAdminPanel ? "0" : "90px" }}>
        <Routes>
          <Route path="/" element={<Home darkMode={darkMode} language={language} />} />
          <Route path="/account" element={
            user?.role === "admin"
              ? <Admin onAdminLogout={handleAdminLogout} />
              : <Account darkMode={darkMode} language={language} user={user} setUser={setUser} sessionLoaded={sessionLoaded} />
          } />
          <Route path="/products" element={<Products darkMode={darkMode} language={language} user={user} addToCart={addToCart} />} />
          <Route path="/products/:category" element={<Products darkMode={darkMode} language={language} user={user} addToCart={addToCart} />} />
          <Route path="/login" element={<Login darkMode={darkMode} language={language} onLogin={handleLogin} user={user} />} />
          <Route path="/register" element={<Register darkMode={darkMode} language={language} onLogin={handleLogin} user={user} />} />
          <Route path="/checkout" element={<Checkout darkMode={darkMode} language={language} user={user} cart={cart} clearCart={clearCart} />} />
          <Route path="/cart" element={<h1 className="text-center mt-5">Cos</h1>} />
          <Route path="/admin-login" element={<AdminLogin onAdminLogin={handleAdminLogin} user={user} isAdmin={isAdmin} />} />
          <Route path="/admin" element={isAdmin ? <Admin onAdminLogout={handleAdminLogout} /> : <AdminLogin onAdminLogin={handleAdminLogin} />} />
          <Route path="/contact" element={<Contact darkMode={darkMode} language={language} />} />
        </Routes>
      </main>
      {!isAdminPanel && <SocialButtons />}
      {!isAdminPanel && <Footer darkMode={darkMode} language={language} user={user} />}
    </div>
  );
}

function App() {
  const [darkMode, setDarkMode]           = useState(false);
  const [language, setLanguage]           = useState("ro");
  const [user, setUser]                   = useState(null);
  const [cartOpen, setCartOpen]           = useState(false);
  const [isAdmin, setIsAdmin]             = useState(false);
  const [sessionLoaded, setSessionLoaded] = useState(false);

  const toggleDarkMode = () => setDarkMode(d => !d);
  const toggleLanguage = () => setLanguage(l => l === "ro" ? "en" : "ro");

  const getCartKey = (u) => u ? `hp_cart_${u.id}` : "hp_cart_guest";
  const CART_EXPIRY_MS = 60 * 60 * 1000; // 1 ora

  const loadCart = (key) => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "{}");
      // Format vechi (array simplu) — migreaza fara expirare
      if (Array.isArray(saved)) return saved;
      if (saved.expiry && Date.now() > saved.expiry) {
        localStorage.removeItem(key);
        return [];
      }
      return saved.items || [];
    } catch { return []; }
  };

  const saveCart = (key, items) => {
    localStorage.setItem(key, JSON.stringify({
      items,
      expiry: Date.now() + CART_EXPIRY_MS,
    }));
  };

  const [cart, setCart] = useState(() => loadCart("hp_cart_guest"));

  useEffect(() => {
    const key = getCartKey(user);
    saveCart(key, cart);
  }, [cart, user]);

  const handleLogin = (userData) => {
    setUser(userData);

    if (userData.role === "admin") {
      setIsAdmin(true);
      return;
    }

    const guestCart = loadCart("hp_cart_guest");
    const userCart  = loadCart(`hp_cart_${userData.id}`);

    const merged = [...userCart];
    guestCart.forEach(guestItem => {
      const existing = merged.find(i => i.id === guestItem.id);
      if (existing) existing.qty += guestItem.qty;
      else merged.push(guestItem);
    });

    setCart(merged);
    saveCart(`hp_cart_${userData.id}`, merged);
    localStorage.removeItem("hp_cart_guest");
  };

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {}
    setUser(null);
    setCart([]);
    setCartOpen(false);
    setIsAdmin(false);
  };

  // Admin login — nu mai golim user, lasam navbar-ul vizibil
  const handleAdminLogin = () => {
    setIsAdmin(true);
  };

  const handleAdminLogout = async () => {
    try {
      await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {}
    setIsAdmin(false);
    setUser(null);
  };

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
    setCartOpen(true);
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.id !== id));

  const updateQty = (id, qty) => {
    if (qty < 1) { removeFromCart(id); return; }
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty } : i));
  };

  const clearCart = () => {
    setCart([]);
    if (user) localStorage.removeItem(`hp_cart_${user.id}`);
    else localStorage.removeItem("hp_cart_guest");
  };

  useEffect(() => {
    fetch("http://localhost:5000/api/auth/me", { credentials: "include" })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.user) {
          setUser(data.user);
          if (data.user.role === "admin") setIsAdmin(true);

          const savedCart = loadCart(`hp_cart_${data.user.id}`);
          if (savedCart.length > 0) setCart(savedCart);
        }
      })
      .catch(() => {})
      .finally(() => setSessionLoaded(true));
  }, []);

  if (!sessionLoaded) return null;

  return (
    <BrowserRouter>
      <AppContent
        darkMode={darkMode} toggleDarkMode={toggleDarkMode}
        language={language} toggleLanguage={toggleLanguage}
        user={user} setUser={setUser}
        handleLogin={handleLogin} handleLogout={handleLogout}
        cart={cart} setCart={setCart}
        cartOpen={cartOpen} setCartOpen={setCartOpen}
        addToCart={addToCart} removeFromCart={removeFromCart}
        updateQty={updateQty} clearCart={clearCart}
        isAdmin={isAdmin}
        handleAdminLogin={handleAdminLogin}
        handleAdminLogout={handleAdminLogout}
        sessionLoaded={sessionLoaded}
      />
    </BrowserRouter>
  );
}

export default App;