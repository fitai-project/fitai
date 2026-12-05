import { Router } from "express";
import { ensurePassportAuth } from "../middleware/ensureAuth.js";
import pool from "../db/pool.js";
import { ensureRole } from "../middleware/ensureRole.js";

const router = Router();

router.post(
  "/bookings",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const { id_coach, booking_date, start_time, end_time } = req.body;

    if (!id_coach || !booking_date || !start_time || !end_time) {
      return res.status(400).json({ message: "Tous les champs sont requis" });
    }

    try {
      // Verify confirmed reservation
      const conflict = await pool.query(
        "SELECT * FROM bookings WHERE id_coach = $1 AND booking_date = $2 AND start_time = $3 AND status = 'confirmed'",
        [id_coach, booking_date, start_time],
      );

      if (conflict.rows.length > 0) {
        return res
          .status(409)
          .json({ message: "Ce créneau est déjà confirmé" });
      }

      // Prevent the same pratiquant from sending a duplicate request for a
      // créneau they've already asked for (still pending or now confirmed)
      const duplicate = await pool.query(
        "SELECT 1 FROM bookings WHERE id_user = $1 AND id_coach = $2 AND booking_date = $3 AND start_time = $4 AND status IN ('pending', 'confirmed')",
        [req.user.id_user, id_coach, booking_date, start_time],
      );

      if (duplicate.rows.length > 0) {
        return res.status(409).json({
          message: "Vous avez déjà envoyé une demande pour ce créneau",
        });
      }

      const result = await pool.query(
        "INSERT INTO bookings (id_user, id_coach, booking_date, start_time, end_time) VALUES ($1, $2, $3, $4, $5) RETURNING *",
        [req.user.id_user, id_coach, booking_date, start_time, end_time],
      );

      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

router.put(
  "/bookings/:id/status",
  ensurePassportAuth,
  ensureRole("coach"),
  async (req, res) => {
    const { status } = req.body;

    try {
      const booking = await pool.query(
        "SELECT * FROM bookings WHERE id_booking = $1 AND id_coach = $2",
        [req.params.id, req.user.id_user],
      );

      if (booking.rows.length === 0) {
        return res.status(404).json({ message: "Réservation introuvable" });
      }

      await pool.query(
        "UPDATE bookings SET status = $1 WHERE id_booking = $2",
        [status, req.params.id],
      );

      if (status === "confirmed") {
        const b = booking.rows[0];
        await pool.query(
          "UPDATE bookings SET status = 'cancelled' WHERE id_coach = $1 AND booking_date = $2 AND start_time = $3 AND id_booking != $4 AND status = 'pending'",
          [b.id_coach, b.booking_date, b.start_time, b.id_booking],
        );
      }

      res.json({ message: "Statut mis à jour" });
    } catch (err) {
      // 23505 = unique_violation. The two UPDATEs above aren't wrapped in a
      // transaction, so a second "confirm" request for the same créneau can
      // still reach here concurrently — unique_confirmed_booking (migration
      // 005) is what actually stops it, by rejecting the second UPDATE at
      // the database level instead of silently allowing two confirmed
      // bookings on the same coach/date/heure.
      if (err.code === "23505") {
        return res.status(409).json({
          message: "Ce créneau vient d'être confirmé pour une autre demande",
        });
      }
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Get the logged-in pratiquant's own bookings
router.get(
  "/pratiquant/bookings",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT b.id_booking, b.booking_date, b.start_time, b.end_time, b.status, b.created_at,
              u.id_user AS coach_id, u.full_name AS coach_name, u.avatar_url AS coach_avatar,
              cp.specialite, cp.price_per_session
       FROM bookings b
       JOIN users u ON b.id_coach = u.id_user
       LEFT JOIN coach_profiles cp ON cp.id_user = u.id_user
       WHERE b.id_user = $1
       ORDER BY b.booking_date ASC, b.start_time ASC`,
        [req.user.id_user],
      );

      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Cancel one of the logged-in pratiquant's own bookings
router.put(
  "/bookings/:id/cancel",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res
        .status(400)
        .json({ message: "Identifiant de réservation invalide" });
    }

    try {
      // Scoped to the current user: prevents cancelling someone else's booking (IDOR)
      const booking = await pool.query(
        "SELECT * FROM bookings WHERE id_booking = $1 AND id_user = $2",
        [bookingId, req.user.id_user],
      );

      if (booking.rows.length === 0) {
        return res.status(404).json({ message: "Réservation introuvable" });
      }

      if (booking.rows[0].status === "cancelled") {
        return res
          .status(409)
          .json({ message: "Cette réservation est déjà annulée" });
      }

      // Status is hardcoded server-side, never taken from the request body
      await pool.query(
        "UPDATE bookings SET status = 'cancelled' WHERE id_booking = $1 AND id_user = $2",
        [bookingId, req.user.id_user],
      );

      res.json({ message: "Réservation annulée" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Get coach bookings
router.get(
  "/coach/bookings",
  ensurePassportAuth,
  ensureRole("coach"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT b.id_booking, b.booking_date, b.start_time, b.end_time, b.status,
              u.id_user AS pratiquant_id, u.full_name AS pratiquant_name, u.avatar_url AS pratiquant_avatar
       FROM bookings b
       JOIN users u ON b.id_user = u.id_user
       WHERE b.id_coach = $1
       ORDER BY b.booking_date ASC, b.start_time ASC`,
        [req.user.id_user],
      );

      const bookings = result.rows;

      // Detect the conflict: multiple users chooses the same session
      const withConflicts = bookings.map((booking) => {
        if (booking.status !== "pending") {
          return { ...booking, conflict: null };
        }

        const overlapping = bookings.filter((other) => {
          if (other.id_booking === booking.id_booking) return false;
          if (other.status !== "pending") return false;
          if (
            other.booking_date.toISOString().split("T")[0] !==
            booking.booking_date.toISOString().split("T")[0]
          )
            return false;

          return (
            other.start_time < booking.end_time &&
            other.end_time > booking.start_time
          );
        });

        if (overlapping.length === 0) return { ...booking, conflict: null };

        return {
          ...booking,
          conflict: {
            count: overlapping.length,
            withName: overlapping[0].pratiquant_name,
            time: `${overlapping[0].start_time.slice(0, 5)} - ${overlapping[0].end_time.slice(0, 5)}`,
          },
        };
      });

      res.json(withConflicts);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

export default router;
