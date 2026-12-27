import { site } from "@/content";

// Sends the contact form by email through Resend (https://resend.com).
// Without RESEND_API_KEY it answers 501 and the form opens the visitor's email app instead.

const limits = { name: 120, phone: 30, service: 80, budget: 80 } as const;
type Field = keyof typeof limits;

export async function POST(request: Request) {
  let input: Record<string, unknown>;
  try {
    input = await request.json();
    if (!input || typeof input !== "object") throw new Error();
  } catch {
    return Response.json({ error: "The form data could not be read." }, { status: 400 });
  }

  if (input.website) return Response.json({ ok: true }); // spam bot

  const data = {} as Record<Field, string>;
  for (const field of Object.keys(limits) as Field[]) {
    data[field] = String(input[field] ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, limits[field]);
  }
  if (!data.name) return Response.json({ error: "Please add your name." }, { status: 400 });
  if (data.phone.replace(/\D/g, "").length < 7) return Response.json({ error: "That phone number does not look right." }, { status: 400 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ error: "Email is not set up on this site yet." }, { status: 501 });

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM ?? "Website <onboarding@resend.dev>",
      to: process.env.CONTACT_TO ?? site.contact.email,
      subject: `Meeting request: ${data.name}`,
      text: `Name: ${data.name}\nPhone: ${data.phone}\nService: ${data.service || "not chosen"}\nBudget: ${data.budget || "not given"}`,
    }),
  });
  if (!response.ok) {
    console.error("Resend:", response.status, await response.text());
    return Response.json({ error: "The message could not be sent." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
