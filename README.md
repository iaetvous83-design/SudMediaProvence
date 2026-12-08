# Photo vers Post

Page web mobile : on prend une photo, l'IA rédige le post (Instagram + site web) à partir de la photo et de la base de connaissances du client, on relit, on valide.

## Structure

```
index.html          La page (client léger, ouverte depuis le téléphone)
config.js           Tableau de commande : coches, réglages, client final
api/generate.js     Génère le post (avec recherche contextuelle optionnelle)
api/publish.js      Publie (Instagram / WordPress) et tient le journal
api/health.js       Veille quotidienne : modèles + publications en échec
lib/models.js       Table des modèles (Claude, ChatGPT, Mistral, Qwen)
lib/research.js     Recherche contextuelle sur le secteur
lib/alerts.js       Alertes par email (Resend) ou Telegram
lib/publishers.js   Instagram (API Graph) et WordPress (API REST)
vercel.json         Tâche planifiée quotidienne (veille à 7h UTC)
.env.example        Liste des variables d'environnement à créer sur Vercel
```

## Déploiement en 5 minutes

1. Crée un dépôt sur GitHub et pousse tout le contenu de ce dossier :
   ```
   git init
   git add .
   git commit -m "Première version"
   git branch -M main
   git remote add origin https://github.com/TON-COMPTE/photo-vers-post.git
   git push -u origin main
   ```
2. Sur vercel.com : Add New > Project > importe le dépôt > Deploy (aucun réglage à changer).
3. Dans Settings > Environment Variables, ajoute au moins une clé de modèle (par exemple `ANTHROPIC_API_KEY`). Les noms de toutes les variables sont dans `.env.example`.
4. Redéploie (Deployments > les trois points > Redeploy) pour que les clés soient prises en compte.
5. Ouvre l'adresse Vercel sur le téléphone.

## Options (fichier config.js)

Chaque option se coupe ou s'active en passant `true` / `false` :

| Option | Effet |
| --- | --- |
| rechercheContextuelle | Recherche web sur le secteur avant de rédiger (saison, actualité, hashtags) |
| veilleQuotidienne | Teste chaque jour que les modèles répondent encore |
| alertes | Envoie les erreurs par email ou Telegram |
| publicationInstagram | Vraie publication Instagram (sinon aperçu seul) |
| publicationSite | Vraie publication WordPress (sinon aperçu seul) |
| journalPublications | Enregistre chaque tentative de publication |
| motDePasseApp | Demande un mot de passe (variable `APP_PASSWORD`) |

Pour la démo, laisse les deux publications sur `false` : la page génère le post et affiche l'aperçu sans rien publier.

## Changer de client

Modifie le bloc `client` de `config.js` (nom, secteur, ville, base de connaissances). Une instance Vercel par client final garde les clés et les bases séparées. Les clés API sont celles du client final.

## Changer ou ajouter un modèle

Tout est dans la table `MODELS` de `lib/models.js`. Pour un fournisseur compatible OpenAI (Groq, Together, OpenRouter, Ollama...), ajoute une ligne avec son adresse, le nom du modèle et la variable de clé. Vérifie les noms exacts de modèles dans la documentation de chaque fournisseur : ils évoluent.

## Points d'attention

- Le code n'a pas été testé avec de vraies clés : prévois une heure d'essai avant de le montrer.
- Instagram exige un compte professionnel, une application Meta validée, et une image à adresse publique. Dans `api/publish.js`, `imageUrl` doit recevoir l'URL de l'image (par exemple celle envoyée sur WordPress) : c'est le branchement à finaliser pour la publication réelle.
- Avant de partager l'adresse publiquement, active `motDePasseApp`, sinon n'importe qui connaissant l'adresse peut utiliser les clés.
- Les tâches planifiées Vercel dépendent du forfait ; une exécution par jour suffit ici.
