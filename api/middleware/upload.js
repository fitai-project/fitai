import multer from "multer";
import path from "path";
import { UPLOADS_DIR } from "../config.js";

// /uploads is served statically to anyone (express.static), so accepting
// arbitrary file types/sizes here would let any logged-in user host
// executables, HTML (stored content-injection), or oversized files on our
// own domain. Restrict to images, and cap the size.
const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

function imageFileFilter(req, file, cb) {
  if (!IMAGE_TYPES.has(file.mimetype)) {
    return cb(new Error("Seules les images (JPEG, PNG, WEBP, GIF) sont acceptées"));
  }
  cb(null, true);
}

const storage = multer.diskStorage({
  destination: path.join(UPLOADS_DIR, "profile-picture"),
  filename: (req, file, cb) => {
    const uniqueName = `user_${req.user.id_user}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const CERTIFICATION_TYPES = new Set([...IMAGE_TYPES, "application/pdf"]);
const MAX_CERTIFICATION_SIZE = 10 * 1024 * 1024; // 10MB

export const uploadCertification = multer({
  storage: multer.diskStorage({
    destination: path.join(UPLOADS_DIR, "certifications"),
    filename: (req, file, cb) => {
      const uniqueName = `cert_${req.user.id_user}_${Date.now()}${path.extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: { fileSize: MAX_CERTIFICATION_SIZE },
  fileFilter: (req, file, cb) => {
    if (!CERTIFICATION_TYPES.has(file.mimetype)) {
      return cb(
        new Error("Seuls les fichiers image ou PDF sont acceptés"),
      );
    }
    cb(null, true);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: imageFileFilter,
});
