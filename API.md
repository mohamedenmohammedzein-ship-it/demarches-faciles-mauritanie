# API HTTP

Même origine. Les requêtes POST attendent du JSON. Les réponses sensibles utilisent Cache-Control no-store. Les erreurs ont la forme `{"error":422}`. Aucun message technique du service distant n’est renvoyé.

| Route | Accès | Données principales |
|---|---|---|
| GET /api/health | Public | Configuration présente et numéro public facultatif. Aucun test de connectivité |
| POST /api/classify | Public | description → domain, issue et priority indicative |
| POST /api/reports | Public | domain, issue, difficulty, description, anonymous=true → reference |
| POST /api/track | Détenteur de la référence | reference → status, created_at |
| POST /api/contact | Public | name, email, message → sent |
| GET /api/stats | Public | month, domain, issue, total |
| POST /api/admin/login | Utilisateur autorisé | email, password → jeton |
| POST /api/admin/logout | Administrateur | Ferme la session locale Auth, jeton conservé uniquement en mémoire auparavant |
| GET /api/admin/reports | Administrateur | domain, status, difficulty et page facultatifs. Jusqu’à 50 lignes privées |
| POST /api/admin/status | Administrateur | id, status → status, action journalisée |
| POST /api/admin/similar | Administrateur | id → identifiants et scores, cinq maximum |

Les réponses distinguent 401 session invalide, 403 accès refusé, 404 absent, 413 corps trop grand, 415 format non JSON, 422 entrée invalide, 429 quota et 503 service non disponible. Les filtres de l’administration sont bornés et les valeurs transmises à PostgREST sont validées.
