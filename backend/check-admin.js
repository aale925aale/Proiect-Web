// Verifică ce date are adminul în DB
// Comanda: node check-admin.js

require("dotenv").config();
const bcrypt = require("bcryptjs");
const { getPool, sql } = require("./config/db");

async function checkAdmin() {
  try {
    const pool = await getPool();

    const result = await pool.request()
      .query("SELECT id, name, email, role, LEFT(password, 10) as pass_preview FROM users WHERE email = 'admin@happypaws.ro'");

    if (result.recordset.length === 0) {
      console.log("❌ Nu există niciun user cu email-ul admin@happypaws.ro");
    } else {
      const u = result.recordset[0];
      console.log("✅ User găsit:");
      console.log("   ID:      ", u.id);
      console.log("   Nume:    ", u.name);
      console.log("   Email:   ", u.email);
      console.log("   Rol:     ", u.role);
      console.log("   Parola (primele 10 caractere):", u.pass_preview);

      // Testează bcrypt cu parola dorită
      const fullResult = await pool.request()
        .query("SELECT password FROM users WHERE email = 'admin@happypaws.ro'");
      const hash = fullResult.recordset[0].password;

      const testPasswords = ["Admin123!", "admin1234", "admin123", "admin"];
      for (const p of testPasswords) {
        const match = await bcrypt.compare(p, hash);
        console.log(`   bcrypt.compare("${p}"): ${match ? "✅ MATCH" : "❌ nu se potrivește"}`);
      }
    }
  } catch (err) {
    console.error("❌ Eroare:", err.message);
  } finally {
    process.exit(0);
  }
}

checkAdmin();