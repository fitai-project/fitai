import pool from "../db/pool.js";
import { Router } from "express";
import { ensurePassportAuth } from "../middleware/ensureAuth.js";
import { ensureRole } from "../middleware/ensureRole.js";

const router = Router();

// All of these browsing/search endpoints only ever back the pratiquant-only
// /gyms, /gym/:id, /coaches, /coach/:id pages — gate them the same way
// server-side, since a route guard in the SPA is not a real security
// boundary on its own (the API is directly callable regardless of it).
const ensurePratiquant = [ensurePassportAuth, ensureRole("pratiquant")];

// Get gym
router.get("/search/gyms", ensurePratiquant, async (req, res) => {
  const {
    q,
    city,
    minPrice,
    maxPrice,
    amenities,
    minRating,
    sort,
    page = 1,
    limit = 12,
  } = req.query;
  const offset = (page - 1) * limit;

  try {
    let baseQuery = `
      FROM gyms g
      JOIN users u ON g.id_user = u.id_user
      WHERE u.is_searchable = true
    `;
    const params = [];

    if (q) {
      params.push(`%${q}%`);
      baseQuery += ` AND (u.full_name ILIKE $${params.length} OR u.city ILIKE $${params.length})`;
    }
    if (city) {
      params.push(city);
      baseQuery += ` AND u.city = $${params.length}`;
    }
    if (minPrice) {
      params.push(minPrice);
      baseQuery += ` AND (SELECT MIN(price) FROM gym_pricing WHERE id_gym = g.id_gym) >= $${params.length}`;
    }
    if (maxPrice) {
      params.push(maxPrice);
      baseQuery += ` AND (SELECT MIN(price) FROM gym_pricing WHERE id_gym = g.id_gym) <= $${params.length}`;
    }
    if (amenities) {
      const amenityList = amenities.split(",");
      params.push(amenityList);
      baseQuery += ` AND g.equipment @> $${params.length}::text[]`;
    }
    if (minRating) {
      params.push(minRating);
      baseQuery += ` AND (SELECT COALESCE(ROUND(AVG(rating),1),0) FROM reviews WHERE id_provider = u.id_user) >= $${params.length}`;
    }

    let orderBy = "g.id_gym";
    if (sort === "rating_desc") {
      orderBy = `(SELECT COALESCE(ROUND(AVG(rating),1),0) FROM reviews WHERE id_provider = u.id_user) DESC`;
    } else if (sort === "price_asc") {
      orderBy = `(SELECT COALESCE(MIN(price),0) FROM gym_pricing WHERE id_gym = g.id_gym) ASC`;
    } else if (sort === "price_desc") {
      orderBy = `(SELECT COALESCE(MIN(price),0) FROM gym_pricing WHERE id_gym = g.id_gym) DESC`;
    }

    const dataQuery = `
      SELECT 
        g.id_gym AS id,
        u.full_name AS name,
        g.adresse AS neighborhood,
        u.city,
        g.equipment AS amenities,
        (SELECT photo_url FROM gym_photos WHERE id_gym = g.id_gym ORDER BY display_order ASC LIMIT 1) AS image,
        COALESCE((SELECT MIN(price) FROM gym_pricing WHERE id_gym = g.id_gym), 0) AS "priceFrom",
        COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews WHERE id_provider = u.id_user), 0) AS rating,
        COALESCE((SELECT COUNT(*) FROM reviews WHERE id_provider = u.id_user), 0) AS "reviewCount"
      ${baseQuery}
      ORDER BY ${orderBy}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;
    const countQuery = `SELECT COUNT(*) ${baseQuery}`;

    const [dataResult, countResult] = await Promise.all([
      pool.query(dataQuery, [...params, limit, offset]),
      pool.query(countQuery, params),
    ]);

    const gymsWithFullImageUrl = dataResult.rows.map((gym) => ({
      ...gym,
      image: gym.image ? `http://localhost:5001${gym.image}` : null,
    }));

    res.json({
      gyms: gymsWithFullImageUrl,
      total: parseInt(countResult.rows[0].count, 10),
      totalPages: Math.ceil(countResult.rows[0].count / limit),
      currentPage: parseInt(page, 10),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get gym by id
router.get("/gyms/:id", ensurePratiquant, async (req, res) => {
  const { id } = req.params;

  try {
    const gymQuery = `
      SELECT
        g.id_gym AS id,
        u.full_name AS name,
        u.city,
        g.adresse AS "fullAddress",
        g.description,
        g.video_url AS "videoUrl",
        g.equipment AS "amenityTags",
        g.opening_hours AS "rawOpeningHours",
        COALESCE((SELECT MIN(price) FROM gym_pricing WHERE id_gym = g.id_gym), g.price_per_year, 0) AS "priceFrom",
        COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews WHERE id_provider = u.id_user), 0) AS rating,
        COALESCE((SELECT COUNT(*) FROM reviews WHERE id_provider = u.id_user), 0) AS "reviewCount",
        (
          SELECT COALESCE(json_agg(photo_url ORDER BY display_order ASC), '[]')
          FROM gym_photos WHERE id_gym = g.id_gym
        ) AS photos
      FROM gyms g
      JOIN users u ON g.id_user = u.id_user
      WHERE g.id_gym = $1
    `;

    const gymResult = await pool.query(gymQuery, [id]);

    if (gymResult.rows.length === 0) {
      return res.status(404).json({ message: "Gym not found" });
    }

    const gym = gymResult.rows[0];

    gym.photos = gym.photos.map((p) => `http://localhost:5001${p}`);
    gym.facilities = gym.amenityTags.map((tag) => ({ icon: tag, label: tag }));

    const DAY_NAMES = [
      "Dimanche",
      "Lundi",
      "Mardi",
      "Mercredi",
      "Jeudi",
      "Vendredi",
      "Samedi",
    ];
    const todayIndex = new Date().getDay();

    gym.openingHours = (gym.rawOpeningHours || []).map((slot) => ({
      days: DAY_NAMES[slot.day_of_week],
      hours: `${slot.start_time.slice(0, 5)} - ${slot.end_time.slice(0, 5)}`,
      isToday: slot.day_of_week === todayIndex,
    }));

    delete gym.rawOpeningHours; // on nettoie le champ brut, plus besoin côté frontend

    gym.currency = "MAD";
    gym.billingPeriod = "mois";

    gym.location = {
      shortAddress: gym.fullAddress,
      mapImageUrl: null,
      lat: null,
      lng: null,
    };

    res.json(gym);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get available filters option
router.get("/search/filters", ensurePratiquant, async (req, res) => {
  try {
    const [citiesResult, priceResult, amenitiesResult] = await Promise.all([
      pool.query(
        `SELECT DISTINCT city FROM users WHERE city IS NOT NULL ORDER BY city`,
      ),
      pool.query(
        `SELECT MIN(price) AS min, MAX(price) AS max FROM gym_pricing`,
      ),
      pool.query(
        `SELECT DISTINCT unnest(equipment) AS amenity FROM gyms ORDER BY amenity`,
      ),
    ]);

    res.json({
      cities: citiesResult.rows.map((r) => r.city),
      priceRange: {
        min: Number(priceResult.rows[0].min) || 0,
        max: Number(priceResult.rows[0].max) || 0,
      },
      amenities: amenitiesResult.rows.map((r) => r.amenity),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get coaches
router.get("/search/coaches", ensurePratiquant, async (req, res) => {
  const {
    q,
    city,
    specialty,
    minPrice,
    maxPrice,
    minRating,
    sort,
    page = 1,
  } = req.query;
  const limit = 12;
  const offset = (page - 1) * limit;

  try {
    let query = `
      SELECT 
        u.id_user AS id,
        u.full_name AS name,
        u.city,
        u.avatar_url,
        cp.specialite,
        cp.price_per_session AS "pricePerSession",
        COALESCE(
          (SELECT ROUND(AVG(rating), 1) FROM reviews WHERE id_provider = u.id_user),
          0
        ) AS rating,
        COALESCE(
          (SELECT COUNT(*) FROM reviews WHERE id_provider = u.id_user),
          0
        ) AS "reviewCount"
      FROM users u
      JOIN coach_profiles cp ON u.id_user = cp.id_user
      WHERE u.role = 'coach' AND u.is_searchable = true
    `;
    const params = [];

    if (q) {
      params.push(`%${q}%`);
      query += ` AND (u.full_name ILIKE $${params.length} OR u.city ILIKE $${params.length})`;
    }

    if (city) {
      params.push(city);
      query += ` AND u.city = $${params.length}`;
    }

    if (specialty) {
      const specialties = Array.isArray(specialty) ? specialty : [specialty];

      params.push(specialties);
      query += ` AND cp.specialite && $${params.length}::text[]`;
    }

    if (minPrice) {
      params.push(minPrice);
      query += ` AND cp.price_per_session >= $${params.length}`;
    }

    if (maxPrice) {
      params.push(maxPrice);
      query += ` AND cp.price_per_session <= $${params.length}`;
    }

    if (minRating) {
      params.push(minRating);
      query += ` AND COALESCE((SELECT AVG(rating) FROM reviews WHERE id_provider = u.id_user), 0) >= $${params.length}`;
    }

    // Count total before pagination
    const countQuery = query.replace(
      /SELECT[\s\S]*FROM users/,
      "SELECT COUNT(*) FROM users",
    );
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count, 10);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    if (sort === "price_asc") query += " ORDER BY cp.price_per_session ASC";
    else if (sort === "price_desc")
      query += " ORDER BY cp.price_per_session DESC";
    else if (sort === "rating") query += " ORDER BY rating DESC";
    else query += " ORDER BY u.id_user DESC";

    params.push(limit, offset);
    query += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;

    const result = await pool.query(query, params);

    res.json({ coaches: result.rows, totalPages });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get coaches by id
router.get("/coaches/:id", ensurePratiquant, async (req, res) => {
  try {
    const userResult = await pool.query(
      "SELECT id_user, full_name, city, bio, avatar_url FROM users WHERE id_user = $1 AND role = 'coach'",
      [req.params.id],
    );
    const user = userResult.rows[0];
    if (!user) return res.status(404).json({ message: "Coach introuvable" });

    const coachResult = await pool.query(
      "SELECT specialite, price_per_session FROM coach_profiles WHERE id_user = $1",
      [req.params.id],
    );
    const coachProfile = coachResult.rows[0] || {};

    const certResult = await pool.query(
      "SELECT id_certification, file_name, file_path FROM certifications WHERE id_user = $1",
      [req.params.id],
    );

    const reviewsResult = await pool.query(
      `SELECT r.rating, r.comment, r.created_at, u.full_name AS reviewer_name
       FROM reviews r
       JOIN users u ON r.id_reviewer = u.id_user
       WHERE r.id_provider = $1
       ORDER BY r.created_at DESC`,
      [req.params.id],
    );

    const ratingResult = await pool.query(
      "SELECT ROUND(AVG(rating), 1) AS avg_rating, COUNT(*) AS review_count FROM reviews WHERE id_provider = $1",
      [req.params.id],
    );
    const { avg_rating, review_count } = ratingResult.rows[0];

    res.json({
      ...user,
      ...coachProfile,
      certifications: certResult.rows,
      reviews: reviewsResult.rows,
      rating: avg_rating ? parseFloat(avg_rating) : 0,
      reviewCount: parseInt(review_count),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Filter coach route
router.get("/search/coach-filters", ensurePratiquant, async (req, res) => {
  try {
    const cities = await pool.query(
      "SELECT DISTINCT city FROM users WHERE role = 'coach' AND city IS NOT NULL",
    );
    const priceRange = await pool.query(
      "SELECT MIN(price_per_session) AS min, MAX(price_per_session) AS max FROM coach_profiles WHERE price_per_session IS NOT NULL",
    );

    res.json({
      cities: cities.rows.map((r) => r.city),
      priceRange: {
        min: priceRange.rows[0].min || 0,
        max: priceRange.rows[0].max || 0,
      },
      specialties: [
        "musculation",
        "yoga",
        "boxe",
        "cardio",
        "pilates",
        "autre",
      ],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
