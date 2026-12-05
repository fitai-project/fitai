import env from "dotenv";
import express from "express";
import pg from "pg";
import session from "express-session";
import passport from "passport";
import cors from "cors";
import bodyParser from "body-parser";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import gymRoutes from "./routes/gymRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import favoritesRoutes from "./routes/favoritesRoutes.js";
import coachRoutes from "./routes/coachRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import classesRoutes from "./routes/classesRoutes.js";
import pool from "./db/pool.js";
import { Strategy as GoogleStrategy } from "passport-google-oauth2";
import subscriptionsRoutes from "./routes/subscriptionsRoutes.js";

env.config();

const app = express();

const port = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use("/uploads", express.static("uploads"));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "lax",
      // TODO: set `secure: true` once this runs behind HTTPS in production —
      // it's left off here because it would silently break the cookie on
      // local http:// dev.
    },
  }),
);

app.use(passport.initialize());
app.use(passport.session());

app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", authRoutes);
app.use("/api", userRoutes);
app.use("/api", gymRoutes);
app.use("/api", searchRoutes);
app.use("/api", favoritesRoutes);
app.use("/api", coachRoutes);
app.use("/api", bookingRoutes);
app.use("/api", classesRoutes);
app.use("/api", subscriptionsRoutes);

passport.use(
  "google",
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_SECRET_CLIENT,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, cb) => {
      try {
        const result = await pool.query(
          "SELECT * from users WHERE email = $1",
          [profile.email],
        );

        if (result.rows.length === 0) {
          const newUser = await pool.query(
            "INSERT INTO users (email, password_hash, full_name) VALUES ($1, $2, $3) RETURNING *",
            [profile.email, null, profile.displayName],
          );
          cb(null, newUser.rows[0]);
        } else {
          cb(null, result.rows[0]);
        }
      } catch (err) {
        console.error(err);
        cb(err);
      }
    },
  ),
);

passport.serializeUser((user, cb) => {
  cb(null, user.id_user);
});

passport.deserializeUser(async (id, cb) => {
  try {
    const result = await pool.query("SELECT * FROM users WHERE id_user = $1", [
      id,
    ]);
    cb(null, result.rows[0]);
  } catch (err) {
    cb(err);
  }
});

// Central error handler — must be last. Without this, Express's default
// handler would render an HTML page and, outside NODE_ENV=production,
// include the full stack trace in the response body. It also catches
// multer's fileFilter/size-limit rejections, which otherwise have nowhere
// to go and would 500 with no clear message.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || err.statusCode || 400;
  res
    .status(status)
    .json({ message: err.message || "Une erreur est survenue" });
});

app.listen(port, () => {
  console.log(`The server is running at http://localhost:${port}`);
});
