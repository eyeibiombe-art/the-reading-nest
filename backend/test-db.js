const path = require("node:path");

require("dotenv").config({ path: path.join(__dirname, ".env") });

let pool;

async function testDatabaseConnection() {
  try {
    pool = require("./db");
    await pool.query("SELECT 1");
    console.log("database connected successfully!");
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (pool) {
      try {
        await pool.end();
      } catch (error) {
        console.error("Failed to close the database connection pool:", error.message);
        process.exitCode = 1;
      }
    }
  }
}

testDatabaseConnection();
