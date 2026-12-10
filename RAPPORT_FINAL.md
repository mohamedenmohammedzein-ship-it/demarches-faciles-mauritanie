# Rapport final

## Situation et changements

Le point de départ est le commit `a3d49fbcde56a800fde705fd76441779ce48dd1b`. Le site GitHub Pages répondait HTTP 200. Le dépôt contenait une interface statique, deux tables Supabase, une RPC de comptage et une simulation. Le travail a été réalisé sur la branche locale `feature/ai-cyber-founders`.

La version locale ajoute le formulaire enrichi anonyme, le suivi privé, les agrégats filtrables, l’administration, la classification et la similarité locales. Elle conserve le portfolio, le contact et la simulation. Téléphone et WhatsApp sont configurables pour exclure les coordonnées personnelles de l’archive. L’interface citoyenne bascule en arabe RTL. Le portefeuille secondaire et l’administration sont en français.

Fichiers existants modifiés. README.md, index.html, style.css, contact.js, hackathon.js, supabase-config.js.

Fichiers créés. .env.example, .gitignore, package.json, server.mjs, ai.mjs, app.js, admin.html, admin.js, migration 20261210000002, tests Node/SQL/Chromium, AUDIT_INITIAL.md, AUDIT_SECURITE.md, SECURITY.md, ARCHITECTURE.md, DATABASE.md, API.md, AI_MODULE.md, CHANGELOG.md, TESTS.md, guides utilisateur et administrateur, sept documents dans candidature/ et ce rapport.

## Sécurité et validations

Les écritures directes anonymes sont révoquées, les références passent par une empreinte, le tableau supprime les petits groupes, et l’administration vérifie le compte et journalise les changements de statut. Aucun secret ni enregistrement réel n’a été introduit dans les fixtures.

La syntaxe de production, les trois tests Node, les trois migrations avec assertions PostgreSQL, le parcours Chromium à 320 px et le contrôle axe-core sur l’accueil et la connexion passent localement. Les tests et leurs limites figurent dans TESTS.md. La fonction IA seule a atteint une médiane de 0,059 ms et un p95 de 0,198 ms dans un essai local de 1 000 appels sur trois textes fictifs. Aucun score d’exactitude représentatif n’est disponible.

La tentative de lancement d’un Supabase local complet a été bloquée pendant le téléchargement de PostgreSQL par le stockage Docker insuffisant. Il reste à vérifier l’authentification et les privilèges sur un Supabase de validation, les protections du proxy, la conservation et le retrait, la réidentification, les performances en charge et l’accessibilité WCAG. Le projet ne comprend pas d’assistant. La qualité en hassaniya n’est pas validée. Pour le pilote, prévoir un compte technique à privilèges ciblés, MFA, revue juridique et sécurité, ainsi qu’une procédure de retour de migration.

## Lancement et Git

```sh
cp .env.example .env
npm run build
npm test
npm start
git status --short --branch
git diff --check
```

Les commandes de revue, ajout sélectif de fichiers et commit peuvent être exécutées localement après vérification. Toute publication, tout déploiement et tout envoi de candidature nécessitent une autorisation. Aucune migration distante n’a été appliquée.

Archive locale `/workspace/output/Demarches-Faciles-Mauritanie-AI-Cyber-2026.zip`. Le manifeste comprend le code, les migrations, les tests et la documentation. Les informations personnelles restantes, le second membre, les CV, le statut juridique, la date de création, la disponibilité, les consentements et les pièces figurent dans candidature/CHECKLIST_CANDIDATURE.md.
