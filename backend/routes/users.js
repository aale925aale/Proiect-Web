const express = require("express");
const router  = express.Router();
const jwt     = require("jsonwebtoken");
const { getPool, sql } = require("../config/db");
const authMiddleware  = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// GET PROFILUL USERULUI LOGAT
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("id", sql.Int, req.user.id)
      .query("SELECT id, name, email, role, nickname, avatar, address FROM users WHERE id = @id");
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: "Eroare server." });
  }
});

// ACTUALIZEAZA PROFILUL
router.put("/profile", authMiddleware, async (req, res) => {
  const { nickname, avatar, address } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input("id",       sql.Int,      req.user.id)
      .input("nickname", sql.NVarChar, nickname)
      .input("avatar",   sql.NVarChar, avatar)
      .input("address",  sql.NVarChar, address)
      .query(`
        UPDATE users SET nickname = @nickname, avatar = @avatar, address = @address
        WHERE id = @id
      `);

    // Regenereaza JWT cu datele noi
    const newToken = jwt.sign(
      {
        id:       req.user.id,
        name:     nickname || req.user.name,
        email:    req.user.email,
        role:     req.user.role,
        avatar:   avatar,
        nickname: nickname,
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.cookie("token", newToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.json({ message: "Profil actualizat." });
  } catch (err) {
    res.status(500).json({ error: "Eroare server." });
  }
});

// SCHIMBA PAROLA
router.put("/profile/password", authMiddleware, async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword)
    return res.status(400).json({ error: "Completeaza toate campurile." });
  if (newPassword.length < 6)
    return res.status(400).json({ error: "Parola nouă trebuie să aibă minim 6 caractere." });
  if (newPassword.length > 72)
    return res.status(400).json({ error: "Parola este prea lungă." });

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("id", sql.Int, req.user.id)
      .query("SELECT password FROM users WHERE id = @id");

    const user = result.recordset[0];
    if (!user) return res.status(404).json({ error: "Userul nu există." });

    const match = await require("bcryptjs").compare(oldPassword, user.password);
    if (!match) return res.status(401).json({ error: "Parola veche este incorectă." });

    const hash = await require("bcryptjs").hash(newPassword, 10);
    await pool.request()
      .input("id",       sql.Int,      req.user.id)
      .input("password", sql.NVarChar, hash)
      .query("UPDATE users SET password = @password WHERE id = @id");

    res.json({ message: "Parola a fost schimbată." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

// STERGE PROPRIUL CONT
router.delete("/profile/me", authMiddleware, async (req, res) => {
  const { password } = req.body;

  if (!password)
    return res.status(400).json({ error: "Introdu parola pentru confirmare." });

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("id", sql.Int, req.user.id)
      .query("SELECT password, role FROM users WHERE id = @id");

    const user = result.recordset[0];
    if (!user) return res.status(404).json({ error: "Userul nu există." });
    if (user.role === "admin") return res.status(403).json({ error: "Adminul nu își poate șterge contul." });

    const match = await require("bcryptjs").compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Parola este incorectă." });

    await pool.request()
      .input("id", sql.Int, req.user.id)
      .query("DELETE FROM reviews WHERE user_id = @id");

    await pool.request()
      .input("id", sql.Int, req.user.id)
      .query("UPDATE orders SET user_id = NULL WHERE user_id = @id");

    await pool.request()
      .input("id", sql.Int, req.user.id)
      .query("DELETE FROM users WHERE id = @id");

    res.clearCookie("token");
    res.json({ message: "Cont șters." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

// GET TOTI USERII (admin)
router.get("/all", adminMiddleware, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .query("SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: "Eroare server." });
  }
});

// STERGE USER (admin)
router.delete("/:id", adminMiddleware, async (req, res) => {
  const userId = parseInt(req.params.id);

  if (req.user.id === userId)
    return res.status(400).json({ error: "Nu iti poti sterge propriul cont." });

  try {
    const pool = await getPool();

    const check = await pool.request()
      .input("id", sql.Int, userId)
      .query("SELECT role FROM users WHERE id = @id");

    if (!check.recordset[0])
      return res.status(404).json({ error: "Userul nu exista." });

    if (check.recordset[0].role === "admin")
      return res.status(403).json({ error: "Nu poti sterge un administrator." });

    await pool.request()
      .input("id", sql.Int, userId)
      .query("DELETE FROM reviews WHERE user_id = @id");

    await pool.request()
      .input("id", sql.Int, userId)
      .query("UPDATE orders SET user_id = NULL WHERE user_id = @id");

    await pool.request()
      .input("id", sql.Int, userId)
      .query("DELETE FROM users WHERE id = @id");

    res.json({ message: "User sters." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

module.exports = router;