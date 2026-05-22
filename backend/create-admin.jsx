// Rulează acest script O SINGURĂ DATĂ pentru a crea contul de admin
// Comanda: node create-admin.js

require("dotenv").config();
const bcrypt = require("bcryptjs");
const { getPool, sql } = require("./config/db");

async function createAdmin() {
  const adminEmail    = "admin@happypaws.ro"; // schimbă dacă vrei
  const adminPassword = "Admin123!";          // schimbă cu o parolă sigură
  const adminName     = "Administrator";

  try {
    const pool = await getPool();

    // Verifică dacă există deja
    const existing = await pool.request()
      .input("email", sql.NVarChar, adminEmail)
      .query("SELECT id FROM users WHERE email = @email");

    if (existing.recordset.length > 0) {
      console.log("⚠️  Admin există deja cu email-ul:", adminEmail);
      process.exit(0);
    }

    const hash = await bcrypt.hash(adminPassword, 10);

    await pool.request()
      .input("name",     sql.NVarChar, adminName)
      .input("email",    sql.NVarChar, adminEmail)
      .input("password", sql.NVarChar, hash)
      .input("role",     sql.NVarChar, "admin")
      .query(`
        INSERT INTO users (name, email, password, role)
        VALUES (@name, @email, @password, @role)
      `);

    console.log("✅ Admin creat cu succes!");
    console.log("   Email:   ", adminEmail);
    console.log("   Parolă:  ", adminPassword);
    console.log("   Rol:     admin");
  } catch (err) {
    console.error("❌ Eroare:", err.message);
  } finally {
    process.exit(0);
  }
}

createAdmin();