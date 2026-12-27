import nodemailer from "nodemailer";
import { env } from "../config/env";

const transporter = env.emailUser && env.emailPass
  ? nodemailer.createTransport({
      host: env.emailHost,
      port: env.emailPort,
      secure: env.emailPort === 465,
      auth: { user: env.emailUser, pass: env.emailPass }
    })
  : null;

export async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  if (!transporter) throw new Error("Email is not configured. Set EMAIL_USER and EMAIL_PASS.");
  await transporter.sendMail({ from: env.emailFrom, to, subject, html });
}
