const express = require("express");
const router  = express.Router();
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const { getPool, sql } = require("../config/db");

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function sendToken(res, userData) {
  const token = jwt.sign(
    {
      id:       userData.id,
      name:     userData.name,
      email:    userData.email,
      role:     userData.role,
      avatar:   userData.avatar,
      nickname: userData.nickname,
    },
    process.env.JWT_SECRET,
    { expiresIn: "24h" }
  );

  res.cookie("token", token, {
    httpOnly: true,   // inaccesibil din JS — protectie XSS
    sameSite: "lax",  // protectie CSRF
    secure: false,    // pune TRUE in productie cu HTTPS
    maxAge: 24 * 60 * 60 * 1000, // 24 ore
  });

  return token;
}

// REGISTER
router.post("/register", async (req, res) => {
  let { name, email, password } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ error: "Completeaza toate campurile." });

  if (name.length > 100)
    return res.status(400).json({ error: "Numele este prea lung." });
  if (password.length > 72)
    return res.status(400).json({ error: "Parola este prea lunga (max 72 caractere)." });
  if (password.length < 6)
    return res.status(400).json({ error: "Parola trebuie sa aiba cel putin 6 caractere." });

  email = email.toLowerCase().trim();

  if (!isValidEmail(email))
    return res.status(400).json({ error: "Adresa de email invalida." });

  try {
    const pool = await getPool();

    const existing = await pool.request()
      .input("email", sql.NVarChar, email)
      .query("SELECT id FROM users WHERE email = @email");

    if (existing.recordset.length > 0)
      return res.status(400).json({ error: "Email deja inregistrat." });

    const hash = await bcrypt.hash(password, 10);

    const result = await pool.request()
      .input("name",     sql.NVarChar, name.trim())
      .input("email",    sql.NVarChar, email)
      .input("password", sql.NVarChar, hash)
      .query(`
        INSERT INTO users (name, email, password)
        OUTPUT INSERTED.id, INSERTED.name, INSERTED.email, INSERTED.role
        VALUES (@name, @email, @password)
      `);

    const user = result.recordset[0];
    const userData = {
      id:       user.id,
      name:     user.name,
      email:    user.email,
      role:     user.role,
      nickname: null,
      avatar:   "dog",
    };

    sendToken(res, userData);
    res.json({ user: userData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  let { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: "Completeaza toate campurile." });

  if (password.length > 72)
    return res.status(400).json({ error: "Parola invalida." });

  email = email.toLowerCase().trim();

  if (!isValidEmail(email))
    return res.status(400).json({ error: "Adresa de email invalida." });

  try {
    const pool = await getPool();

    const result = await pool.request()
      .input("email", sql.NVarChar, email)
      .query("SELECT * FROM users WHERE email = @email");

    const user = result.recordset[0];

    if (!user) {
      await bcrypt.compare(password, "$2b$10$invalidhashtopreventtimingattack00000000000000000000000");
      return res.status(401).json({ error: "Email sau parola incorecte." });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ error: "Email sau parola incorecte." });

    const userData = {
      id:       user.id,
      name:     user.nickname || user.name,
      email:    user.email,
      role:     user.role,
      avatar:   user.avatar,
      nickname: user.nickname,
    };

    sendToken(res, userData);
    res.json({ user: userData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

// LOGOUT
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Deconectat." });
});

// GET CURRENT USER
router.get("/me", (req, res) => {
  const token = req.cookies?.token;
  if (!token)
    return res.status(401).json({ error: "Neautentificat." });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ user: decoded });
  } catch {
    res.status(401).json({ error: "Token invalid." });
  }
});

module.exports = router;