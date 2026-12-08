import { CONFIG } from "../config.js";
import { publishInstagram, publishWordPress } from "../lib/publishers.js";
import { sendAlert } from "../lib/alerts.js";

// Journal : une liste Redis, accessible par l'API REST d'Upstash
async function logEntry(entry) {
  if (!CONFIG.options.journalPublications || !process.env.KV_REST_API_URL) return;
  try {
    await fetch(`${process.env.KV_REST_API_URL}/lpush/journal`, {
      method: "POST",
      headers: { Authorization: "Bearer " + process.env.KV_REST_API_TOKEN },
      body: JSON.stringify([JSON.stringify(entry)]),
    });
  } catch (e) {
    console.error("Journal indisponible :", e);
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { image, titre, instagram, site, imageUrl, password } = req.body;
  if (CONFIG.options.motDePasseApp && password !== process.env.APP_PASSWORD) {
    return res.status(401).json({ error: "Mot de passe incorrect" });
  }

  const results = {};
  const date = new Date().toISOString();

  if (CONFIG.options.publicationSite) {
    try {
      const r = await publishWordPress({ imageBase64: image, titre, texte: site });
      results.site = { ok: true, ...r };
    } catch (e) {
      results.site = { ok: false, error: String(e) };
    }
    await logEntry({ date, canal: "site", titre, ...results.site });
    if (!results.site.ok) await sendAlert("Échec publication site", results.site.error);
  }

  if (CONFIG.options.publicationInstagram) {
    try {
      if (!imageUrl) throw new Error("Instagram exige une image accessible par une adresse publique (imageUrl). Utiliser l'URL de l'image envoyée sur WordPress.");
      const r = await publishInstagram({ imageUrl, caption: instagram });
      results.instagram = { ok: true, ...r };
    } catch (e) {
      results.instagram = { ok: false, error: String(e) };
    }
    await logEntry({ date, canal: "instagram", titre, ...results.instagram });
    if (!results.instagram.ok) await sendAlert("Échec publication Instagram", results.instagram.error);
  }

  return res.status(200).json({
    publicationReelle: CONFIG.options.publicationSite || CONFIG.options.publicationInstagram,
    results,
  });
}
