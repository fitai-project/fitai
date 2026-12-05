import { Router } from "express";
import { ensurePassportAuth } from "../middleware/ensureAuth.js";
import { ensureRole } from "../middleware/ensureRole.js";
import pool from "../db/pool.js";

const router = Router();

// Ordre d'affichage voulu, la BDD ne garantit pas cet ordre toute seule.
// Ces clés doivent correspondre exactement à celles de PricingSelector.jsx
// (1_month, 3_months, 6_months, 1_year) — c'est ce composant qui écrit les
// valeurs de `duration` dans gym_pricing quand une salle définit ses tarifs,
// donc c'est la seule source de vérité pour ces clés.
const DURATION_ORDER = { "1_month": 1, "3_months": 2, "6_months": 3, "1_year": 4 };

// Liste les formules de prix disponibles pour une salle (3 mois / 6 mois / 1 an)
router.get("/gyms/:gymId/pricing", ensurePassportAuth, async (req, res) => {
  const { gymId } = req.params;

  try {
    const result = await pool.query(
      "SELECT duration, price FROM gym_pricing WHERE id_gym = $1",
      [gymId],
    );

    const pricing = result.rows.sort(
      (a, b) => (DURATION_ORDER[a.duration] || 99) - (DURATION_ORDER[b.duration] || 99),
    );

    res.json({ pricing });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Liste les abonnements actifs de l'utilisateur connecté, avec les infos de
// la salle — utilisé par le dashboard pratiquant pour afficher sa/ses
// salle(s) au même titre que ses séances avec un coach.
router.get(
  "/pratiquant/gym-subscriptions",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT gs.id_subscription, gs.duration, gs.created_at,
                g.id_gym, u.full_name AS gym_name, u.city AS gym_city,
                (SELECT photo_url FROM gym_photos WHERE id_gym = g.id_gym ORDER BY display_order ASC LIMIT 1) AS gym_image
         FROM gym_subscriptions gs
         JOIN gyms g ON gs.id_gym = g.id_gym
         JOIN users u ON g.id_user = u.id_user
         WHERE gs.id_user = $1 AND gs.status = 'active'
         ORDER BY gs.created_at DESC`,
        [req.user.id_user],
      );

      const subscriptions = result.rows.map((row) => ({
        ...row,
        gym_image: row.gym_image ? `http://localhost:5001${row.gym_image}` : null,
      }));

      res.json(subscriptions);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Liste tous les abonnements (actifs et annulés) de la salle de
// l'utilisateur connecté — utilisé par la page "Mes réservations" côté
// salle pour voir et gérer ses membres.
router.get(
  "/gym/subscribers",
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
        return res.json([]);
      }

      const result = await pool.query(
        `SELECT gs.id_subscription, gs.duration, gs.status, gs.created_at,
                u.id_user, u.full_name AS member_name, u.avatar_url AS member_avatar,
                u.email, u.telephone,
                gp.price
         FROM gym_subscriptions gs
         JOIN users u ON gs.id_user = u.id_user
         LEFT JOIN gym_pricing gp ON gp.id_gym = gs.id_gym AND gp.duration = gs.duration
         WHERE gs.id_gym = $1
         ORDER BY gs.created_at DESC`,
        [id_gym],
      );

      const subscribers = result.rows.map((row) => ({
        ...row,
        member_avatar: row.member_avatar
          ? `http://localhost:5001${row.member_avatar}`
          : null,
      }));

      res.json(subscribers);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Annule l'abonnement d'un membre — réservé au propriétaire de la salle
// concernée (vérifié via la jointure sur gyms.id_user, même logique IDOR
// que bookings/:id/cancel et class-reservations/:id/cancel)
router.put(
  "/gym-subscriptions/:id/cancel",
  ensurePassportAuth,
  ensureRole("salle"),
  async (req, res) => {
    const subscriptionId = Number(req.params.id);

    if (!Number.isInteger(subscriptionId) || subscriptionId <= 0) {
      return res.status(400).json({ message: "Identifiant invalide" });
    }

    try {
      const result = await pool.query(
        `UPDATE gym_subscriptions gs
         SET status = 'cancelled'
         FROM gyms g
         WHERE gs.id_subscription = $1
           AND gs.id_gym = g.id_gym
           AND g.id_user = $2
           AND gs.status != 'cancelled'
         RETURNING gs.id_subscription`,
        [subscriptionId, req.user.id_user],
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Abonnement introuvable" });
      }

      res.json({ message: "Abonnement annulé" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Vérifie si l'utilisateur connecté est déjà abonné à cette salle
router.get(
  "/gyms/:gymId/subscription-status",
  ensurePassportAuth,
  async (req, res) => {
    const { gymId } = req.params;

    try {
      const result = await pool.query(
        "SELECT 1 FROM gym_subscriptions WHERE id_user = $1 AND id_gym = $2 AND status = 'active'",
        [req.user.id_user, gymId],
      );

      res.json({ isSubscribed: result.rows.length > 0 });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Crée un abonnement à la salle, pour la durée choisie par l'utilisateur
router.post(
  "/gyms/:gymId/subscribe",
  ensurePassportAuth,
  ensureRole("pratiquant"),
  async (req, res) => {
    const { gymId } = req.params;
    const { duration } = req.body;

    // On revalide la durée côté serveur plutôt que de faire confiance au
    // frontend : un client modifié pourrait envoyer n'importe quelle valeur
    if (!Object.keys(DURATION_ORDER).includes(duration)) {
      return res.status(400).json({ success: false, error: "invalid_duration" });
    }

    try {
      const result = await pool.query(
        `INSERT INTO gym_subscriptions (id_user, id_gym, duration)
         VALUES ($1, $2, $3)
         ON CONFLICT (id_user, id_gym) DO UPDATE SET status = 'active', duration = $3
         RETURNING id_subscription`,
        [req.user.id_user, gymId, duration],
      );

      res.json({
        success: true,
        subscriptionId: result.rows[0].id_subscription,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, error: "server_error" });
    }
  },
);

export default router;