import { CONFIG } from "../config.js";
import { MODELS, callModel } from "../lib/models.js";
import { sendAlert } from "../lib/alerts.js";

export default async function handler(req, res) {
  // Seul Vercel (ou toi, avec le secret) peut lancer la veille
  if (req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: "Non autorisé" });
  }
  if (!CONFIG.options.veilleQuotidienne) {
    return res.status(200).json({ message: "Veille désactivée" });
  }

  const problemes = [];

  // 1. Chaque modèle configuré répond-il encore ?
  for (const [id, cfg] of Object.entries(MODELS)) {
    if (!process.env[cfg.keyEnv]) continue;
    try {
      await callModel(id, { prompt: "Réponds uniquement par le mot : ok" });
    } catch (e) {
      problemes.push(`Modèle ${cfg.label} (${cfg.model}) ne répond plus : ${String(e).slice(0, 300)}`);
    }
  }

  // 2. Des publications ont-elles échoué dans les dernières 24 h ?
  if (CONFIG.options.journalPublications && process.env.KV_REST_API_URL) {
    try {
      const r = await fetch(`${process.env.KV_REST_API_URL}/lrange/journal/0/99`, {
        headers: { Authorization: "Bearer " + process.env.KV_REST_API_TOKEN },
      });
      const { result } = await r.json();
      const depuis = Date.now() - 24 * 3600 * 1000;
      const echecs = (result || [])
        .map((x) => JSON.parse(x))
        .filter((x) => new Date(x.date).getTime() > depuis && x.ok === false);
      if (echecs.length) {
        problemes.push(`${echecs.length} publication(s) en échec sur 24 h : ` +
          echecs.map((x) => `${x.canal} (${String(x.error).slice(0, 120)})`).join(" ; "));
      }
    } catch (e) {
      problemes.push("Journal illisible : " + String(e).slice(0, 200));
    }
  }

  if (problemes.length) {
    await sendAlert(`Veille : ${problemes.length} problème(s) détecté(s)`, problemes.join("\n\n"));
  }
  return res.status(200).json({ ok: problemes.length === 0, problemes });
}
