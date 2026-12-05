import { Router } from "express";
import { uploadUrlToPath } from "../config.js";
import { ensurePassportAuth } from "../middleware/ensureAuth.js";
import pool from "../db/pool.js";
import bcrypt from "bcrypt";

import { upload, uploadCertification } from "../middleware/upload.js";
import { updateCompletionPercentage } from "../utils/completionPercentage.js";
import { ensureRole } from "../middleware/ensureRole.js";

const router = Router();

async function buildProfileData(req) {
  const { id_user, full_name, email, telephone, city, role, bio, avatar_url } =
    req.user;
  let roleData = {};
  let extraFlags = {};

  if (role === "coach") {
    const r = await pool.query(
      "SELECT specialite, price_per_session FROM coach_profiles WHERE id_user = $1",
      [id_user],
    );
    roleData = r.rows[0] || {};

    const availResult = await pool.query(
      "SELECT COUNT(*) FROM availabilities WHERE id_user = $1",
      [id_user],
    );
    extraFlags.has_availabilities = parseInt(availResult.rows[0].count) > 0;
  } else if (role === "salle") {
    const r = await pool.query(
      "SELECT id_gym, adresse, description, price_per_year, video_url, opening_hours, equipment FROM gyms WHERE id_user = $1",
      [id_user],
    );
    roleData = r.rows[0] || {};

    let photosCount = 0;
    if (roleData.id_gym) {
      const photosResult = await pool.query(
        "SELECT COUNT(*) FROM gym_photos WHERE id_gym = $1",
        [roleData.id_gym],
      );
      photosCount = parseInt(photosResult.rows[0].count);
    }

    extraFlags.photos_count = photosCount;
    extraFlags.has_opening_hours =
      roleData.opening_hours && Object.keys(roleData.opening_hours).length > 0;
  }

  const defaultAvatars = {
    coach: "/uploads/profile-picture/default-coach.png",
    pratiquant: "/uploads/profile-picture/default-pratiquant.png",
    salle: "/uploads/profile-picture/default-salle.png",
  };

  return {
    id_user,
    full_name,
    email,
    telephone,
    city,
    role,
    bio,
    avatar_url: avatar_url || defaultAvatars[role],
    ...roleData,
    ...extraFlags,
    completion_percentage: req.user.completion_percentage,
    is_searchable: req.user.is_searchable,
  };
}

router.get("/user/profile", ensurePassportAuth, async (req, res) => {
  try {
    const profileData = await buildProfileData(req);
    res.json(profileData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// A coach's own rating/reviews, for their dashboard — the public
// /api/coaches/:id endpoint is pratiquant-only, so a coach can't use it to
// see their own stats.
router.get(
  "/user/coach/reviews",
  ensurePassportAuth,
  ensureRole("coach"),
  async (req, res) => {
    try {
      const statsResult = await pool.query(
        "SELECT COALESCE(ROUND(AVG(rating), 1), 0) AS rating, COUNT(*) AS review_count FROM reviews WHERE id_provider = $1",
        [req.user.id_user],
      );

      const reviewsResult = await pool.query(
        `SELECT r.rating, r.comment, r.created_at, u.full_name AS reviewer_name
         FROM reviews r
         JOIN users u ON r.id_reviewer = u.id_user
         WHERE r.id_provider = $1
         ORDER BY r.created_at DESC
         LIMIT 3`,
        [req.user.id_user],
      );

      res.json({
        rating: parseFloat(statsResult.rows[0].rating),
        reviewCount: parseInt(statsResult.rows[0].review_count, 10),
        reviews: reviewsResult.rows,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// A gym's own rating/reviews, for its dashboard — same reasoning as above.
router.get(
  "/user/gym/reviews",
  ensurePassportAuth,
  ensureRole("salle"),
  async (req, res) => {
    try {
      const statsResult = await pool.query(
        "SELECT COALESCE(ROUND(AVG(rating), 1), 0) AS rating, COUNT(*) AS review_count FROM reviews WHERE id_provider = $1",
        [req.user.id_user],
      );

      const reviewsResult = await pool.query(
        `SELECT r.rating, r.comment, r.created_at, u.full_name AS reviewer_name
         FROM reviews r
         JOIN users u ON r.id_reviewer = u.id_user
         WHERE r.id_provider = $1
         ORDER BY r.created_at DESC
         LIMIT 3`,
        [req.user.id_user],
      );

      res.json({
        rating: parseFloat(statsResult.rows[0].rating),
        reviewCount: parseInt(statsResult.rows[0].review_count, 10),
        reviews: reviewsResult.rows,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// How many pratiquants favorited this gym — favorites.id_gym keys off the
// gym's own id_gym, not the owning user's id_user, so look that up first.
router.get(
  "/user/gym/favorites-count",
  ensurePassportAuth,
  ensureRole("salle"),
  async (req, res) => {
    try {
      const gymResult = await pool.query(
        "SELECT id_gym FROM gyms WHERE id_user = $1",
        [req.user.id_user],
      );
      const id_gym = gymResult.rows[0]?.id_gym;

      if (!id_gym) {
        return res.json({ count: 0 });
      }

      const countResult = await pool.query(
        "SELECT COUNT(*) FROM favorites WHERE id_gym = $1",
        [id_gym],
      );

      res.json({ count: parseInt(countResult.rows[0].count, 10) });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

router.get("/me", ensurePassportAuth, async (req, res) => {
  try {
    const profileData = await buildProfileData(req);
    res.json({ user: profileData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Role routes
router.post("/user/role", ensurePassportAuth, async (req, res) => {
  const { role } = req.body;
  const validRoles = ["coach", "pratiquant", "salle"];

  if (!validRoles.includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  try {
    const result = await pool.query(
      "UPDATE users SET role = $1 WHERE id_user = $2 RETURNING *",
      [role, req.user.id_user],
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Complete profile route
router.post("/user/complete-profile", ensurePassportAuth, async (req, res) => {
  const { telephone, city, adresse, specialite, bio } = req.body;

  if (!telephone || !city) {
    return res.status(400).json({ message: "Téléphone et ville sont requis" });
  }

  try {
    const result = await pool.query(
      "UPDATE users SET telephone = $1, city = $2, bio = $3 WHERE id_user = $4 RETURNING *",
      [telephone, city, bio || null, req.user.id_user],
    );

    if (req.user.role === "coach") {
      if (!specialite) {
        return res.status(400).json({ message: "Spécialité requise" });
      }
      await pool.query(
        "INSERT INTO coach_profiles (id_user, specialite) VALUES ($1, $2)",
        [req.user.id_user, specialite],
      );
    } else if (req.user.role === "salle") {
      if (!adresse) {
        return res.status(400).json({ message: "Adresse est requise" });
      }
      await pool.query("INSERT INTO gyms (id_user, adresse) VALUES ($1, $2)", [
        req.user.id_user,
        adresse,
      ]);
    }

    const percentage = await updateCompletionPercentage(req.user.id_user);

    res.json({ ...result.rows[0], completion_percentage: percentage });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Router change profile credentials
router.put("/user/profile", ensurePassportAuth, async (req, res) => {
  const { full_name, telephone, city, bio, adresse, specialite } = req.body;

  if (!full_name || !telephone || !city) {
    return res
      .status(400)
      .json({ message: "Nom, téléphone et ville sont requis" });
  }

  try {
    const result = await pool.query(
      "UPDATE users SET full_name = $1, telephone = $2, city = $3, bio = $4 WHERE id_user = $5 RETURNING *",
      [full_name, telephone, city, bio || null, req.user.id_user],
    );

    if (req.user.role === "coach" && specialite) {
      await pool.query(
        "UPDATE coach_profiles SET specialite = $1 WHERE id_user = $2",
        [specialite, req.user.id_user],
      );
    } else if (req.user.role === "salle" && adresse) {
      await pool.query("UPDATE gyms SET adresse = $1 WHERE id_user = $2", [
        adresse,
        req.user.id_user,
      ]);
    }

    const percentage = await updateCompletionPercentage(req.user.id_user);

    res.json({ ...result.rows[0], completion_percentage: percentage });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Router changing current password
router.put("/user/password", ensurePassportAuth, async (req, res) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmNewPassword) {
    return res.status(400).json({ message: "Tous les champs sont requis" });
  }

  if (newPassword !== confirmNewPassword)
    return res
      .status(400)
      .json({ message: "Les mot de passe ne correspondent pas" });

  try {
    const result = await pool.query(
      "SELECT password_hash FROM users WHERE id_user = $1",
      [req.user.id_user],
    );

    const user = result.rows[0];

    if (!user.password_hash) {
      return res.status(400).json({
        message:
          "Vous êtes connecté via Google, aucun mot de passe local à gérer",
      });
    }

    const match = await bcrypt.compare(currentPassword, user.password_hash);
    if (!match) {
      return res.status(400).json({ message: "Mot de passe actuel incorrect" });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE users SET password_hash = $1 WHERE id_user = $2", [
      newHash,
      req.user.id_user,
    ]);

    res.json({ message: "Mot de passe mis à jour avec succès" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Upload profile picture
router.post(
  "/user/avatar",
  ensurePassportAuth,
  upload.single("avatar"),
  async (req, res) => {
    try {
      const avatarUrl = `/uploads/profile-picture/${req.file.filename}`;

      await pool.query("UPDATE users SET avatar_url = $1 WHERE id_user = $2", [
        avatarUrl,
        req.user.id_user,
      ]);

      const percentage = await updateCompletionPercentage(req.user.id_user);

      res.json({ avatar_url: avatarUrl, completion_percentage: percentage });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Upload coach certification
router.post(
  "/user/certifications",
  ensurePassportAuth,
  ensureRole("coach"),
  uploadCertification.single("certification"),
  async (req, res) => {
    try {
      const filePath = `/uploads/certifications/${req.file.filename}`;
      const result = await pool.query(
        "INSERT INTO certifications (id_user, file_name, file_path) VALUES ($1, $2, $3) RETURNING *",
        [req.user.id_user, req.file.originalname, filePath],
      );

      const percentage = await updateCompletionPercentage(req.user.id_user);

      res.json({
        ...result.rows[0],
        completion_percentage: percentage,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Get Certifications
router.get(
  "/user/certifications",
  ensurePassportAuth,
  ensureRole("coach"),
  async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT * FROM certifications WHERE id_user = $1 ORDER BY uploaded_at DESC",
        [req.user.id_user],
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Download a coach's certification file — same auth scope as viewing a
// coach's public profile (/coaches/:id, gated to pratiquant), since this
// is the file behind the certification badges shown there.
router.get(
  "/certifications/:id/download",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const certId = Number(req.params.id);

    if (!Number.isInteger(certId) || certId <= 0) {
      return res.status(400).json({ message: "Identifiant invalide" });
    }

    try {
      const result = await pool.query(
        "SELECT file_name, file_path FROM certifications WHERE id_certification = $1",
        [certId],
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Certification introuvable" });
      }

      const { file_name, file_path } = result.rows[0];
      // file_path is always server-generated by uploadCertification (never
      // taken from user input), so resolving it directly is safe here.
      const absolutePath = uploadUrlToPath(file_path);

      res.download(absolutePath, file_name, (err) => {
        if (err && !res.headersSent) {
          console.error(err);
          res.status(404).json({ message: "Fichier introuvable" });
        }
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Availabilities route
router.post(
  "/user/availabilities",
  ensurePassportAuth,
  ensureRole("coach"),
  async (req, res) => {
    const { availabilities } = req.body;

    if (!Array.isArray(availabilities) || availabilities.length === 0) {
      return res.status(400).json({
        message: "Au moins une plage horaire est requise",
      });
    }

    const invalid = availabilities.some(
      (a) => !a.day_of_week || !a.start_time || !a.end_time,
    );
    if (invalid) {
      return res.status(400).json({
        message:
          "Chaque plage doit avoir un jour, une heure de début et de fin",
      });
    }

    try {
      await pool.query("DELETE FROM availabilities WHERE id_user = $1", [
        req.user.id_user,
      ]);

      const insertPromises = availabilities.map((a) =>
        pool.query(
          "INSERT INTO availabilities (id_user, day_of_week, time_slot, start_time, end_time) VALUES ($1, $2, $3, $4, $5)",
          [req.user.id_user, a.day_of_week, "custom", a.start_time, a.end_time],
        ),
      );
      await Promise.all(insertPromises);

      const percentage = await updateCompletionPercentage(req.user.id_user);

      res.json({
        message: "Disponibilités enregistrées",
        completion_percentage: percentage,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Get availabilities
router.get(
  "/user/availabilities",
  ensurePassportAuth,
  ensureRole("coach"),
  async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT day_of_week, time_slot, start_time, end_time FROM availabilities WHERE id_user = $1",
        [req.user.id_user],
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

router.put(
  "/user/price",
  ensurePassportAuth,
  ensureRole("coach"),
  async (req, res) => {
    const { price_per_session } = req.body;

    if (!price_per_session) {
      return res.status(400).json({ message: "Prix requis" });
    }

    try {
      await pool.query(
        "UPDATE coach_profiles SET price_per_session = $1 WHERE id_user = $2",
        [price_per_session, req.user.id_user],
      );

      const percentage = await updateCompletionPercentage(req.user.id_user);

      res.json({
        message: "Prix mis à jour",
        completion_percentage: percentage,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Delete certif route
router.delete(
  "/user/certifications/:id",
  ensurePassportAuth,
  ensureRole("coach"),
  async (req, res) => {
    try {
      const result = await pool.query(
        "DELETE FROM certifications WHERE id_certification = $1 AND id_user = $2 RETURNING *",
        [req.params.id, req.user.id_user],
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Certification introuvable" });
      }

      const percentage = await updateCompletionPercentage(req.user.id_user);

      res.json({
        message: "Certification supprimée",
        completion_percentage: percentage,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Put specialites
router.put(
  "/user/specialites",
  ensurePassportAuth,
  ensureRole("coach"),
  async (req, res) => {
    const { specialites } = req.body;

    if (!Array.isArray(specialites) || specialites.length === 0) {
      return res
        .status(400)
        .json({ message: "Au moins une spécialité est requise" });
    }

    try {
      await pool.query(
        "UPDATE coach_profiles SET specialite = $1 WHERE id_user = $2",
        [specialites, req.user.id_user],
      );
      const percentage = await updateCompletionPercentage(req.user.id_user);
      res.json({
        message: "Spécialités enregistrées",
        completion_percentage: percentage,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

export default router;
