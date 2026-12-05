import bcrypt from "bcrypt";
import pool from "../../db/pool.js";
import { updateCompletionPercentage } from "../../utils/completionPercentage.js";

const saltRound = 10;

export async function signup(req, res) {
  const {
    nom,
    email,
    telephone,
    ville,
    password,
    confirmPassword,
    role,
    adresse,
    specialite,
    bio,
  } = req.body;

  if (password !== confirmPassword) {
    return res
      .status(400)
      .json({ error: "Les mots de passe ne correspondent pas" });
  }

  if (!password || password.length < 8) {
    return res
      .status(400)
      .json({ error: "Le mot de passe doit contenir au moins 8 caractères" });
  }

  if (!["pratiquant", "coach", "salle"].includes(role)) {
    return res.status(400).json({ error: "Rôle invalide" });
  }

  try {
    const checkEmail = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email],
    );

    if (checkEmail.rows.length > 0) {
      return res
        .status(409)
        .json({ error: "Email existe déja. Essaye de se connecter." });
    }

    const hash = await bcrypt.hash(password, saltRound);

    const result = await pool.query(
      "INSERT INTO users (full_name, email, password_hash, telephone, city, role, bio) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id_user",
      [nom, email, hash, telephone, ville, role, bio || null],
    );

    const newUserId = result.rows[0].id_user;

    if (role === "salle") {
      await pool.query("INSERT INTO gyms (id_user, adresse) VALUES ($1, $2)", [
        newUserId,
        adresse,
      ]);
    } else if (role === "coach") {
      await pool.query(
        "INSERT INTO coach_profiles (id_user, specialite) VALUES ($1, $2)",
        [newUserId, specialite],
      );
    }

    const percentage = await updateCompletionPercentage(newUserId);

    return res
      .status(201)
      .json({ message: "Le compte a été créé avec succès" });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ error: "Erreur serveur lors de l'inscription" });
  }
}

export async function login(req, res) {
  const { email, password } = req.body;

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Email ou mot de passe incorrect" });
    }

    const user = result.rows[0];

    if (!user.password_hash) {
      // Account created via Google OAuth — there's no local password to
      // compare against; bcrypt.compare would throw on a null hash.
      return res.status(401).json({
        error: "Ce compte utilise la connexion Google. Utilisez ce bouton.",
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: "Email ou mot de passe incorrect" });
    }

    // Passport prend en charge la session (appelle serializeUser automatiquement)
    req.login(user, (err) => {
      if (err) {
        console.error(err);
        return res
          .status(500)
          .json({ error: "Erreur serveur lors de la connexion" });
      }

      const { password_hash, ...userWithoutPassword } = user;
      return res.status(200).json({
        message: "Connexion réussie",
        user: userWithoutPassword,
      });
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ error: "Erreur serveur lors de la connexion" });
  }
}
