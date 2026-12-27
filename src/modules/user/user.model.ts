import { Schema, model, Document, Types } from "mongoose";

export interface IUser extends Document {
  name: string;
  username: string;
  email: string;
  password?: string;
  provider: "local" | "google";
  googleId?: string;
  bio: string;
  profilePicture?: string;
  isEmailVerified: boolean;
  isPrivate: boolean;
  followers: Types.ObjectId[];
  following: Types.ObjectId[];
  verificationTokenHash?: string;
  verificationTokenExpiresAt?: Date;
  resetOtpHash?: string;
  resetOtpExpiresAt?: Date;
  refreshTokenHash?: string;
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 3, maxlength: 30 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, select: false },
  provider: { type: String, enum: ["local", "google"], default: "local" },
  googleId: { type: String, sparse: true },
  bio: { type: String, default: "", maxlength: 160 },
  profilePicture: String,
  isEmailVerified: { type: Boolean, default: false },
  isPrivate: { type: Boolean, default: false },
  followers: [{ type: Schema.Types.ObjectId, ref: "User" }],
  following: [{ type: Schema.Types.ObjectId, ref: "User" }],
  verificationTokenHash: String,
  verificationTokenExpiresAt: Date,
  resetOtpHash: String,
  resetOtpExpiresAt: Date,
  refreshTokenHash: String
}, { timestamps: true });

export const User = model<IUser>("User", userSchema);
