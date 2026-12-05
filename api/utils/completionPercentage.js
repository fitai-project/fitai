// utils/completionPercentage.js
import pool from "../db/pool.js";

// Fields that block a listing from being useful if missing (no price, no
// way to book, no address...) vs fields that are just nice-to-have. A
// profile becomes searchable once every required field is filled and at
// most one optional field is still missing — see updateCompletionPercentage.
const REQUIRED_COUNT = { coach: 5, salle: 4 };
const MAX_MISSING_OPTIONAL = 1;

export async function updateCompletionPercentage(id_user) {
  const userResult = await pool.query(
    "SELECT bio, telephone, city, avatar_url, role FROM users WHERE id_user = $1",
    [id_user],
  );
  const user = userResult.rows[0];

  let fields;

  if (user.role === "coach") {
    const coachResult = await pool.query(
      "SELECT specialite, price_per_session FROM coach_profiles WHERE id_user = $1",
      [id_user],
    );
    const coach = coachResult.rows[0];
    const availResult = await pool.query(
      "SELECT COUNT(*) FROM availabilities WHERE id_user = $1",
      [id_user],
    );
    const certResult = await pool.query(
      "SELECT COUNT(*) FROM certifications WHERE id_user = $1",
      [id_user],
    );

    // Required first, then optional — REQUIRED_COUNT.coach must match how
    // many of the leading entries below are actually required.
    fields = [
      // required
      Boolean(user.telephone),
      Boolean(user.city),
      Array.isArray(coach?.specialite) && coach.specialite.length > 0,
      Boolean(coach?.price_per_session),
      parseInt(availResult.rows[0].count, 10) > 0,
      // optional
      Boolean(user.bio),
      Boolean(user.avatar_url),
      parseInt(certResult.rows[0].count, 10) > 0,
    ];
  } else if (user.role === "salle") {
    const gymResult = await pool.query(
      "SELECT id_gym, adresse, description, video_url, opening_hours, equipment FROM gyms WHERE id_user = $1",
      [id_user],
    );
    const gym = gymResult.rows[0];

    let photosCount = 0;
    let pricingCount = 0;

    if (gym?.id_gym) {
      const photosResult = await pool.query(
        "SELECT COUNT(*) FROM gym_photos WHERE id_gym = $1",
        [gym.id_gym],
      );
      photosCount = parseInt(photosResult.rows[0].count, 10);

      const pricingResult = await pool.query(
        "SELECT COUNT(*) FROM gym_pricing WHERE id_gym = $1",
        [gym.id_gym],
      );
      pricingCount = parseInt(pricingResult.rows[0].count, 10);
    }

    // Required first, then optional — REQUIRED_COUNT.salle must match how
    // many of the leading entries below are actually required.
    fields = [
      // required
      Boolean(gym?.adresse?.trim()),
      pricingCount > 0,
      Boolean(gym?.opening_hours && Object.keys(gym.opening_hours).length > 0),
      photosCount >= 3, // the profile UI itself calls this "minimum requise"
      // optional
      Boolean(gym?.description?.trim()),
      Boolean(gym?.video_url?.trim()),
      Array.isArray(gym?.equipment) && gym.equipment.length > 0,
    ];
  } else {
    // pratiquant has no bio field anywhere in the app (see
    // profileFieldsConfig.js — roleFieldsConfig.pratiquant is empty), so
    // completion is based only on the fields this role can actually fill in.
    fields = [Boolean(user.telephone), Boolean(user.city)];
  }

  const percentage = Math.round(
    (fields.filter(Boolean).length / fields.length) * 100,
  );

  const isSearchable = computeIsSearchable(user.role, fields);

  await pool.query(
    "UPDATE users SET completion_percentage = $1, is_searchable = $2 WHERE id_user = $3",
    [percentage, isSearchable, id_user],
  );

  return percentage;
}

function computeIsSearchable(role, fields) {
  const requiredCount = REQUIRED_COUNT[role];
  if (requiredCount === undefined) return false; // pratiquant: not listed

  const required = fields.slice(0, requiredCount);
  const optional = fields.slice(requiredCount);

  const allRequiredMet = required.every(Boolean);
  const missingOptionalCount = optional.filter((met) => !met).length;

  return allRequiredMet && missingOptionalCount <= MAX_MISSING_OPTIONAL;
}
