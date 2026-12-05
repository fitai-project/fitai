import pool from "../db/pool.js";
import router from "./userRoutes.js";
import { ensurePassportAuth } from "../middleware/ensureAuth.js";
import { ensureRole } from "../middleware/ensureRole.js";

// Add a gym to favorites
router.post(
  "/favorites/:id_gym",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const { id_gym } = req.params;
    const { id_user } = req.user;

    try {
      const result = await pool.query(
        "INSERT INTO favorites (id_user, id_gym) VALUES ($1, $2) ON CONFLICT (id_user, id_gym) DO NOTHING RETURNING id_favorite",
        [id_user, id_gym],
      );

      res.json({
        favorited: true,
        id_favorite: result.rows[0]?.id_favorite ?? null,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Remove a gym from favorites
router.delete(
  "/favorites/:id_gym",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const { id_gym } = req.params;
    const { id_user } = req.user;

    try {
      await pool.query(
        "DELETE FROM favorites WHERE id_user = $1 AND id_gym = $2",
        [id_user, id_gym],
      );
      res.json({ favorited: false });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Add a coach to favorites
router.post(
  "/favorites/coach/:id_coach",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const id_coach = Number(req.params.id_coach);
    const { id_user } = req.user;

    if (!Number.isInteger(id_coach) || id_coach <= 0) {
      return res.status(400).json({ message: "Identifiant de coach invalide" });
    }

    try {
      // Confirms the target is really a coach, not any arbitrary user id
      const coachCheck = await pool.query(
        "SELECT 1 FROM users WHERE id_user = $1 AND role = 'coach'",
        [id_coach],
      );

      if (coachCheck.rows.length === 0) {
        return res.status(404).json({ message: "Coach introuvable" });
      }

      const result = await pool.query(
        "INSERT INTO favorites (id_user, id_coach) VALUES ($1, $2) ON CONFLICT (id_user, id_coach) DO NOTHING RETURNING id_favorite",
        [id_user, id_coach],
      );

      res.json({
        favorited: true,
        id_favorite: result.rows[0]?.id_favorite ?? null,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Remove a coach from favorites
router.delete(
  "/favorites/coach/:id_coach",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const id_coach = Number(req.params.id_coach);
    const { id_user } = req.user;

    if (!Number.isInteger(id_coach) || id_coach <= 0) {
      return res.status(400).json({ message: "Identifiant de coach invalide" });
    }

    try {
      await pool.query(
        "DELETE FROM favorites WHERE id_user = $1 AND id_coach = $2",
        [id_user, id_coach],
      );
      res.json({ favorited: false });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Get all favorited gym/coach ids for the logged in user (lightweight, for
// heart-state on the search/listing pages)
router.get(
  "/favorites",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const { id_user } = req.user;

    try {
      const [gymResult, coachResult] = await Promise.all([
        pool.query(
          "SELECT id_gym FROM favorites WHERE id_user = $1 AND id_gym IS NOT NULL",
          [id_user],
        ),
        pool.query(
          "SELECT id_coach FROM favorites WHERE id_user = $1 AND id_coach IS NOT NULL",
          [id_user],
        ),
      ]);

      res.json({
        favoriteGymIds: gymResult.rows.map((r) => r.id_gym),
        favoriteCoachIds: coachResult.rows.map((r) => r.id_coach),
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Get the full favorited gyms/coaches (with display data) for the "Mes
// favoris" page — same field shape as /search/gyms and /search/coaches so
// the existing GymCard/CoachCard/GymGrid/CoachGrid can render them as-is.
router.get(
  "/favorites/details",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const { id_user } = req.user;

    try {
      const [gymsResult, coachesResult] = await Promise.all([
        pool.query(
          `SELECT
             g.id_gym AS id,
             u.full_name AS name,
             g.adresse AS neighborhood,
             u.city,
             g.equipment AS amenities,
             (SELECT photo_url FROM gym_photos WHERE id_gym = g.id_gym ORDER BY display_order ASC LIMIT 1) AS image,
             COALESCE((SELECT MIN(price) FROM gym_pricing WHERE id_gym = g.id_gym), 0) AS "priceFrom",
             COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews WHERE id_provider = u.id_user), 0) AS rating,
             COALESCE((SELECT COUNT(*) FROM reviews WHERE id_provider = u.id_user), 0) AS "reviewCount"
           FROM favorites f
           JOIN gyms g ON f.id_gym = g.id_gym
           JOIN users u ON g.id_user = u.id_user
           WHERE f.id_user = $1
           ORDER BY f.created_at DESC`,
          [id_user],
        ),
        pool.query(
          `SELECT
             u.id_user AS id,
             u.full_name AS name,
             u.city,
             u.avatar_url,
             cp.specialite,
             cp.price_per_session AS "pricePerSession",
             COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews WHERE id_provider = u.id_user), 0) AS rating,
             COALESCE((SELECT COUNT(*) FROM reviews WHERE id_provider = u.id_user), 0) AS "reviewCount"
           FROM favorites f
           JOIN users u ON f.id_coach = u.id_user
           LEFT JOIN coach_profiles cp ON cp.id_user = u.id_user
           WHERE f.id_user = $1
           ORDER BY f.created_at DESC`,
          [id_user],
        ),
      ]);

      const gyms = gymsResult.rows.map((gym) => ({
        ...gym,
        image: gym.image ? `http://localhost:5001${gym.image}` : null,
      }));

      res.json({ gyms, coaches: coachesResult.rows });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

export default router;
