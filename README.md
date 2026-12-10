# Démarches Faciles Mauritanie

Prototype de Mohameden Mohamed pour le Supabase Builder Day de Nouakchott. Les citoyens signalent une difficulté rencontrée dans une démarche numérique. Le tableau public classe les domaines selon le nombre de signalements. Les descriptions restent privées.

## Démo locale

Depuis ce dossier, lance `python3 -m http.server 8000` et ouvre [localhost:8000](http://localhost:8000). Le bouton de simulation ajoute un signalement fictif en éducation au classement.

## Connexion à Supabase

Depuis ce dossier, exécute `supabase login`, `supabase link --project-ref REF_DU_PROJET`, puis `supabase db push --remote` pour appliquer les migrations. Renseigne ensuite l’URL du projet et sa clé publique dans `supabase-config.js`. Garde les clés secrètes et le mot de passe de la base hors du dépôt.
