import { Router } from "express";
import { ensurePassportAuth } from "../middleware/ensureAuth.js";
import { ensureRole } from "../middleware/ensureRole.js";
import pool from "../db/pool.js";

const router = Router();

// Calcule la plage de dates selon le filtre demandé par le frontend
function getDateRange(day) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (day === "tomorrow") {
    const start = new Date(todayStart);
    start.setDate(start.getDate() + 1);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { start, end };
  }

  if (day === "week") {
    const end = new Date(todayStart);
    end.setDate(end.getDate() + 7);
    return { start: todayStart, end };
  }

  if (day === "all") {
    return { start: todayStart, end: null };
  }

  // "today" par défaut
  const end = new Date(todayStart);
  end.setDate(end.getDate() + 1);
  return { start: todayStart, end };
}

// Liste les séances collectives d'une salle, filtrées par jour
router.get(
  "/gyms/:gymId/classes",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const { gymId } = req.params;
    const { day = "today" } = req.query;
    const { start, end } = getDateRange(day);

    try {
      const gymResult = await pool.query(
        `SELECT g.id_gym AS id, u.full_name AS name, g.adresse AS address,
                (SELECT photo_url FROM gym_photos WHERE id_gym = g.id_gym ORDER BY display_order ASC LIMIT 1) AS thumbnail_url
         FROM gyms g
         JOIN users u ON g.id_user = u.id_user
         WHERE g.id_gym = $1`,
        [gymId],
      );

      if (gymResult.rows.length === 0) {
        return res.status(404).json({ message: "Salle introuvable" });
      }

      const gym = gymResult.rows[0];
      gym.thumbnailUrl = gym.thumbnail_url
        ? `http://localhost:5001${gym.thumbnail_url}`
        : null;
      delete gym.thumbnail_url;

      const params = [gymId, start];
      let dateFilter = "gc.start_time >= $2";
      if (end) {
        params.push(end);
        dateFilter += " AND gc.start_time < $3";
      }

      const classesResult = await pool.query(
        `SELECT
           gc.id_class AS id,
           gc.name,
           u.full_name AS coach_name,
           u.avatar_url AS coach_avatar_url,
           gc.start_time,
           gc.end_time,
           gc.capacity_total,
           (SELECT COUNT(*) FROM class_reservations cr
              WHERE cr.id_class = gc.id_class AND cr.status = 'confirmed') AS capacity_booked,
           EXISTS (
             SELECT 1 FROM class_reservations cr
             WHERE cr.id_class = gc.id_class AND cr.id_user = $${params.length + 1} AND cr.status = 'confirmed'
           ) AS is_booked_by_current_user
         FROM gym_classes gc
         LEFT JOIN users u ON gc.id_coach = u.id_user
         WHERE gc.id_gym = $1 AND ${dateFilter}
         ORDER BY gc.start_time ASC`,
        [...params, req.user.id_user],
      );

      const classes = classesResult.rows.map((c) => ({
        id: c.id,
        name: c.name,
        coachName: c.coach_name,
        coachAvatarUrl: c.coach_avatar_url,
        day: c.start_time.toISOString().split("T")[0],
        startTime: c.start_time.toISOString().slice(11, 16),
        endTime: c.end_time.toISOString().slice(11, 16),
        durationMinutes: Math.round((c.end_time - c.start_time) / 60000),
        capacityTotal: c.capacity_total,
        capacityBooked: Number(c.capacity_booked),
        isBookedByCurrentUser: c.is_booked_by_current_user,
      }));

      res.json({ gym, classes });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Réserve une place sur une séance collective
router.post(
  "/classes/:classId/book",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const { classId } = req.params;
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Verrouille la ligne pour éviter que deux utilisateurs réservent la
      // dernière place au même moment (lecture + décision doivent être atomiques)
      const classResult = await client.query(
        "SELECT capacity_total FROM gym_classes WHERE id_class = $1 FOR UPDATE",
        [classId],
      );

      if (classResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ message: "Séance introuvable" });
      }

      const { capacity_total } = classResult.rows[0];

      const countResult = await client.query(
        "SELECT COUNT(*) FROM class_reservations WHERE id_class = $1 AND status = 'confirmed'",
        [classId],
      );

      if (Number(countResult.rows[0].count) >= capacity_total) {
        await client.query("ROLLBACK");
        return res.status(409).json({ message: "Cette séance est complète" });
      }

      const insertResult = await client.query(
        "INSERT INTO class_reservations (id_class, id_user) VALUES ($1, $2) RETURNING id_reservation",
        [classId, req.user.id_user],
      );

      await client.query("COMMIT");
      res.status(201).json({
        success: true,
        reservationId: insertResult.rows[0].id_reservation,
      });
    } catch (err) {
      await client.query("ROLLBACK");

      // Code 23505 = violation de contrainte unique : l'utilisateur avait déjà réservé cette séance
      if (err.code === "23505") {
        return res
          .status(409)
          .json({ message: "Vous avez déjà réservé cette séance" });
      }

      console.error(err);
      res.status(500).json({ message: "Server error" });
    } finally {
      client.release();
    }
  },
);

// Liste les séances collectives réservées (confirmées) par l'utilisateur connecté
router.get(
  "/my-class-reservations",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT
           cr.id_reservation,
           gc.id_class,
           gc.name AS class_name,
           gc.start_time,
           gc.end_time,
           g.id_gym,
           gu.full_name AS gym_name,
           coach.full_name AS coach_name,
           coach.avatar_url AS coach_avatar_url
         FROM class_reservations cr
         JOIN gym_classes gc ON cr.id_class = gc.id_class
         JOIN gyms g ON gc.id_gym = g.id_gym
         JOIN users gu ON g.id_user = gu.id_user
         LEFT JOIN users coach ON gc.id_coach = coach.id_user
         WHERE cr.id_user = $1 AND cr.status = 'confirmed'
         ORDER BY gc.start_time ASC`,
        [req.user.id_user],
      );

      const now = new Date();

      const reservations = result.rows.map((r) => ({
        idReservation: r.id_reservation,
        idClass: r.id_class,
        idGym: r.id_gym,
        className: r.class_name,
        gymName: r.gym_name,
        coachName: r.coach_name,
        coachAvatarUrl: r.coach_avatar_url,
        startTime: r.start_time,
        endTime: r.end_time,
        isPast: new Date(r.start_time) < now,
      }));

      res.json(reservations);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Annule une réservation de séance collective
router.put(
  "/class-reservations/:id/cancel",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const reservationId = Number(req.params.id);

    if (!Number.isInteger(reservationId) || reservationId <= 0) {
      return res.status(400).json({ message: "Identifiant invalide" });
    }

    try {
      // Scopé à l'utilisateur connecté : empêche d'annuler la réservation
      // de quelqu'un d'autre (IDOR), même style que bookings/:id/cancel
      const reservation = await pool.query(
        "SELECT * FROM class_reservations WHERE id_reservation = $1 AND id_user = $2",
        [reservationId, req.user.id_user],
      );

      if (reservation.rows.length === 0) {
        return res.status(404).json({ message: "Réservation introuvable" });
      }

      if (reservation.rows[0].status === "cancelled") {
        return res
          .status(409)
          .json({ message: "Cette réservation est déjà annulée" });
      }

      // Le status vient toujours du backend, jamais du body de la requête
      await pool.query(
        "UPDATE class_reservations SET status = 'cancelled' WHERE id_reservation = $1 AND id_user = $2",
        [reservationId, req.user.id_user],
      );

      res.json({ message: "Réservation annulée" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

export default router;