# Résultats des tests

Tests exécutés localement avec Node 24.22.3, Chromium 156 et PostgreSQL embarqué via PGlite. Les fixtures et comptes sont fictifs.

| Scénario | Attendu | Obtenu et preuve | Statut |
|---|---|---|---|
| Contrôle de production | Tous les scripts applicatifs analysables | npm run build termine avec code 0 | PASS |
| Création et suivi | Référence privée et statut seul | test/mvp.test.mjs et Chromium, empreinte unique et aucun texte dans le suivi | PASS |
| Validation | Domaines et corps invalides rejetés | Tests Node, 422 et 413, puis passage du formulaire valide | PASS |
| Classification et abstention | Domaine FR/AR, catégorie et abstention sur cas prévus | Assertions dans test/mvp.test.mjs | PASS |
| Similarité | Texte proche classé avant un texte sans rapport | Test Node, premier résultat attendu | PASS |
| Statistiques | Seuil, mois clôturé et projection sans description | test/rls.sql, test HTTP et filtre Chromium | PASS |
| Auth et autorisations | 401 sans jeton, 403 avec autre utilisateur, accès autorisé | Test HTTP et parcours Chromium avec double Supabase | PASS |
| RLS et privilèges | Révocations table et colonne, refus de SELECT/INSERT, aucune RPC accessible aux rôles publics | Trois migrations exécutées puis test/rls.sql dans PGlite | PASS |
| Statut et journal | Nouveau statut et événement écrit | Test HTTP sur statut et test SQL transactionnel sur journal | PASS |
| Confidentialité et rendu | Absence de données privées dans agrégats, HTML hostile rendu comme texte dans la fiche | Tests HTTP et Chromium | PASS |
| Gestion d’erreurs et quotas | 404 référence inconnue, 503 sans configuration, 429 au quota, 403 POST intersite | Assertions Node | PASS |
| Mobile et RTL | Aucun défilement horizontal à 320 px, action langue clavier | Débordement initial corrigé. scripts/browser-check.mjs passe ensuite | PASS |
| Accessibilité automatisée | Aucun échec sur les règles axe activées | axe-core sur l’accueil et la page de connexion. Le test initial détectait un nom accessible différent du libellé visible sur le lien de marque. Corrigé et rejoué | PASS |
| Accessibilité manuelle élargie | Lecteurs d’écran et parcours WCAG 2.2 AA | Test clavier et axe seulement | NON EXÉCUTÉ |
| Intégration Supabase locale complète | Auth et PostgREST sur services réels | Supabase CLI 3.6.0. Docker a signalé un espace insuffisant en installant PostgreSQL 17. Le script scripts/supabase-check.mjs est prêt | NON EXÉCUTÉ |
| Auth et PostgREST hébergés | Connexion réelle, déconnexion, expiration et ACL distantes | Double Auth et SQL local uniquement | NON EXÉCUTÉ |
| Résilience et charge | Profil de charge, quota distribué, reprise après échec | Absence de test d’infrastructure | NON EXÉCUTÉ |
| Compatibilité navigateurs | Safari iOS et Firefox en plus de Chromium | Chromium seulement | NON EXÉCUTÉ |
| Mesures de qualité IA | Corpus indépendant et métriques par langue | Mesure de latence et vérifications ponctuelles uniquement | NON EXÉCUTÉ |
| Réidentification et conformité | Évaluation des recoupements et revue juridique | Mesures de réduction du risque seulement | NON EXÉCUTÉ |
