# Démarches Faciles Mauritanie

Prototype GovTech de Mohameden Mohamed, SUPNUM, présenté au Supabase Builder Day de Nouakchott. Les citoyens signalent les difficultés rencontrées dans une démarche publique numérique. Ils peuvent consulter le statut de leur signalement avec une référence privée. L’équipe peut classer les problèmes, mettre à jour leur statut et examiner les tendances visibles.

Le MVP conserve la présentation du porteur, le formulaire de contact et la simulation du classement. Le parcours citoyen s’affiche en français ou en arabe RTL. Le portfolio secondaire et l’administration restent en français. Le tableau public et l’export CSV présentent les mêmes agrégats publiables.

## Installation sous Kali Linux

Il faut Node.js 22 ou plus récent et npm. Le serveur n’a aucune dépendance applicative externe. Pour tester avec Supabase local, il faut également Docker et une version de la CLI Supabase compatible avec la configuration JSONC du dépôt.

```sh
cp .env.example .env
npm run build
npm test
npm start
```

Ouvrir http://127.0.0.1:3000 pour le parcours public et http://127.0.0.1:3000/admin pour l’administration. Sans Supabase, le classement affiche des données explicitement fictives et l’envoi reste indisponible.

## Supabase

Sur une instance de test isolée, lancer `supabase start` depuis la racine. Appliquer les migrations dans l’ordre si elles ne sont pas encore présentes. Utiliser `supabase status` localement pour obtenir l’URL et les clés sans les copier vers Git ou un journal partagé. L’administration nécessite un utilisateur Supabase Auth confirmé, provisionné par l’opérateur. Ajouter son UUID à `ADMIN_USER_IDS`. Aucun compte administrateur de démonstration n’est intégré.

| Variable | Valeur attendue |
|---|---|
| `HOST`, `PORT` | Adresse de liaison et port. Défaut 127.0.0.1 et 3000 |
| `SUPABASE_URL` | URL locale ou URL HTTPS du projet |
| `SUPABASE_PUBLISHABLE_KEY` | Clé publique pour les requêtes Auth |
| `SUPABASE_SERVICE_KEY` | Clé serveur Supabase, dans un coffre en environnement hébergé |
| `ADMIN_USER_IDS` | UUID confirmés des administrateurs, séparés par des virgules |
| `CONTACT_PHONE` | Facultatif. Numéro public autorisé, chiffres avec indicatif, pour activer téléphone et WhatsApp |

## Vérification

- `npm run build` vérifie la syntaxe JavaScript. Le site est servi directement sans bundler.
- `npm test` exécute les tests Node avec un double de Supabase pour la couche HTTP.
- Sur une instance Supabase jetable avec les clés locales injectées, `node --env-file=.env scripts/supabase-check.mjs` teste Auth et PostgREST et crée des fixtures fictives. Le script exige une URL locale.
- Sur une base de test isolée et vide avant l’application des fixtures, lancer `psql -v ON_ERROR_STOP=1 -d "$DATABASE_URL" -f test/rls.sql`. Les fixtures sont annulées à la fin de la transaction.
- Pour le scénario navigateur, installer Playwright Core dans un répertoire de test séparé et définir `BROWSER_TEST_MODULE` sur le chemin de son fichier `index.mjs`. Exécuter `node scripts/browser-check.mjs` avec Chromium. La variable `CHROMIUM` peut préciser son chemin. Pour lancer l’analyse automatisée d’accessibilité, préciser le chemin de `axe.min.js` dans `AXE_SCRIPT`.

## Préparer un déploiement

La version actuelle nécessite un serveur Node derrière HTTPS. GitHub Pages seul ne sert pas les API. Vérifier les migrations et les parcours sur une instance dédiée, inventorier les dépendances du site existant, puis planifier la bascule de l’interface et de la migration ensemble. La migration révoque les accès anonymes utilisés par l’ancienne page. Valider la sauvegarde, le plan de retour, les exigences de protection des données et les tests réels avant tout changement distant. Les migrations historiques sont conservées. `supabase.sql` demeure une référence historique, à ne pas appliquer à la place des migrations.

Voir [SECURITY.md](SECURITY.md), [AI_MODULE.md](AI_MODULE.md) et [RAPPORT_FINAL.md](RAPPORT_FINAL.md) pour les limites et vérifications.
