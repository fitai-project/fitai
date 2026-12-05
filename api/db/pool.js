import "dotenv/config";
import pg from "pg";
const { Pool } = pg;

// En production (Railway), la base est fournie via DATABASE_URL. En local,
// on garde les variables DB_* du fichier .env.
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : new Pool({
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
