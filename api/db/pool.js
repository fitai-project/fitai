import env from "dotenv";
import pg from "pg";
const { Pool } = pg;

env.config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

pool.on("error", (err) => {
  console.error("Erreur inattendue sur le pool PostgreSQL:", err);
});

export default pool;
