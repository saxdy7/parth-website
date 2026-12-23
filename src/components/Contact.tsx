"use client";

import { useState } from "react";
import { site } from "@/content";
import { Cover } from "./Cover";

type Status = { kind: "idle" | "sending" | "sent" } | { kind: "error"; message: string };

/** Opens the visitor's email app with the brief filled in. Used when the server can't send. */
function mailtoLink(data: Record<string, string>) {
  const body = `${data.message}\n\nType: ${data.type}\nBudget: ${data.budget}\nFootage: ${data.link || "none"}\n\n${data.name}\n${data.email}`;
  return `mailto:${site.contact.email}?subject=${encodeURIComponent(`${data.type}: ${data.name}`)}&body=${encodeURIComponent(body)}`;
}

export function Contact() {
  const { title, intro, email, phone, whatsapp, projectTypes, budgets, socials } = site.contact;
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (response.status === 501) {
        window.location.href = mailtoLink(data);
        setStatus({ kind: "idle" });
        return;
      }
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error);
      form.reset();
      setStatus({ kind: "sent" });
    } catch (error) {
      const reason = error instanceof Error && error.message && !(error instanceof TypeError) ? error.message : "The message could not be sent.";
      setStatus({ kind: "error", message: `${reason} You can also email ${email} directly.` });
    }
  };

  const link = "w-fit py-1 underline decoration-text/35 decoration-[1.5px] underline-offset-[0.2em] transition-colors hover:decoration-accent";
  return (
    <section id="contact" data-section="contact" className="relative bg-bg pb-[calc(7vw+7rem)] pt-28 md:pt-40">
      <div className="px-[clamp(1.25rem,2.4vw,2.5rem)]">
        <Cover as="h2" className="display text-[clamp(3.4rem,13.4vw,17rem)] leading-[0.84]">{title}</Cover>
      </div>
      <div className="wrap mt-16 grid gap-x-10 gap-y-16 md:mt-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="max-w-[26ch] text-xl leading-snug">{intro}</p>
          <ul className="mt-8 grid gap-1 text-lg">
            <li className="grid"><a className={link} href={`mailto:${email}`}>{email}</a></li>
            {phone && <li className="grid"><a className={link} href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a></li>}
            {whatsapp && <li className="grid"><a className={link} href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-x-6 text-muted">
            {socials.map((social) => (
              <li key={social.href}><a className="inline-block py-2 transition-colors hover:text-text" href={social.href} target="_blank" rel="noopener noreferrer">{social.label}</a></li>
            ))}
          </ul>
        </div>

        <form onSubmit={submit} className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          <Field label="Your name"><input className="field" name="name" autoComplete="name" required maxLength={120} /></Field>
          <Field label="Email"><input className="field" name="email" type="email" autoComplete="email" required maxLength={200} /></Field>
          <Field label="Project type">
            <select className="field" name="type">{projectTypes.map((type) => <option key={type}>{type}</option>)}</select>
          </Field>
          <Field label="Budget">
            <select className="field" name="budget" defaultValue={budgets.at(-1)}>{budgets.map((budget) => <option key={budget}>{budget}</option>)}</select>
          </Field>
          <Field label="Link to footage or a reference (optional)" wide>
            <input className="field" name="link" type="url" placeholder="https://" maxLength={500} />
          </Field>
          <Field label="What are you making?" wide>
            <textarea className="field min-h-32 resize-y" name="message" required maxLength={4000} />
          </Field>
          {/* Hidden from people, filled in by spam bots. */}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
          <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
            <button type="submit" disabled={status.kind === "sending"} className="button button-solid min-h-14 px-8 text-lg disabled:opacity-60">
              {status.kind === "sending" ? "Sending" : "Send message"}
            </button>
            <p role="status" className="min-w-0 flex-1 leading-relaxed">
              {status.kind === "sent" && "Thanks, your message is in. I will reply by email."}
              {status.kind === "error" && status.message}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`grid content-start gap-1 text-[0.9375rem] text-muted ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      {children}
    </label>
  );
}
