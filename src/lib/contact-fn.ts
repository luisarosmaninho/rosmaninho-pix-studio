import { createServerFn } from "@tanstack/react-start";
import nodemailer from "nodemailer";

export type ContactInput = {
  nome: string;
  email: string;
  assunto?: string;
  mensagem: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export const sendContactEmail = createServerFn({ method: "POST" })
  .validator((data: unknown) => data as ContactInput)
  .handler(async ({ data }) => {
    if (
      !data.nome?.trim() || data.nome.length > 100 ||
      !data.email?.includes("@") || data.email.length > 255 ||
      !data.mensagem?.trim() || data.mensagem.length > 1500
    ) {
      throw new Error("Mensagem inválida.");
    }
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT ?? "587");
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const to = process.env.CONTACT_EMAIL ?? "ola@rosmaninhofotografia.pt";

    if (!host || !user || !pass) {
      // SMTP não configurado — regista no servidor mas não envia email
      console.warn(`[contacto] SMTP não configurado. Mensagem de ${data.nome} <${data.email}> recebida mas não enviada.`);
      return { ok: true, smtpMissing: true };
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"Rosmaninho Fotografia" <${user}>`,
      to,
      replyTo: data.email,
      subject: `Mensagem de ${data.nome}${data.assunto ? ` · ${data.assunto}` : ""} — Rosmaninho Fotografia`,
      text: `Nome: ${data.nome}\nEmail: ${data.email}${data.assunto ? `\nAssunto: ${data.assunto}` : ""}\n\n${data.mensagem}`,
      html: `
        <p style="font-family:serif;color:#1a1a18">
          <strong>Nome:</strong> ${escapeHtml(data.nome)}<br>
          <strong>Email:</strong> <a href="mailto:${escapeHtml(data.email)}">${escapeHtml(data.email)}</a>${data.assunto ? `<br><strong>Assunto:</strong> ${escapeHtml(data.assunto)}` : ""}
        </p>
        <p style="font-family:serif;color:#1a1a18;margin-top:16px;white-space:pre-line">${escapeHtml(data.mensagem)}</p>
        <hr style="border:none;border-top:1px solid #ccc;margin:24px 0">
        <p style="font-family:monospace;font-size:11px;color:#999">Rosmaninho Fotografia · Coimbra</p>
      `,
    });

    return { ok: true };
  });
