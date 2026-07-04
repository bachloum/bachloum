import "server-only";
import { Resend } from "resend";

let resend: Resend | null = null;
function client() {
  if (!resend) resend = new Resend(process.env.RESEND_API_KEY);
  return resend;
}

export async function sendThresholdEmail(params: { label: string; count: number }) {
  const to = process.env.ADMIN_EMAIL;
  if (!to || !process.env.RESEND_API_KEY) return;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";

  await client().emails.send({
    from: process.env.RESEND_FROM_EMAIL || "LiveLab <onboarding@resend.dev>",
    to,
    subject: `LiveLab — seuil atteint : ${params.label}`,
    html: `
      <p><strong>${params.label}</strong> a atteint ${params.count} demandes formelles.</p>
      <p>Vous pouvez lancer le pilote depuis le tableau de bord admin${
        siteUrl ? `: <a href="${siteUrl}/admin/dashboard">${siteUrl}/admin/dashboard</a>` : "."
      }</p>
    `,
  });
}

export async function sendProposalEmail(params: { title: string; name: string }) {
  const to = process.env.ADMIN_EMAIL;
  if (!to || !process.env.RESEND_API_KEY) return;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";

  await client().emails.send({
    from: process.env.RESEND_FROM_EMAIL || "LiveLab <onboarding@resend.dev>",
    to,
    subject: `LiveLab — nouvelle proposition : ${params.title}`,
    html: `
      <p><strong>${params.name}</strong> a proposé un nouveau programme : <strong>${params.title}</strong>.</p>
      <p>Vous pouvez l'examiner depuis le tableau de bord admin${
        siteUrl ? `: <a href="${siteUrl}/admin/proposals">${siteUrl}/admin/proposals</a>` : "."
      }</p>
    `,
  });
}
