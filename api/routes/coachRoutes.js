import { Router } from "express";
import pool from "../db/pool.js";
import { ensurePassportAuth } from "../middleware/ensureAuth.js";
import { ensureRole } from "../middleware/ensureRole.js";

const router = Router();

// Only reachable from the pratiquant-only coach detail/booking page — gate
// it server-side too, a frontend route guard alone isn't a security boundary.
const ensurePratiquant = [ensurePassportAuth, ensureRole("pratiquant")];

// Getting availabilities for each coach
router.get(
  "/coaches/:id/availabilities",
  ensurePratiquant,
  async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT day_of_week, start_time, end_time FROM availabilities WHERE id_user = $1 ORDER BY day_of_week, start_time",
        [req.params.id],
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Getting the remaining free date slot
router.get(
  "/coaches/:id/available-slots",
  ensurePratiquant,
  async (req, res) => {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: "Date requise" });
    }

    try {
      const dayOfWeek = new Date(date)
        .toLocaleDateString("en-US", { weekday: "long" })
        .toLowerCase();

      const availResult = await pool.query(
        "SELECT start_time, end_time FROM availabilities WHERE id_user = $1 AND day_of_week = $2",
        [req.params.id, dayOfWeek],
      );

      if (availResult.rows.length === 0) {
        return res.json({ slots: [] });
      }

      const coachResult = await pool.query(
        "SELECT session_duration FROM coach_profiles WHERE id_user = $1",
        [req.params.id],
      );
      const sessionDuration = coachResult.rows[0]?.session_duration || 60;

      // Seules les réservations CONFIRMÉES bloquent un créneau pour tout le monde
      const bookedResult = await pool.query(
        "SELECT start_time FROM bookings WHERE id_coach = $1 AND booking_date = $2 AND status = 'confirmed'",
        [req.params.id, date],
      );
      const bookedTimes = bookedResult.rows.map((r) => r.start_time);

      // Flag slots the current pratiquant already has a pending request on,
      // so the calendar can show it instead of letting them send a second,
      // duplicate request for the same créneau.
      const myPendingResult = await pool.query(
        "SELECT start_time FROM bookings WHERE id_coach = $1 AND booking_date = $2 AND id_user = $3 AND status = 'pending'",
        [req.params.id, date, req.user.id_user],
      );
      const myPendingTimes = myPendingResult.rows.map((r) => r.start_time);

      const slots = [];
      for (const range of availResult.rows) {
        let currentMinutes = timeToMinutes(range.start_time);
        const endMinutes = timeToMinutes(range.end_time);

        while (currentMinutes + sessionDuration <= endMinutes) {
          const startStr = minutesToTime(currentMinutes);
          const endStr = minutesToTime(currentMinutes + sessionDuration);

          if (!bookedTimes.includes(startStr)) {
            slots.push({
              start_time: startStr,
              end_time: endStr,
              alreadyRequested: myPendingTimes.includes(startStr),
            });
          }
          currentMinutes += sessionDuration;
        }
      }

      res.json({ slots });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

function timeToMinutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`;
}

export default router;
