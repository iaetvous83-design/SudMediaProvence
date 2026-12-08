import { CONFIG } from "../config.js";
import { callModel } from "./models.js";

export async function getContext() {
  if (!CONFIG.options.rechercheContextuelle) return "";
  const { secteur, ville } = CONFIG.client;
  const today = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  try {
    if (CONFIG.reglages.moteurRecherche === "tavily") {
      const r = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: process.env.TAVILY_API_KEY,
          query: `${secteur} ${ville} actualité tendances hashtags populaires ${today}`,
          max_results: 5,
          include_answer: true,
        }),
      });
      const d = await r.json();
      const items = (d.results || []).map((x) => `- ${x.title} : ${x.content}`).join("\n");
      return `${d.answer || ""}\n${items}`.slice(0, 3000);
    }

    // Recherche intégrée de Claude
    const prompt = `Nous sommes le ${today}. Fais une recherche web sur le secteur "${secteur}" à ${ville} : saison en cours, actualité ou événements du moment, tendances, vocabulaire et hashtags les plus utilisés en ce moment sur les réseaux sociaux. Réponds par une synthèse de 8 lignes maximum, factuelle, sans introduction.`;
    return await callModel("claude", { prompt, useWebSearch: true });
  } catch (e) {
    console.error("Recherche contextuelle indisponible :", e);
    return ""; // la recherche ne doit jamais bloquer la création du post
  }
}
