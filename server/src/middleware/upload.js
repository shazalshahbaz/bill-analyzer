import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import multer from "multer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Absolute path to server/uploads (never served publicly)
export const UPLOADS_DIR = path.resolve(__dirname, "../../uploads");

// Ensure uploads directory exists at startup
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_MIME_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    // Always generate a random unique filename; never trust originalname for paths
    const extension = ALLOWED_MIME_TYPES[file.mimetype] || "";
    const uniqueName = `${crypto.randomUUID()}${extension}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME_TYPES[file.mimetype]) {
    const error = new Error(
      "Invalid file type. Only JPEG, PNG, WEBP, and PDF files are allowed."
    );
    error.statusCode = 400;
    return cb(error, false);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
});

/**
 * Middleware wrapper for single "bill" file upload with clear error messages.
 */
export const uploadBillFile = (req, res, next) => {
  upload.single("bill")(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        const sizeError = new Error("File is too large. Maximum allowed size is 8 MB.");
        sizeError.statusCode = 400;
        return next(sizeError);
      }
      const multerError = new Error(err.message || "File upload error.");
      multerError.statusCode = 400;
      return next(multerError);
    }

    next(err);
  });
};