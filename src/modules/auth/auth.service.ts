import bcrypt from "bcryptjs";
import { User } from "../user/user.model";
import { AppError } from "../../utils/errors";
import { createAccessToken, createRefreshToken, hashToken, randomOtp, randomToken, verifyRefreshToken } from "../../utils/tokens";
import { sendEmail } from "../../utils/email";
import { env } from "../../config/env";

function publicUser(user: any) {
  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    bio: user.bio,
    profilePicture: user.profilePicture,
    isPrivate: user.isPrivate,
    isEmailVerified: user.isEmailVerified
  };
}

async function issueSession(user: any) {
  const accessToken = createAccessToken(user.id);
  const refreshToken = createRefreshToken(user.id);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();
  return { user: publicUser(user), accessToken, refreshToken };
}

export async function register(data: { name: string; username: string; email: string; password: string }) {
  const email = data.email.toLowerCase();
  const exists = await User.findOne({ $or: [{ email }, { username: data.username.toLowerCase() }] });
  if (exists) throw new AppError(409, "Email or username is already used");

  const password = await bcrypt.hash(data.password, 12);
  const token = randomToken();
  const user = await User.create({
    ...data,
    email,
    username: data.username.toLowerCase(),
    password,
    verificationTokenHash: hashToken(token),
    verificationTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
  });
  const link = `${env.clientUrl}/verify-email?token=${token}`;
  await sendEmail(email, "Verify your Social App account", `<p>Welcome ${user.name}!</p><p><a href="${link}">Verify your email</a></p><p>This link expires in 24 hours.</p>`);
  return { message: "Account created. Check your email to verify your account." };
}

export async function verifyEmail(token: string) {
  const user = await User.findOne({
    verificationTokenHash: hashToken(token),
    verificationTokenExpiresAt: { $gt: new Date() }
  });
  if (!user) throw new AppError(400, "Verification link is invalid or expired");
  user.isEmailVerified = true;
  user.verificationTokenHash = undefined;
  user.verificationTokenExpiresAt = undefined;
  await user.save();
  return { message: "Email verified successfully" };
}

export async function resendVerification(emailInput: string) {
  const user = await User.findOne({ email: emailInput.toLowerCase() });
  if (!user || user.isEmailVerified) return { message: "If the account needs verification, an email will be sent." };
  const token = randomToken();
  user.verificationTokenHash = hashToken(token);
  user.verificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();
  const link = `${env.clientUrl}/verify-email?token=${token}`;
  await sendEmail(user.email, "Verify your Social App account", `<p><a href="${link}">Verify your email</a></p>`);
  return { message: "If the account needs verification, an email will be sent." };
}

export async function login(emailInput: string, passwordInput: string) {
  const user = await User.findOne({ email: emailInput.toLowerCase() }).select("+password");
  if (!user || !user.password || !(await bcrypt.compare(passwordInput, user.password))) {
    throw new AppError(401, "Invalid email or password");
  }
  if (!user.isEmailVerified) throw new AppError(403, "Please verify your email first");
  return issueSession(user);
}

export async function refreshSession(token: string) {
  let payload: { sub: string };
  try { payload = verifyRefreshToken(token); }
  catch { throw new AppError(401, "Invalid or expired refresh token"); }
  const user = await User.findById(payload.sub);
  if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(token)) {
    throw new AppError(401, "Refresh token has been revoked");
  }
  return issueSession(user);
}

export async function logout(userId: string) {
  await User.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } });
  return { message: "Logged out successfully" };
}

export async function forgotPassword(emailInput: string) {
  const user = await User.findOne({ email: emailInput.toLowerCase() });
  const generic = { message: "If an account exists, a password reset code will be sent." };
  if (!user) return generic;
  const otp = randomOtp();
  user.resetOtpHash = hashToken(otp);
  user.resetOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await user.save();
  await sendEmail(user.email, "Your password reset code", `<p>Your password reset code is <b>${otp}</b>.</p><p>It expires in 10 minutes.</p>`);
  return generic;
}

export async function resetPassword(emailInput: string, otp: string, newPassword: string) {
  const user = await User.findOne({
    email: emailInput.toLowerCase(),
    resetOtpHash: hashToken(otp),
    resetOtpExpiresAt: { $gt: new Date() }
  });
  if (!user) throw new AppError(400, "Invalid or expired reset code");
  user.password = await bcrypt.hash(newPassword, 12);
  user.resetOtpHash = undefined;
  user.resetOtpExpiresAt = undefined;
  user.refreshTokenHash = undefined;
  await user.save();
  return { message: "Password changed. Please log in again." };
}

export async function googleLogin(userId: string) {
  const user = await User.findById(userId);
  if (!user) throw new AppError(404, "User not found");
  return issueSession(user);
}
