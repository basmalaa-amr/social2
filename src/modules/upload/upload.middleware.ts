import multer from "multer";
import { AppError } from "../../utils/errors";

export const uploadProfilePicture = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      callback(new AppError(400, "Only JPG, PNG and WEBP images are allowed"));
      return;
    }
    callback(null, true);
  }
}).single("profilePicture");
