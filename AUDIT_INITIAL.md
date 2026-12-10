# Audit initial

Révision a3d49fbcde56a800fde705fd76441779ce48dd1b. Le dépôt ne fournit aucun AGENTS.md. README et migrations donnent le périmètre historique.

| État | Fonction | Preuve |
|---|---|---|
| Opérationnelle | Page statique, présentation et liens de contact | GitHub Pages répond HTTP 200, index.html contient les sections |
| Simulée | Classement de secours | hackathon.js contient des valeurs fictives et un bouton de simulation |
| Incomplète | Signalement, contact et classement Supabase | contact.js fait un POST REST et hackathon.js appelle une RPC. Écriture en production non exécutée |
| Inexistante | Suivi, administration, classification, similarités, tendances filtrées, arabe | Inventaire des fichiers suivis |

HTML, CSS et JavaScript natifs, sans dépendance, compilation ou suite de tests déclarée. Trois scripts différés, mises à jour par textContent et barres meter. CSS adaptable à 48 et 23 rem. Navigation clavier et rendu mobile non mesurés initialement. Les libellés associés, le statut live et le contraste apparent constituent un point de départ. La langue et le sens de lecture sont fixes.

| Gravité | Constat et preuve | Correction proposée |
|---|---|---|
| Haute | Les politiques INSERT TO anon des deux tables autorisent un accès direct sans quota | Révoquer les écritures publiques et contrôler le trafic côté serveur |
| Moyenne | service_report_counts() expose les petits effectifs à chaque appel | Publier des groupes fixes, retardés et avec seuil de diffusion |
| Moyenne | Aucun mécanisme opérationnel de conservation ni traitement des données saisies accidentellement | Notice, minimisation et procédure de traitement |
| Moyenne | Aucun journal des actions administratives ni modèle d’autorisation | Autorisation vérifiée côté serveur et journal transactionnel |
| Moyenne | Statistiques sans index de requête temporelle, requête agrégée sur toute la table | Index et tranches bornées |
| Faible | Aucune compilation ni automatisation de validation | Tests Node et PostgreSQL locaux |

Les tables contact_messages et service_reports ont RLS dans la migration initiale. Les permissions de lecture, modification et suppression sont révoquées pour anon et authenticated par le SQL suivi. La RPC agrégée utilise SECURITY DEFINER et un search_path vide. La présence et l’application de ces règles sur la base hébergée restent à vérifier indépendamment. La clé visible dans le script est de type publiable. Sa valeur est omise des livrables.

Validation initiale. Les vérifications node --check de contact.js et hackathon.js passent. GitHub Pages, Builder Day et Tally ont répondu HTTP 200 depuis l’environnement Cloud. Ces réponses vérifient l’accessibilité HTTP des URLs, et non l’état de toutes les fonctions distantes. Aucune écriture en production.
