const express = require("express");
const router  = express.Router();
const { getPool, sql } = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// GET RECENZIILE USERULUI LOGAT
router.get("/user", authMiddleware, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("user_id", sql.Int, req.user.id)
      .query(`
        SELECT r.id, r.rating, r.comment, r.created_at,
               p.name_ro as product_name
        FROM reviews r
        JOIN products p ON r.product_id = p.id
        WHERE r.user_id = @user_id
        ORDER BY r.created_at DESC
      `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

// GET TOATE RECENZIILE (admin)
router.get("/all", adminMiddleware, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .query(`
        SELECT r.id, r.rating, r.comment, r.created_at,
               r.product_id, p.name_ro as product_name,
               COALESCE(u.nickname, u.name) as user_name
        FROM reviews r
        JOIN products p ON r.product_id = p.id
        JOIN users u ON r.user_id = u.id
        ORDER BY r.created_at DESC
      `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

// GET TOATE RECENZIILE UNUI PRODUS
router.get("/:productId", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("product_id", sql.Int, req.params.productId)
      .query(`
        SELECT r.id, r.rating, r.comment, r.created_at,
               COALESCE(u.nickname, u.name) as user_name, u.avatar
        FROM reviews r
        JOIN users u ON r.user_id = u.id
        WHERE r.product_id = @product_id
        ORDER BY r.created_at DESC
      `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

// ADAUGA / ACTUALIZEAZA RECENZIE
router.post("/", authMiddleware, async (req, res) => {
  const { product_id, rating, comment } = req.body;
  const userId = req.user.id;

  try {
    const pool = await getPool();

    const existing = await pool.request()
      .input("product_id", sql.Int, product_id)
      .input("user_id",    sql.Int, userId)
      .query("SELECT id FROM reviews WHERE product_id = @product_id AND user_id = @user_id");

    if (existing.recordset.length > 0) {
      await pool.request()
        .input("product_id", sql.Int,      product_id)
        .input("user_id",    sql.Int,      userId)
        .input("rating",     sql.Int,      rating)
        .input("comment",    sql.NVarChar, comment)
        .query(`
          UPDATE reviews
          SET rating = @rating, comment = @comment, created_at = GETDATE()
          WHERE product_id = @product_id AND user_id = @user_id
        `);
    } else {
      await pool.request()
        .input("product_id", sql.Int,      product_id)
        .input("user_id",    sql.Int,      userId)
        .input("rating",     sql.Int,      rating)
        .input("comment",    sql.NVarChar, comment)
        .query(`
          INSERT INTO reviews (product_id, user_id, rating, comment)
          VALUES (@product_id, @user_id, @rating, @comment)
        `);
    }

    res.json({ message: "Recenzie salvata." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

// STERGE RECENZIE (admin)
router.delete("/:id", adminMiddleware, async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input("id", sql.Int, req.params.id)
      .query("DELETE FROM reviews WHERE id = @id");
    res.json({ message: "Recenzie stearsa." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

module.exports = router;