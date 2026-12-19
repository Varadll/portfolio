import { NextResponse, after } from "next/server";
import { Resend } from "resend";
import { getSupabaseAdmin } from "@/lib/supabase";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITS = { name: 120, email: 200, subject: 200, message: 5000 };

function clean(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Honeypot: real visitors never see or fill the "company" field.
    if (typeof body.company === "string" && body.company.trim()) {
      return NextResponse.json({ success: true });
    }

    const name = clean(body.name, LIMITS.name);
    const email = clean(body.email, LIMITS.email);
    const subject = clean(body.subject, LIMITS.subject);
    const message = clean(body.message, LIMITS.message);

    const fieldErrors: Record<string, string> = {};
    if (!name) fieldErrors.name = "Please add your name.";
    if (!EMAIL_RE.test(email)) fieldErrors.email = "Please add a valid email address.";
    if (message.length < 10) fieldErrors.message = "A few more words, please (10 characters or more).";
    if (Object.keys(fieldErrors).length) {
      return NextResponse.json({ error: "Please check the form.", fieldErrors }, { status: 400 });
    }

    const admin = getSupabaseAdmin();
    const { error } = await admin
      .from("contact_messages")
      .insert({ name, email, subject: subject || null, message });

    if (error) {
      console.error("[contact] insert failed", error);
      return NextResponse.json({ error: "Could not save your message." }, { status: 500 });
    }

    // Email notification, sent after the response so the visitor never waits.
    // Needs RESEND_API_KEY and CONTACT_TO_EMAIL; without them messages still
    // land in the admin Messages tab.
    const apiKey = process.env.RESEND_API_KEY;
    const to = process.env.CONTACT_TO_EMAIL;
    if (apiKey && to) {
      after(async () => {
        try {
          await new Resend(apiKey).emails.send({
            from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
            to,
            replyTo: email,
            subject: `Portfolio: ${subject || `message from ${name}`}`,
            text: `${message}\n\n— ${name} <${email}>`,
          });
        } catch (err) {
          console.error("[contact] email failed", err);
        }
      });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
