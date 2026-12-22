import "dotenv/config";
import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const extractEmailAddress = (raw?: string): string => {
  const value = (raw || "").trim();
  const match = value.match(/<([^>]+)>/);
  return match ? match[1].trim() : value;
};

export const getSmtpFromEmail = (): string =>
  extractEmailAddress(process.env.SMTP_FROM) ||
  extractEmailAddress(process.env.SMTP_USER) ||
  "noreply@example.com";

export const getSmtpFrom = (displayName = "GM Lead CRM"): string =>
  `"${displayName}" <${getSmtpFromEmail()}>`;
