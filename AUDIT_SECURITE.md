# Audit de sécurité

Revue de conception et de code inspirée des familles OWASP pertinentes. La validation est locale et porte sur les scénarios définis dans `TESTS.md`.

| Risque | Gravité initiale | Mesure et élément de vérification | Reste à vérifier |
|---|---|---|---|
| Écritures anonymes directes | Haute | Révocation des privilèges de table et colonnes, suppression des politiques INSERT publiques, SQL RLS | Rôles et configuration effective en préproduction |
| Accès aux descriptions | Haute | Aucune lecture publique, vérification utilisateur Auth et UUID, test HTTP 401/403 | MFA, révocation et expiration des sessions réelles |
| Inférence par petits effectifs | Moyenne | Suppression des groupes inférieurs à cinq et exclusion du mois courant | Recoupements externes, évolution de périodes historiques, validation d’instantanés |
| Injection et XSS | Moyenne | Énumérations et paramètres REST, textes rendus avec textContent, CSP | Test navigateur élargi, audit de configuration du proxy |
| Abus et requêtes volumineuses | Haute | Quotas en mémoire, taille maximale de 16 Kio, délais d’attente | Limitation distribuée, tests de charge, utilisateurs partageant une adresse |
| Privilèges serveur excessifs | Haute | Clé serveur hors navigateur, privilèges de colonnes sur les tables MVP et routes statiques explicites | Compte technique à droits ciblés, rotation et revue des accès |
| Changement de statut non traçable | Moyenne | Fonction transactionnelle avec verrou de ligne et journal RLS | Rétention, supervision et procédures d’incident |
| Données dans le texte libre | Haute | Collecte sans identité, notice et confinement du texte | Masquage opérationnel, conservation et traitement des droits |
| Dépendances vulnérables | Variable | Aucune dépendance npm en production | Images, versions Node et Supabase, mises à jour d’exploitation |

Aucun test offensif sur des services publics et aucune utilisation de clé privilégiée distante. La configuration du site statique publié n’a pas été modifiée.
