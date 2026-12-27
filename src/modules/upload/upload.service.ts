import { PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import { s3, isS3Configured } from "../../config/s3";
import { env } from "../../config/env";
import { User } from "../user/user.model";
import { AppError } from "../../utils/errors";

export async function saveProfilePicture(userId: string, file?: Express.Multer.File) {
  if (!file) throw new AppError(400, "Profile picture file is required (field: profilePicture)");
  if (!isS3Configured) throw new AppError(503, "AWS S3 is not configured. Add AWS credentials and bucket settings to .env");

  const extension = file.mimetype === "image/png" ? "png" : file.mimetype === "image/webp" ? "webp" : "jpg";
  const key = `profile-pictures/${userId}/${randomUUID()}.${extension}`;
  await s3.send(new PutObjectCommand({
    Bucket: env.awsBucket!, Key: key, Body: file.buffer,
    ContentType: file.mimetype
  }));
  const url = `https://${env.awsBucket}.s3.${env.awsRegion}.amazonaws.com/${key}`;
  const user = await User.findByIdAndUpdate(userId, { profilePicture: url }, { new: true });
  if (!user) throw new AppError(404, "User not found");
  return { profilePicture: url };
}
