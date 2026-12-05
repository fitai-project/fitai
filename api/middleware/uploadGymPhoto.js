import multer from "multer";
import path from "path";
import { UPLOADS_DIR } from "../config.js";

// See upload.js: /uploads is served statically, so uploads must be
// restricted to actual images with a sane size cap.
const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const storage = multer.diskStorage({
  destination: path.join(UPLOADS_DIR, "gym-photos"),
  filename: (req, file, cb) => {
    const uniqueName = `gym_${req.user.id_user}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

export const uploadGymPhoto = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: (req, file, cb) => {
    if (!IMAGE_TYPES.has(file.mimetype)) {
      return cb(
        new Error("Seules les images (JPEG, PNG, WEBP, GIF) sont acceptées"),
      );
    }
    cb(null, true);
  },
});
