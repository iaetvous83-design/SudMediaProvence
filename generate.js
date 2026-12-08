import { CONFIG } from "../config.js";
import { callModel, availableModels } from "../lib/models.js";
import { getContext } from "../lib/research.js";
import { sendAlert } from "../lib/alerts.js";

export default async function handler(req, res) {
  // GET : renvoie les options et les modèles disponibles à la page
  if (req.method === "GET") {
    return res.status(200).json({
      models: availableModels(),
      defaultModel: CONFIG.reglages.modelParDefaut,
      options: CONFIG.options,
      client: CONFIG.client.nom,
    });
  }
  if (req.method !== "POST") return res.status(405).end();

  try {
    const { image, mediaType = "image/jpeg", note = "", model, password } = req.body;

    if (CONFIG.options.motDePasseApp && password !== process.env.APP_PASSWORD) {
      return res.status(401).json({ error: "Mot de passe incorrect" });
    }

    const contexte = await getContext();

    const prompt = `Tu es le community manager du client décrit ci-dessous. Tu écris en ${CONFIG.reglages.langue}.

BASE DE CONNAISSANCES :
${CONFIG.client.baseDeConnaissances}

${contexte ? `CONTEXTE ACTUEL DU SECTEUR (recherche du jour, à utiliser pour coller à la saison, à l'actualité et au vocabulaire du moment, sans inventer) :\n${contexte}\n` : ""}
À partir de la photo jointe${note ? " et de cette précision : " + note : ""}, rédige un post.
Réponds uniquement avec un JSON valide, sans texte autour, de la forme :
{"instagram": "légende Instagram avec hashtags", "site": "court paragraphe pour le site web, sans hashtags", "titre": "titre court pour le site"}`;

    const text = await callModel(model || CONFIG.reglages.modelParDefaut, { prompt, image, mediaType });
    const clean = text.replace(/```json|```/g, "").trim();
    const post = JSON.parse(clean);
    post.contexteUtilise = Boolean(contexte);
    return res.status(200).json(post);
  } catch (e) {
    await sendAlert("Erreur de génération", String(e));
    return res.status(500).json({ error: String(e) });
  }
}
