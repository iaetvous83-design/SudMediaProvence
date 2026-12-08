import { CONFIG } from "../config.js";

export async function sendAlert(subject, message) {
  if (!CONFIG.options.alertes) return;
  const text = `[${CONFIG.client.nom}] ${subject}\n\n${message}`;
  try {
    if (CONFIG.reglages.canalAlerte === "telegram") {
      await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text }),
      });
    } else {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + process.env.RESEND_API_KEY },
        body: JSON.stringify({
          from: "alertes@resend.dev",
          to: process.env.ALERT_EMAIL_TO,
          subject: `[Photo vers Post] ${subject}`,
          text,
        }),
      });
    }
  } catch (e) {
    console.error("Alerte non envoyée :", e);
  }
}
