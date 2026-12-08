const fs = require("fs");
const path = require("path");
require("dotenv").config();

const { pool } = require("../src/config/db");

const runMigration = async () => {
  const fileName = process.argv[2] || "002_create_doctor_profiles.sql";
  const filePath = path.join(__dirname, "../sql/migrations", fileName);

  try {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Migration file not found: ${fileName}`);
    }

    const sql = fs.readFileSync(filePath, "utf8");

    await pool.query(sql);

    console.log(`Migration completed successfully: ${fileName}`);
  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

runMigration();
