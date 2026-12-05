// routes/gymRoutes.js
import { Router } from "express";
import { ensurePassportAuth } from "../middleware/ensureAuth.js";
import pool from "../db/pool.js";
import { uploadGymPhoto } from "../middleware/uploadGymPhoto.js";
import { updateCompletionPercentage } from "../utils/completionPercentage.js";
import { ensureRole } from "../middleware/ensureRole.js";

const router = Router();

// GET toutes les photos de la salle de l'utilisateur connecté
router.get(
  "/user/gym/photos",
  ensurePassportAuth,
  ensureRole("salle"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT gp.* FROM gym_photos gp
       JOIN gyms g ON gp.id_gym = g.id_gym
       WHERE g.id_user = $1
       ORDER BY gp.display_order ASC, gp.created_at ASC`,
        [req.user.id_user],
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// POST upload d'une nouvelle photo
router.post(
  "/user/gym/photos",
  ensurePassportAuth,
  ensureRole("salle"),
  uploadGymPhoto.single("photo"),
  async (req, res) => {
    try {
      const gymResult = await pool.query(
        "SELECT id_gym FROM gyms WHERE id_user = $1",
        [req.user.id_user],
      );
      const id_gym = gymResult.rows[0]?.id_gym;

      if (!id_gym) {
        return res
          .status(404)
          .json({ message: "Salle introuvable pour cet utilisateur" });
      }

      const photoUrl = `/uploads/gym-photos/${req.file.filename}`;
      const result = await pool.query(
        "INSERT INTO gym_photos (id_gym, photo_url) VALUES ($1, $2) RETURNING *",
        [id_gym, photoUrl],
      );

      const percentage = await updateCompletionPercentage(req.user.id_user);
      res.json({ ...result.rows[0], completion_percentage: percentage });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// DELETE une photo
router.delete(
  "/user/gym/photos/:id",
  ensurePassportAuth,
  ensureRole("salle"),
  async (req, res) => {
    try {
      await pool.query(
        `DELETE FROM gym_photos gp
       USING gyms g
       WHERE gp.id_gym = g.id_gym
       AND gp.id_photo = $1
       AND g.id_user = $2`,
        [req.params.id, req.user.id_user],
      );

      const percentage = await updateCompletionPercentage(req.user.id_user);
      res.json({
        message: "Photo supprimée",
        completion_percentage: percentage,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// PUT infos générales (description, prix, vidéo, adresse)
router.put(
  "/user/gym/details",
  ensurePassportAuth,
  ensureRole("salle"),
  async (req, res) => {
    const { description, price_per_year, video_url, adresse } = req.body;

    try {
      const updates = [];
      const values = [];
      let idx = 1;

      if (description !== undefined) {
        updates.push(`description = $${idx++}`);
        values.push(description);
      }
      if (price_per_year !== undefined) {
        updates.push(`price_per_year = $${idx++}`);
        values.push(price_per_year);
      }
      if (video_url !== undefined) {
        updates.push(`video_url = $${idx++}`);
        values.push(video_url);
      }
      if (adresse !== undefined) {
        updates.push(`adresse = $${idx++}`);
        values.push(adresse);
      }

      if (updates.length === 0) {
        return res
          .status(400)
          .json({ message: "Aucune donnée à mettre à jour" });
      }

      values.push(req.user.id_user);
      await pool.query(
        `UPDATE gyms SET ${updates.join(", ")} WHERE id_user = $${idx}`,
        values,
      );

      const percentage = await updateCompletionPercentage(req.user.id_user);
      res.json({ message: "Mis à jour", completion_percentage: percentage });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// PUT horaires d'ouverture (stocké en JSONB directement)
router.put(
  "/user/gym/opening-hours",
  ensurePassportAuth,
  ensureRole("salle"),
  async (req, res) => {
    const { opening_hours } = req.body;

    if (!opening_hours || Object.keys(opening_hours).length === 0) {
      return res
        .status(400)
        .json({ message: "Au moins un horaire est requis" });
    }

    try {
      await pool.query(
        "UPDATE gyms SET opening_hours = $1 WHERE id_user = $2",
        [JSON.stringify(opening_hours), req.user.id_user],
      );

      const percentage = await updateCompletionPercentage(req.user.id_user);
      res.json({
        message: "Horaires enregistrés",
        completion_percentage: percentage,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// PUT pricing
router.put(
  "/user/gym/pricing",
  ensurePassportAuth,
  ensureRole("salle"),
  async (req, res) => {
    const { pricing } = req.body; // { "1_month": "300", "1_year": "2500" }

    if (!pricing || Object.keys(pricing).length === 0) {
      return res.status(400).json({ message: "Au moins un tarif est requis" });
    }

    try {
      const gymResult = await pool.query(
        "SELECT id_gym FROM gyms WHERE id_user = $1",
        [req.user.id_user],
      );
      const id_gym = gymResult.rows[0]?.id_gym;

      await pool.query("DELETE FROM gym_pricing WHERE id_gym = $1", [id_gym]);

      const insertPromises = Object.entries(pricing)
        .filter(([, price]) => price)
        .map(([duration, price]) =>
          pool.query(
            "INSERT INTO gym_pricing (id_gym, duration, price) VALUES ($1, $2, $3)",
            [id_gym, duration, price],
          ),
        );
      await Promise.all(insertPromises);

      const percentage = await updateCompletionPercentage(req.user.id_user);
      res.json({
        message: "Tarifs enregistrés",
        completion_percentage: percentage,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// PUT équipements
router.put(
  "/user/gym/equipment",
  ensurePassportAuth,
  ensureRole("salle"),
  async (req, res) => {
    const { equipment } = req.body;

    if (!Array.isArray(equipment)) {
      return res.status(400).json({ message: "Format invalide" });
    }

    try {
      await pool.query("UPDATE gyms SET equipment = $1 WHERE id_user = $2", [
        equipment,
        req.user.id_user,
      ]);

      const percentage = await updateCompletionPercentage(req.user.id_user);
      res.json({
        message: "Équipements enregistrés",
        completion_percentage: percentage,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Pricing route day/month/3months/6month/year
router.get(
  "/user/gym/pricing",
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
        return res.json({});
      }

      const pricingResult = await pool.query(
        "SELECT duration, price FROM gym_pricing WHERE id_gym = $1",
        [id_gym],
      );

      const pricing = {};
      pricingResult.rows.forEach((row) => {
        pricing[row.duration] = row.price;
      });

      res.json(pricing);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

export default router;
