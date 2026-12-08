export const CONFIG = {
  // ===== OPTIONS (true = activé, false = désactivé) =====
  options: {
    rechercheContextuelle: false,   // recherche web sur le secteur avant de rédiger
    veilleQuotidienne: true,       // vérifie chaque jour modèles et posts publiés
    alertes: true,                 // t'envoie les erreurs
    publicationInstagram: false,   // vraie publication Instagram (sinon aperçu seul)
    publicationSite: false,        // vraie publication WordPress (sinon aperçu seul)
    journalPublications: true,     // enregistre chaque tentative et son résultat
    motDePasseApp: false,          // demande un mot de passe pour utiliser la page
  },

  // ===== RÉGLAGES =====
  reglages: {
    moteurRecherche: "claude",     // "claude" (recherche intégrée) ou "tavily" (marche avec tous les modèles)
    canalAlerte: "email",          // "email" ou "telegram"
    modelParDefaut: "mistral",      // claude, openai, mistral, qwen
    langue: "français",
  },

  // ===== CLIENT FINAL =====
  client: {
    nom: "Boulangerie Maison Dorée",
    secteur: "boulangerie artisanale",
    ville: "Lyon",
    baseDeConnaissances: `
CLIENT : Boulangerie Maison Dorée, Lyon.
TON : chaleureux, gourmand, un peu d'humour, tutoiement des clients.
VALEURS : artisanat, farines locales, fabrication maison, zéro conservateur.
PRODUITS PHARES : pain au levain, croissant au beurre AOP, tarte aux pralines.
HORAIRES : du mardi au dimanche, 7h-19h.
ADRESSE : 12 rue des Halles, Lyon 2e.
RÈGLES : 2 emojis maximum, pas de promesses de prix, toujours une invitation à passer en boutique.
HASHTAGS HABITUELS : #boulangerielyon #painartisanal #fabriquemaison
`,
  },
};
