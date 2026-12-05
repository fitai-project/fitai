import { Router } from "express";
import { signup, login } from "../user/controllers/authController.js";
import { ensurePassportAuth } from "../middleware/ensureAuth.js";
import passport from "passport";
import { CLIENT_URL } from "../config.js";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);

router.get(
  "/auth/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  }),
);

router.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${CLIENT_URL}/login`,
  }),
  (req, res) => {
    if (!req.user.role) {
      return res.redirect(`${CLIENT_URL}/role`);
    }
    if (!req.user.telephone || !req.user.city) {
      const params = new URLSearchParams({
        role: req.user.role,
        full_name: req.user.full_name,
        email: req.user.email,
      });
      return res.redirect(`${CLIENT_URL}/complete-profile?${params}`);
    }
    res.redirect(`${CLIENT_URL}/dashboard`);
  },
);

// Logout
router.post("/logout", (req, res, next) => {
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    res.json({ message: "Déconnexion réussie" });
  });
});

export default router;
