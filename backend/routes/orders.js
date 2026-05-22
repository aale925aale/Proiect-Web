const express = require("express");
const router  = express.Router();
const { getPool, sql } = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

function simulateEmail(to, subject, body) {
  console.log("─────────────────────────────────────────");
  console.log("📧 EMAIL SIMULAT");
  console.log(`   Catre:   ${to}`);
  console.log(`   Subiect: ${subject}`);
  console.log(`   Mesaj:   ${body}`);
  console.log("─────────────────────────────────────────");
}

const STATUS_MESSAGES = {
  preparing: {
    subject: "Comanda ta HappyPaws este in pregatire 📦",
    body: (name, id) => `Buna ${name}! Comanda ta #${id} este acum in pregatire.`,
  },
  shipped: {
    subject: "Comanda ta HappyPaws a fost expediata 🚚",
    body: (name, id) => `Buna ${name}! Comanda ta #${id} a fost expediata!`,
  },
  cancelled: {
    subject: "Comanda ta HappyPaws a fost anulata ❌",
    body: (name, id) => `Buna ${name}! Comanda ta #${id} a fost anulata.`,
  },
};

// PLASEAZA COMANDA
router.post("/", authMiddleware, async (req, res) => {
  const { total, address, items } = req.body;
  const userId = req.user.id;

  if (!items || items.length === 0)
    return res.status(400).json({ error: "Cosul e gol." });

  try {
    const pool = await getPool();

    const orderResult = await pool.request()
      .input("user_id", sql.Int,      userId)
      .input("total",   sql.Decimal,  total)
      .input("address", sql.NVarChar, address)
      .query(`
        INSERT INTO orders (user_id, total, address)
        OUTPUT INSERTED.id
        VALUES (@user_id, @total, @address)
      `);

    const orderId = orderResult.recordset[0].id;

    for (const item of items) {
      await pool.request()
        .input("order_id",   sql.Int,      orderId)
        .input("product_id", sql.Int,      item.id || null)
        .input("name_ro",    sql.NVarChar, item.nameRO)
        .input("name_en",    sql.NVarChar, item.nameEN)
        .input("price",      sql.Decimal,  item.price)
        .input("qty",        sql.Int,      item.qty)
        .query(`
          INSERT INTO order_items (order_id, product_id, name_ro, name_en, price, qty)
          VALUES (@order_id, @product_id, @name_ro, @name_en, @price, @qty)
        `);
    }

    res.json({ message: "Comanda plasata cu succes!", orderId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

// GET COMENZILE USERULUI LOGAT
router.get("/my", authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    const pool = await getPool();

    const orders = await pool.request()
      .input("user_id", sql.Int, userId)
      .query(`
        SELECT o.id, o.total, o.address, o.status, o.created_at,
               oi.name_ro, oi.name_en, oi.price, oi.qty
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        WHERE o.user_id = @user_id
        ORDER BY o.created_at DESC
      `);

    const grouped = {};
    for (const row of orders.recordset) {
      if (!grouped[row.id]) {
        grouped[row.id] = {
          id:      row.id,
          total:   row.total,
          address: row.address,
          status:  row.status,
          date:    new Date(row.created_at).toLocaleDateString("ro-RO"),
          items:   [],
        };
      }
      if (row.name_ro) {
        grouped[row.id].items.push({
          nameRO: row.name_ro,
          nameEN: row.name_en,
          price:  row.price,
          qty:    row.qty,
        });
      }
    }

    res.json(Object.values(grouped));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

// GET TOATE COMENZILE (admin)
router.get("/all", adminMiddleware, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .query(`
        SELECT o.id, o.total, o.address, o.status, o.created_at,
               u.name as user_name, u.email as user_email,
               oi.name_ro, oi.name_en, oi.price, oi.qty
        FROM orders o
        LEFT JOIN users u ON o.user_id = u.id
        LEFT JOIN order_items oi ON o.id = oi.order_id
        ORDER BY o.created_at DESC
      `);

    const grouped = {};
    for (const row of result.recordset) {
      if (!grouped[row.id]) {
        grouped[row.id] = {
          id:        row.id,
          total:     row.total,
          address:   row.address,
          status:    row.status,
          date:      new Date(row.created_at).toLocaleDateString("ro-RO"),
          userName:  row.user_name,
          userEmail: row.user_email,
          items:     [],
        };
      }
      if (row.name_ro) {
        grouped[row.id].items.push({
          nameRO: row.name_ro,
          nameEN: row.name_en,
          price:  row.price,
          qty:    row.qty,
        });
      }
    }

    res.json(Object.values(grouped));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

// ACTUALIZEAZA STATUS COMANDA (admin)
router.put("/:id/status", adminMiddleware, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ["pending", "preparing", "shipped", "cancelled"];

  if (!validStatuses.includes(status))
    return res.status(400).json({ error: "Status invalid." });

  try {
    const pool = await getPool();

    const orderInfo = await pool.request()
      .input("id", sql.Int, req.params.id)
      .query(`
        SELECT o.id, o.status as old_status, u.email, u.name
        FROM orders o
        LEFT JOIN users u ON o.user_id = u.id
        WHERE o.id = @id
      `);

    if (!orderInfo.recordset[0])
      return res.status(404).json({ error: "Comanda nu exista." });

    const { email, name, old_status } = orderInfo.recordset[0];

    await pool.request()
      .input("id",     sql.Int,      req.params.id)
      .input("status", sql.NVarChar, status)
      .query("UPDATE orders SET status = @status WHERE id = @id");

    if (email && status !== old_status && STATUS_MESSAGES[status]) {
      const { subject, body } = STATUS_MESSAGES[status];
      simulateEmail(email, subject, body(name || "client", req.params.id));
    }

    res.json({ message: "Status actualizat." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare server." });
  }
});

module.exports = router;