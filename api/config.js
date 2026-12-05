// config.js — configuration commune à tout le backend, lue depuis l'environnement.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const API_ROOT = path.dirname(fileURLToPath(import.meta.url));

export const IS_PROD = process.env.NODE_ENV === "production";

// URL du frontend, pour CORS et les redirections OAuth. En production le
// frontend est servi par Express sur le même domaine : chemins relatifs.
export const CLIENT_URL =
  process.env.CLIENT_URL ?? (IS_PROD ? "" : "http://localhost:5173");

// Fichiers envoyés par les utilisateurs. En production, UPLOADS_DIR pointe
// vers un volume persistant (sinon tout est perdu à chaque déploiement).
export const UPLOADS_DIR = path.resolve(
  process.env.UPLOADS_DIR || path.join(API_ROOT, "uploads"),
);

// Avatars par défaut versionnés dans le dépôt, servis en secours quand
// UPLOADS_DIR est un volume qui ne les contient pas.
export const BUNDLED_UPLOADS_DIR = path.join(API_ROOT, "uploads");

export const FRONTEND_DIST = path.join(API_ROOT, "..", "dist");

for (const sub of ["profile-picture", "certifications", "gym-photos"]) {
  fs.mkdirSync(path.join(UPLOADS_DIR, sub), { recursive: true });
}

// Convertit une URL stockée en base ("/uploads/certifications/x.pdf") en
// chemin absolu sur le disque.
export function uploadUrlToPath(url) {
  return path.join(UPLOADS_DIR, url.replace(/^\/uploads\//, ""));
}
