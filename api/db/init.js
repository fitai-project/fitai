// db/init.js — crée le schéma FitAI (backup_file.sql) si la base est vide.
//
// Lancé automatiquement avant le serveur (npm start). Sans effet si la
// table `users` existe déjà, donc sans risque à chaque redéploiement.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pool from "./pool.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCHEMA_FILE = path.join(__dirname, "..", "..", "backup_file.sql");

async function init() {
  const { rows } = await pool.query("SELECT to_regclass('public.users') AS t");
  if (rows[0].t) {
    console.log("Schéma déjà présent, rien à faire.");
    return;
  }

  console.log("Base vide : création du schéma depuis backup_file.sql…");
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(fs.readFileSync(SCHEMA_FILE, "utf8"));
    await client.query("COMMIT");
    console.log("Schéma créé.");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

init()
  .catch((err) => {
    console.error("Échec de l'initialisation du schéma :", err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
