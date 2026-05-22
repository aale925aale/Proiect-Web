const express = require("express");
const router  = express.Router();
const { getPool, sql } = require("../config/db");
const adminMiddleware = require("../middleware/adminMiddleware");

// GET ALL PRODUCTS
router.get("/", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .query("SELECT * FROM products ORDER BY created_at DESC");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: "Eroare server." });
  }
});

// GET PROMOS
router.get("/promos", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .query("SELECT * FROM products WHERE is_promo = 1");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: "Eroare server." });
  }
});

// ADD PRODUCT (admin)
router.post("/", adminMiddleware, async (req, res) => {
  const { name_ro, name_en, category, type, price, image, description_ro, description_en, is_promo, old_price } = req.body;
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("name_ro",         sql.NVarChar, name_ro)
      .input("name_en",         sql.NVarChar, name_en)
      .input("category",        sql.NVarChar, category)
      .input("type",            sql.NVarChar, type)
      .input("price",           sql.Decimal,  price)
      .input("image",           sql.NVarChar, image)
      .input("description_ro",  sql.NVarChar, description_ro)
      .input("description_en",  sql.NVarChar, description_en)
      .input("is_promo",        sql.Bit,      is_promo || 0)
      .input("old_price",       sql.Decimal,  old_price || null)
      .query(`
        INSERT INTO products (name_ro, name_en, category, type, price, image, description_ro, description_en, is_promo, old_price)
        OUTPUT INSERTED.*
        VALUES (@name_ro, @name_en, @category, @type, @price, @image, @description_ro, @description_en, @is_promo, @old_price)
      `);
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: "Eroare server." });
  }
});

// EDIT PRODUCT (admin)
router.put("/:id", adminMiddleware, async (req, res) => {
  const { name_ro, name_en, category, type, price, image, description_ro, description_en, is_promo, old_price } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input("id",              sql.Int,      req.params.id)
      .input("name_ro",         sql.NVarChar, name_ro)
      .input("name_en",         sql.NVarChar, name_en)
      .input("category",        sql.NVarChar, category)
      .input("type",            sql.NVarChar, type)
      .input("price",           sql.Decimal,  price)
      .input("image",           sql.NVarChar, image)
      .input("description_ro",  sql.NVarChar, description_ro)
      .input("description_en",  sql.NVarChar, description_en)
      .input("is_promo",        sql.Bit,      is_promo || 0)
      .input("old_price",       sql.Decimal,  old_price || null)
      .query(`
        UPDATE products SET
          name_ro = @name_ro, name_en = @name_en,
          category = @category, type = @type,
          price = @price, image = @image,
          description_ro = @description_ro, description_en = @description_en,
          is_promo = @is_promo, old_price = @old_price
        WHERE id = @id
      `);
    res.json({ message: "Produs actualizat." });
  } catch (err) {
    res.status(500).json({ error: "Eroare server." });
  }
});

// DELETE PRODUCT (admin)
router.delete("/:id", adminMiddleware, async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input("id", sql.Int, req.params.id)
      .query("DELETE FROM products WHERE id = @id");
    res.json({ message: "Produs șters." });
  } catch (err) {
    res.status(500).json({ error: "Eroare server." });
  }
});

module.exports = router;