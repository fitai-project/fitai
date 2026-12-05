export function ensureRole(...allowedRoles) {
  return (req, res, next) => {
    // Defensive: if this ever runs without ensurePassportAuth ahead of it,
    // req.user is undefined and `.role` would throw instead of rejecting
    // cleanly with 401.
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Accés refusé" });
    }

    next();
  };
}
