const express = require("express");
const router  = express.Router();
const { getPool, sql } = require("../config/db");
const adminMiddleware = require("../middleware/adminMiddleware");

// TRIMITE MESAJ
router.post("/", async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message)
    return res.status(400).json({ error: "Completeaza toate campurile." });

  try {
    const pool = await getPool();
    await pool.request()
      .input("name",    sql.NVarChar, name)
      .input("email",   sql.NVarChar, email)
      .input("message", sql.NVarChar, message)
      .query(`
        INSERT INTO contact_messages (name, email, message)
        VALUES (@name, @email, @message)
      `);
    res.json({ message: "Mesaj trimis cu succes!" });
  } catch (err) {
    res.status(500).json({ error: "Eroare server." });
  }
});

// GET TOATE MESAJELE (admin)
router.get("/", adminMiddleware, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .query("SELECT * FROM contact_messages ORDER BY created_at DESC");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: "Eroare server." });
  }
});

// MARCHEAZA CA CITIT
router.put("/:id/read", adminMiddleware, async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input("id", sql.Int, req.params.id)
      .query("UPDATE contact_messages SET is_read = 1 WHERE id = @id");
    res.json({ message: "Marcat ca citit." });
  } catch (err) {
    res.status(500).json({ error: "Eroare server." });
  }
});

// STERGE MESAJ
router.delete("/:id", adminMiddleware, async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input("id", sql.Int, req.params.id)
      .query("DELETE FROM contact_messages WHERE id = @id");
    res.json({ message: "Mesaj sters." });
  } catch (err) {
    res.status(500).json({ error: "Eroare server." });
  }
});

module.exports = router;