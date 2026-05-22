// Resetează parola adminului existent
// Comanda: node reset-admin-password.js

require("dotenv").config();
const bcrypt = require("bcryptjs");
const { getPool, sql } = require("./config/db");

async function resetAdminPassword() {
  const adminEmail  = "admin@happypaws.ro";
  const newPassword = "Admin123!";

  try {
    const pool = await getPool();

    const existing = await pool.request()
      .input("email", sql.NVarChar, adminEmail)
      .query("SELECT id FROM users WHERE email = @email");

    if (existing.recordset.length === 0) {
      console.log("❌ Nu există niciun user cu email-ul:", adminEmail);
      process.exit(1);
    }

    const hash = await bcrypt.hash(newPassword, 10);

    await pool.request()
      .input("email",    sql.NVarChar, adminEmail)
      .input("password", sql.NVarChar, hash)
      .input("role",     sql.NVarChar, "admin")
      .query(`
        UPDATE users
        SET password = @password, role = @role
        WHERE email = @email
      `);

    console.log("✅ Parola a fost resetată cu succes!");
    console.log("   Email:  ", adminEmail);
    console.log("   Parolă:  Admin123!");
    console.log("   Rol:     admin");
  } catch (err) {
    console.error("❌ Eroare:", err.message);
  } finally {
    process.exit(0);
  }
}

resetAdminPassword();