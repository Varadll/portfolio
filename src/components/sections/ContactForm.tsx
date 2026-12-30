"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle, Loader2, Send } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Field = "name" | "email" | "subject" | "message";

const input =
  "w-full rounded-xl border border-border bg-card px-4 py-3 text-base text-primary placeholder:text-muted/60 transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({});

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    setError("");
    setFieldErrors({});

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFieldErrors(json.fieldErrors ?? {});
        setError(json.error ?? "Could not send your message. Please try again.");
        setStatus("idle");
        return;
      }
      form.reset();
      setStatus("sent");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setStatus("idle");
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-border bg-card p-8">
        <CheckCircle className="text-accent" size={28} />
        <p className="mt-4 font-heading text-2xl font-semibold">Message sent.</p>
        <p className="mt-2 text-muted">Thanks for writing. I&apos;ll reply to the email you gave.</p>
        <Button variant="outline" className="mt-6" onClick={() => setStatus("idle")}>
          Write another message
        </Button>
      </div>
    );
  }

  const fieldError = (f: Field) =>
    fieldErrors[f] ? (
      <p id={`${f}-error`} className="mt-1.5 text-sm text-red-600 dark:text-red-400">
        {fieldErrors[f]}
      </p>
    ) : null;

  const describedBy = (f: Field) => (fieldErrors[f] ? `${f}-error` : undefined);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Honeypot for bots: hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium">Name</label>
          <input id="name" name="name" required autoComplete="name" aria-invalid={!!fieldErrors.name} aria-describedby={describedBy("name")} className={cn(input, fieldErrors.name && "border-red-500")} />
          {fieldError("name")}
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" aria-invalid={!!fieldErrors.email} aria-describedby={describedBy("email")} className={cn(input, fieldErrors.email && "border-red-500")} />
          {fieldError("email")}
        </div>
      </div>

      <div>
        <label htmlFor="subject" className="mb-1.5 block text-sm font-medium">
          Subject <span className="font-normal text-muted">(optional)</span>
        </label>
        <input id="subject" name="subject" className={input} placeholder="A role, a project, a question" />
      </div>

      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-medium">Message</label>
        <textarea id="message" name="message" required rows={6} aria-invalid={!!fieldErrors.message} aria-describedby={describedBy("message")} className={cn(input, "resize-y", fieldErrors.message && "border-red-500")} />
        {fieldError("message")}
      </div>

      {error && !Object.keys(fieldErrors).length && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <Button type="submit" size="lg" disabled={status === "sending"} className="w-full sm:w-auto">
        {status === "sending" ? (
          <><Loader2 size={18} className="animate-spin" /> Sending…</>
        ) : (
          <><Send size={18} /> Send message</>
        )}
      </Button>
    </form>
  );
}
