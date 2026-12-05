// db/seed.js — remplit la base FitAI avec des données de démonstration.
//
// Usage (depuis /api) :   npm run seed
//
// ⚠️  Vide TOUTES les tables (TRUNCATE ... RESTART IDENTITY) avant d'insérer.
// Le script est donc rejouable, mais il efface les données existantes.
//
// Tous les comptes ont le même mot de passe : Password123!
// Les photos de salles (SVG) et certifications (PDF) sont générées dans
// UPLOADS_DIR, et completion_percentage / is_searchable sont recalculés avec
// la même fonction que l'application, pour que coachs et salles
// apparaissent bien dans /search.

import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcrypt";
import pool from "./pool.js";
import { updateCompletionPercentage } from "../utils/completionPercentage.js";
import { UPLOADS_DIR as UPLOADS } from "../config.js";

const PASSWORD = "Password123!";

// ---------------------------------------------------------------- données

const PRATIQUANTS = [
  { full_name: "Yassine Benali", email: "yassine@fitai.ma", telephone: "0612345601", city: "Casablanca" },
  { full_name: "Salma Idrissi", email: "salma@fitai.ma", telephone: "0612345602", city: "Rabat" },
  { full_name: "Omar Tazi", email: "omar@fitai.ma", telephone: "0612345603", city: "Marrakech" },
  { full_name: "Imane Chraibi", email: "imane@fitai.ma", telephone: "0612345604", city: "Casablanca" },
  { full_name: "Mehdi Alaoui", email: "mehdi@fitai.ma", telephone: "0612345605", city: "Tanger" },
  { full_name: "Nadia El Fassi", email: "nadia@fitai.ma", telephone: "0612345606", city: "Fès" },
  { full_name: "Karim Bennani", email: "karim@fitai.ma", telephone: "0612345607", city: "Agadir" },
  { full_name: "Hiba Ouazzani", email: "hiba@fitai.ma", telephone: "0612345608", city: "Rabat" },
];

// availabilities: [jour, début, fin] — jours en anglais minuscule (format attendu par coachRoutes.js)
const COACHES = [
  {
    full_name: "Rachid Amrani", email: "rachid.coach@fitai.ma", telephone: "0661000001", city: "Casablanca",
    bio: "Coach en musculation depuis 10 ans, spécialisé en prise de masse et préparation physique.",
    specialite: ["musculation", "cardio"], price: 250, duration: 60, cert: true,
    availabilities: [["monday", "08:00", "12:00"], ["wednesday", "14:00", "18:00"], ["friday", "08:00", "12:00"], ["saturday", "09:00", "13:00"]],
  },
  {
    full_name: "Leila Berrada", email: "leila.coach@fitai.ma", telephone: "0661000002", city: "Rabat",
    bio: "Professeure de yoga certifiée (Hatha & Vinyasa). Séances axées sur la mobilité et la respiration.",
    specialite: ["yoga", "pilates"], price: 200, duration: 60, cert: true,
    availabilities: [["tuesday", "07:00", "11:00"], ["thursday", "07:00", "11:00"], ["saturday", "10:00", "14:00"]],
  },
  {
    full_name: "Hamza Kettani", email: "hamza.coach@fitai.ma", telephone: "0661000003", city: "Marrakech",
    bio: "Ancien boxeur amateur, je propose des séances de boxe anglaise et de conditionnement.",
    specialite: ["boxe", "cardio"], price: 300, duration: 60, cert: false,
    availabilities: [["monday", "17:00", "21:00"], ["wednesday", "17:00", "21:00"], ["friday", "17:00", "21:00"]],
  },
  {
    full_name: "Sara Lahlou", email: "sara.coach@fitai.ma", telephone: "0661000004", city: "Casablanca",
    bio: "Coach pilates et renforcement postural. Idéal pour la remise en forme post-grossesse.",
    specialite: ["pilates"], price: 220, duration: 45, cert: true,
    availabilities: [["tuesday", "09:00", "12:00"], ["thursday", "14:00", "17:00"], ["sunday", "09:00", "12:00"]],
  },
  {
    full_name: "Youssef Ziani", email: "youssef.coach@fitai.ma", telephone: "0661000005", city: "Tanger",
    bio: "Préparateur physique, perte de poids et cardio-training en extérieur.",
    specialite: ["cardio", "autre"], price: 180, duration: 60, cert: false,
    availabilities: [["monday", "06:00", "09:00"], ["tuesday", "18:00", "21:00"], ["thursday", "18:00", "21:00"], ["saturday", "08:00", "11:00"]],
  },
  {
    full_name: "Amina Sefrioui", email: "amina.coach@fitai.ma", telephone: "0661000006", city: "Fès",
    bio: "Coach musculation féminine et nutrition sportive.",
    specialite: ["musculation", "autre"], price: 230, duration: 60, cert: true,
    availabilities: [["monday", "10:00", "14:00"], ["wednesday", "10:00", "14:00"], ["friday", "15:00", "19:00"]],
  },
  {
    full_name: "Anas Bouzid", email: "anas.coach@fitai.ma", telephone: "0661000007", city: "Agadir",
    bio: "Boxe thaï et kickboxing, tous niveaux. Séances en salle ou sur la plage.",
    specialite: ["boxe"], price: 280, duration: 90, cert: false,
    availabilities: [["tuesday", "16:00", "20:30"], ["thursday", "16:00", "20:30"], ["sunday", "10:00", "13:00"]],
  },
  {
    full_name: "Khadija Mansouri", email: "khadija.coach@fitai.ma", telephone: "0661000008", city: "Rabat",
    bio: "Yoga doux et méditation, accompagnement anti-stress.",
    specialite: ["yoga"], price: 170, duration: 60, cert: true,
    availabilities: [["monday", "18:00", "21:00"], ["wednesday", "18:00", "21:00"], ["saturday", "08:00", "11:00"]],
  },
];

// opening: { jourNum (0 = dimanche): [début, fin] }
const WEEKDAYS = { 1: ["06:00", "23:00"], 2: ["06:00", "23:00"], 3: ["06:00", "23:00"], 4: ["06:00", "23:00"], 5: ["06:00", "23:00"] };
const GYMS = [
  {
    full_name: "Atlas Fitness Club", email: "atlas.salle@fitai.ma", telephone: "0522000001", city: "Casablanca",
    adresse: "45 Boulevard d'Anfa, Maârif", color: ["#ff6b35", "#1a1a2e"],
    description: "Salle premium de 2 000 m² avec espace musculation, cardio, piscine chauffée et sauna.",
    video_url: "https://www.youtube.com/watch?v=ml6cT4AZdqI",
    equipment: ["musculation", "cardio", "piscine", "sauna", "cours_collectifs"],
    pricing: { "1_month": 450, "3_months": 1200, "6_months": 2200, "1_year": 4000 },
    opening: { ...WEEKDAYS, 6: ["08:00", "20:00"], 0: ["09:00", "14:00"] },
  },
  {
    full_name: "Rabat Power Gym", email: "power.salle@fitai.ma", telephone: "0537000002", city: "Rabat",
    adresse: "12 Avenue Fal Ould Oumeir, Agdal", color: ["#00b4d8", "#03045e"],
    description: "Salle orientée force et powerlifting, encadrement par des coachs diplômés.",
    video_url: null,
    equipment: ["musculation", "cardio", "boxe"],
    pricing: { "1_month": 300, "3_months": 800, "6_months": 1500, "1_year": 2700 },
    opening: { ...WEEKDAYS, 6: ["08:00", "18:00"] },
  },
  {
    full_name: "Marrakech Wellness Studio", email: "wellness.salle@fitai.ma", telephone: "0524000003", city: "Marrakech",
    adresse: "Route de l'Ourika, Km 4", color: ["#06d6a0", "#073b4c"],
    description: "Studio bien-être : yoga, pilates, sauna et cours collectifs dans un cadre zen.",
    video_url: "https://www.youtube.com/watch?v=v7AYKMP6rOE",
    equipment: ["yoga", "sauna", "cours_collectifs", "cardio"],
    pricing: { "1_month": 500, "3_months": 1350, "6_months": 2500 },
    opening: { 1: ["07:00", "21:00"], 2: ["07:00", "21:00"], 3: ["07:00", "21:00"], 4: ["07:00", "21:00"], 5: ["07:00", "21:00"], 6: ["09:00", "17:00"], 0: ["09:00", "13:00"] },
  },
  {
    full_name: "Tanger Padel & Fit", email: "padel.salle@fitai.ma", telephone: "0539000004", city: "Tanger",
    adresse: "Avenue Mohammed VI, Malabata", color: ["#f72585", "#3a0ca3"],
    description: "4 terrains de padel couverts, salle de musculation et espace cardio vue mer.",
    video_url: null,
    equipment: ["padel", "musculation", "cardio"],
    pricing: { "1_month": 400, "6_months": 2000, "1_year": 3600 },
    opening: { ...WEEKDAYS, 6: ["08:00", "22:00"], 0: ["08:00", "22:00"] },
  },
  {
    full_name: "Fès Boxing Arena", email: "boxing.salle@fitai.ma", telephone: "0535000005", city: "Fès",
    adresse: "Rue Abdelkrim El Khattabi, Ville Nouvelle", color: ["#e63946", "#1d3557"],
    description: "Club de sports de combat : boxe anglaise, kickboxing et préparation physique.",
    video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    equipment: ["boxe", "musculation", "cours_collectifs"],
    pricing: { "1_month": 250, "3_months": 650, "1_year": 2200 },
    opening: { 1: ["10:00", "22:00"], 2: ["10:00", "22:00"], 3: ["10:00", "22:00"], 4: ["10:00", "22:00"], 5: ["10:00", "22:00"], 6: ["10:00", "18:00"] },
  },
  {
    full_name: "Agadir Ocean Gym", email: "ocean.salle@fitai.ma", telephone: "0528000006", city: "Agadir",
    adresse: "Boulevard du 20 Août, Secteur Touristique", color: ["#ffb703", "#023047"],
    description: "Salle face à l'océan avec piscine, yoga en terrasse et cours collectifs.",
    video_url: null,
    equipment: ["piscine", "yoga", "cours_collectifs", "musculation", "cardio"],
    pricing: { "1_month": 350, "3_months": 950, "6_months": 1800, "1_year": 3200 },
    opening: { ...WEEKDAYS, 6: ["07:00", "21:00"], 0: ["07:00", "21:00"] },
  },
];

// ---------------------------------------------------------------- helpers

const DAY_INDEX = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };

function toMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
function toTime(min) {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}:00`;
}
function ymd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
// Prochaine (offsetWeeks >= 0) ou précédente (offsetWeeks < 0) date tombant sur `dayName`
function dateFor(dayName, offsetWeeks) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = (DAY_INDEX[dayName] - today.getDay() + 7) % 7 || 7; // toujours dans le futur
  const d = new Date(today);
  d.setDate(today.getDate() + diff + offsetWeeks * 7);
  return d;
}
function atTime(daysFromNow, hhmm) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  const [h, m] = hhmm.split(":").map(Number);
  d.setHours(h, m, 0, 0);
  return d;
}

function gymPhotoSvg(name, [c1, c2], variant) {
  const labels = ["Espace musculation", "Zone cardio", "Vestiaires & accueil", "Cours collectifs"];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${variant % 2 ? c2 : c1}"/><stop offset="1" stop-color="${variant % 2 ? c1 : c2}"/>
  </linearGradient></defs>
  <rect width="1200" height="800" fill="url(#g)"/>
  <circle cx="${200 + variant * 250}" cy="${250 + variant * 80}" r="220" fill="#ffffff" opacity="0.08"/>
  <text x="600" y="380" font-family="Helvetica, Arial, sans-serif" font-size="64" font-weight="700" fill="#fff" text-anchor="middle">${name.replace(/&/g, "&amp;")}</text>
  <text x="600" y="460" font-family="Helvetica, Arial, sans-serif" font-size="36" fill="#fff" opacity="0.85" text-anchor="middle">${labels[variant % labels.length]}</text>
</svg>`;
}

// PDF minimal mais valide (une page, une ligne de texte)
function certificatePdf(title) {
  const text = title.replace(/[()\\]/g, "");
  const content = `BT /F1 24 Tf 72 720 Td (${text}) Tj ET`;
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return pdf;
}

async function insertUser(client, u, role, hash) {
  const avatar = `/uploads/profile-picture/default-${role}.png`;
  const { rows } = await client.query(
    `INSERT INTO users (full_name, email, password_hash, telephone, city, role, bio, avatar_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id_user`,
    [u.full_name, u.email, hash, u.telephone, u.city, role, u.bio || null, avatar],
  );
  return rows[0].id_user;
}

// ---------------------------------------------------------------- seed

async function seed() {
  const hash = await bcrypt.hash(PASSWORD, 10);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(`
      TRUNCATE users, coach_profiles, availabilities, certifications, bookings,
               gyms, gym_photos, gym_pricing, gym_opening_hours, gym_classes,
               class_reservations, gym_subscriptions, favorites, reviews
      RESTART IDENTITY CASCADE`);

    // --- pratiquants
    const pratiquantIds = [];
    for (const p of PRATIQUANTS) pratiquantIds.push(await insertUser(client, p, "pratiquant", hash));

    // --- coachs
    fs.mkdirSync(path.join(UPLOADS, "certifications"), { recursive: true });
    const coachIds = [];
    for (const c of COACHES) {
      const id = await insertUser(client, c, "coach", hash);
      coachIds.push(id);
      await client.query(
        `INSERT INTO coach_profiles (id_user, specialite, status, price_per_session, session_duration)
         VALUES ($1, $2, 'approved', $3, $4)`,
        [id, c.specialite, c.price, c.duration],
      );
      for (const [day, start, end] of c.availabilities) {
        await client.query(
          `INSERT INTO availabilities (id_user, day_of_week, time_slot, start_time, end_time)
           VALUES ($1, $2, 'custom', $3, $4)`,
          [id, day, start, end],
        );
      }
      if (c.cert) {
        const fileName = `seed_cert_${id}.pdf`;
        fs.writeFileSync(
          path.join(UPLOADS, "certifications", fileName),
          certificatePdf(`Certificat de coach sportif - ${c.full_name}`),
        );
        await client.query(
          "INSERT INTO certifications (id_user, file_name, file_path) VALUES ($1, $2, $3)",
          [id, `Certificat - ${c.full_name}.pdf`, `/uploads/certifications/${fileName}`],
        );
      }
    }

    // --- salles
    fs.mkdirSync(path.join(UPLOADS, "gym-photos"), { recursive: true });
    const gyms = []; // { id_user, id_gym }
    for (const [gi, g] of GYMS.entries()) {
      const idUser = await insertUser(client, g, "salle", hash);
      const openingHours = Object.entries(g.opening).map(([day, [start, end]]) => ({
        day_of_week: Number(day), start_time: start, end_time: end,
      }));
      const { rows } = await client.query(
        `INSERT INTO gyms (id_user, adresse, video_url, opening_hours, description, equipment)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_gym`,
        [idUser, g.adresse, g.video_url, JSON.stringify(openingHours), g.description, g.equipment],
      );
      const idGym = rows[0].id_gym;
      gyms.push({ id_user: idUser, id_gym: idGym, ...g });

      // table historique (non lue par l'app) — remplie pour rester cohérente avec opening_hours
      for (const h of openingHours) {
        await client.query(
          "INSERT INTO gym_opening_hours (id_user, day_of_week, start_time, end_time) VALUES ($1, $2, $3, $4)",
          [idUser, h.day_of_week, h.start_time, h.end_time],
        );
      }

      const nbPhotos = 3 + (gi % 2); // 3 ou 4 photos (minimum requis : 3)
      for (let i = 0; i < nbPhotos; i++) {
        const fileName = `seed_gym_${idGym}_${i + 1}.svg`;
        fs.writeFileSync(path.join(UPLOADS, "gym-photos", fileName), gymPhotoSvg(g.full_name, g.color, i));
        await client.query(
          "INSERT INTO gym_photos (id_gym, photo_url, display_order) VALUES ($1, $2, $3)",
          [idGym, `/uploads/gym-photos/${fileName}`, i],
        );
      }

      for (const [duration, price] of Object.entries(g.pricing)) {
        await client.query(
          "INSERT INTO gym_pricing (id_gym, duration, price) VALUES ($1, $2, $3)",
          [idGym, duration, price],
        );
      }
    }

    // --- cours collectifs (sur les 2 prochaines semaines) + réservations
    const CLASS_NAMES = ["Body Pump", "Yoga Flow", "HIIT Express", "Spinning", "Boxe Cardio", "Pilates Core", "Aquagym", "Cross Training"];
    const classIds = [];
    for (const [gi, g] of gyms.entries()) {
      const localCoach = coachIds.find((_, ci) => COACHES[ci].city === g.city) || null;
      for (let k = 0; k < 4; k++) {
        const start = atTime(1 + k * 3 + (gi % 3), ["09:00", "12:30", "18:00", "19:30"][k]);
        const end = new Date(start.getTime() + (k % 2 ? 45 : 60) * 60000);
        const { rows } = await client.query(
          `INSERT INTO gym_classes (id_gym, id_coach, name, start_time, end_time, capacity_total)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_class`,
          [g.id_gym, k % 2 === 0 ? localCoach : null, CLASS_NAMES[(gi + k) % CLASS_NAMES.length], start, end, [10, 15, 20, 12][k]],
        );
        classIds.push(rows[0].id_class);
      }
    }
    for (const [i, idClass] of classIds.entries()) {
      for (let j = 0; j < 1 + (i % 4); j++) {
        const idUser = pratiquantIds[(i + j * 3) % pratiquantIds.length];
        await client.query(
          `INSERT INTO class_reservations (id_class, id_user, status) VALUES ($1, $2, $3)
           ON CONFLICT (id_class, id_user) DO NOTHING`,
          [idClass, idUser, (i + j) % 7 === 0 ? "cancelled" : "confirmed"],
        );
      }
    }

    // --- abonnements aux salles
    const subs = [
      [0, 0, "1_year", "active"], [1, 1, "3_months", "active"], [2, 2, "1_month", "active"],
      [3, 0, "6_months", "active"], [4, 3, "1_year", "active"], [5, 4, "3_months", "active"],
      [6, 5, "1_month", "active"], [7, 1, "6_months", "cancelled"], [0, 5, "1_month", "cancelled"],
    ];
    for (const [pi, gi, duration, status] of subs) {
      await client.query(
        "INSERT INTO gym_subscriptions (id_user, id_gym, duration, status) VALUES ($1, $2, $3, $4)",
        [pratiquantIds[pi], gyms[gi].id_gym, duration, status],
      );
    }

    // --- réservations coach : passées (confirmées), futures (en attente / confirmées / annulées)
    // Créneaux alignés sur session_duration à partir du début de la plage de disponibilité.
    const bookingPlan = [
      // [pratiquant, coach, indexDispo, indexCréneau, semaine, statut]
      [0, 0, 0, 0, -2, "confirmed"], [3, 0, 1, 1, -1, "confirmed"], [0, 0, 2, 1, 0, "confirmed"],
      [3, 0, 3, 0, 0, "pending"], [1, 1, 0, 0, -1, "confirmed"], [7, 1, 1, 2, 0, "pending"],
      [7, 1, 2, 1, 1, "confirmed"], [2, 2, 0, 1, -1, "confirmed"], [2, 2, 1, 0, 0, "pending"],
      [3, 3, 0, 1, 0, "confirmed"], [0, 3, 1, 0, 1, "cancelled"], [4, 4, 0, 0, -1, "confirmed"],
      [4, 4, 2, 1, 0, "pending"], [5, 5, 0, 2, 0, "confirmed"], [5, 5, 2, 0, 1, "pending"],
      [6, 6, 0, 0, -2, "confirmed"], [6, 6, 1, 1, 0, "pending"], [1, 7, 0, 0, 0, "confirmed"],
      [7, 7, 2, 1, 0, "pending"], [1, 7, 1, 2, -1, "cancelled"],
    ];
    for (const [pi, ci, ai, si, week, status] of bookingPlan) {
      const coach = COACHES[ci];
      const [day, start] = coach.availabilities[ai];
      const startMin = toMinutes(start) + si * coach.duration;
      await client.query(
        `INSERT INTO bookings (id_user, id_coach, booking_date, start_time, end_time, status)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [pratiquantIds[pi], coachIds[ci], ymd(dateFor(day, week)), toTime(startMin), toTime(startMin + coach.duration), status],
      );
    }

    // --- favoris (salles et coachs)
    const favGyms = [[0, 0], [0, 1], [1, 1], [2, 2], [3, 0], [4, 3], [5, 4], [6, 5], [7, 1], [7, 2]];
    for (const [pi, gi] of favGyms) {
      await client.query("INSERT INTO favorites (id_user, id_gym) VALUES ($1, $2)", [pratiquantIds[pi], gyms[gi].id_gym]);
    }
    const favCoaches = [[0, 0], [0, 3], [1, 1], [1, 7], [2, 2], [3, 0], [4, 4], [5, 5], [6, 6], [7, 1]];
    for (const [pi, ci] of favCoaches) {
      await client.query("INSERT INTO favorites (id_user, id_coach) VALUES ($1, $2)", [pratiquantIds[pi], coachIds[ci]]);
    }

    // --- avis (id_provider = id_user du coach ou de la salle)
    const COMMENTS = {
      5: ["Excellent, je recommande vivement !", "Top, très professionnel et motivant.", "Parfait, rien à redire."],
      4: ["Très bien, quelques petits détails à améliorer.", "Bonne expérience globale.", "Sérieux et à l'écoute."],
      3: ["Correct sans plus.", "Bien mais un peu cher pour ce que c'est."],
      2: ["Déçu, l'organisation laisse à désirer."],
    };
    const providers = [...coachIds, ...gyms.map((g) => g.id_user)];
    for (const [i, idProvider] of providers.entries()) {
      const nbReviews = 2 + (i % 4);
      for (let j = 0; j < nbReviews; j++) {
        const rating = [5, 4, 5, 3, 4, 5, 2][(i + j) % 7];
        const list = COMMENTS[rating];
        await client.query(
          `INSERT INTO reviews (id_provider, id_reviewer, rating, comment, created_at)
           VALUES ($1, $2, $3, $4, now() - ($5 || ' days')::interval)`,
          [idProvider, pratiquantIds[(i + j) % pratiquantIds.length], rating, list[(i + j) % list.length], String(3 + i * 2 + j * 5)],
        );
      }
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  // completion_percentage + is_searchable, calculés comme dans l'application
  const { rows: users } = await pool.query("SELECT id_user FROM users ORDER BY id_user");
  for (const u of users) await updateCompletionPercentage(u.id_user);

  const { rows: counts } = await pool.query(`
    SELECT 'users' AS t, COUNT(*) FROM users UNION ALL SELECT 'coach_profiles', COUNT(*) FROM coach_profiles
    UNION ALL SELECT 'availabilities', COUNT(*) FROM availabilities UNION ALL SELECT 'certifications', COUNT(*) FROM certifications
    UNION ALL SELECT 'bookings', COUNT(*) FROM bookings UNION ALL SELECT 'gyms', COUNT(*) FROM gyms
    UNION ALL SELECT 'gym_photos', COUNT(*) FROM gym_photos UNION ALL SELECT 'gym_pricing', COUNT(*) FROM gym_pricing
    UNION ALL SELECT 'gym_opening_hours', COUNT(*) FROM gym_opening_hours UNION ALL SELECT 'gym_classes', COUNT(*) FROM gym_classes
    UNION ALL SELECT 'class_reservations', COUNT(*) FROM class_reservations UNION ALL SELECT 'gym_subscriptions', COUNT(*) FROM gym_subscriptions
    UNION ALL SELECT 'favorites', COUNT(*) FROM favorites UNION ALL SELECT 'reviews', COUNT(*) FROM reviews`);
  console.table(counts);
  console.log(`\nSeed terminé. Mot de passe de tous les comptes : ${PASSWORD}`);
}

seed()
  .catch((err) => {
    console.error("Échec du seed :", err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
