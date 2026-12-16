import { contactSchema } from "@/features/contact/schema";
import { publicRoute } from "@/lib/api/handler";
import { parseBody } from "@/lib/api/parse";
import { HttpError, ok } from "@/lib/api/response";
import { getClientIp, isRateLimited } from "@/lib/rate-limit";
import { escapeHtml } from "@/lib/utils";
import nodemailer from "nodemailer";

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;

// POST - the contact form: emails the message to the site owner.
export const POST = publicRoute(
  "Failed to send message. Please try again later.",
  async (req) => {
    if (isRateLimited(`send:${getClientIp(req)}`, RATE_LIMIT, RATE_WINDOW_MS)) {
      throw new HttpError(429, "Too many messages. Please try again later.");
    }

    const { name, email, subject, message } = await parseBody(
      req,
      contactSchema,
    );

    const gmailEmail = process.env.GMAIL_EMAIL;
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
    if (!gmailEmail || !gmailAppPassword) {
      console.error(
        "Contact form: GMAIL_EMAIL or GMAIL_APP_PASSWORD is not set",
      );
      throw new HttpError(500, "Contact form is not configured");
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailEmail, pass: gmailAppPassword },
    });

    await transporter.sendMail({
      from: { name, address: gmailEmail },
      replyTo: email,
      to: gmailEmail,
      subject,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
      `,
    });

    return ok();
  },
);
