"use client";

import { useState } from "react";
import { site } from "@/content";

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

  return (
    <section id="contact" data-section="contact" data-shot="slate" className="relative flex min-h-dvh items-center py-24 md:py-28">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-bg/90 to-transparent max-lg:hidden" />
      <div className="wrap relative grid items-end gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20">
        <div className="flex flex-col">
          {/* On wide windows these words are on the empty screen in the hall. */}
          <h2 className="slate-title title text-[clamp(2.6rem,5.4vw,5rem)]">{title}</h2>
          <p className="lead mt-5 max-w-[36ch] text-text/85">{intro}</p>
          <ul className="mt-5 space-y-0.5 text-lg">
            <li><a className="inline-block py-1.5 underline decoration-line underline-offset-4 hover:decoration-accent" href={`mailto:${email}`}>{email}</a></li>
            {phone && <li><a className="inline-block py-1.5 underline decoration-line underline-offset-4 hover:decoration-accent" href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a></li>}
            {whatsapp && <li><a className="inline-block py-1.5 underline decoration-line underline-offset-4 hover:decoration-accent" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>}
          </ul>
          <ul className="mt-3 flex flex-wrap gap-x-6">
            {socials.map((social) => (
              <li key={social.href}><a className="inline-block py-2 text-text/80 hover:text-text" href={social.href} target="_blank" rel="noopener noreferrer">{social.label}</a></li>
            ))}
          </ul>
        </div>

        <form onSubmit={submit} className="grid gap-5 rounded-card border border-line bg-bg/85 p-5 sm:grid-cols-2 md:p-8">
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
          <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
            <button type="submit" disabled={status.kind === "sending"} className="button button-solid disabled:opacity-60">
              {status.kind === "sending" ? "Sending" : "Send message"}
            </button>
            <p role="status" className="min-w-0 flex-1 text-sm leading-relaxed">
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
    <label className={`grid content-start gap-2 text-sm font-medium ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      <span className="contents text-base font-normal">{children}</span>
    </label>
  );
}
