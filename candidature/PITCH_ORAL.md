# Pitch oral

## 30 secondes

Une démarche en ligne peut s’arrêter à cause d’un justificatif incompris ou d’un paiement refusé. Démarches Faciles Mauritanie permet de signaler ces blocages sans compte et de retrouver leur statut grâce à une référence privée. Les équipes disposent d’agrégats publiables et d’un espace de traitement. Une classification locale aide à orienter les descriptions. Je suis Mohameden Mohamed, à SUPNUM, et je cherche un accompagnement pour tester le projet avec un service pilote.

## 1 minute

Imaginez qu’une personne remplisse un formulaire d’inscription puis découvre qu’aucune indication ne lui dit quel document joindre. Elle recommence ou demande de l’aide, et l’équipe responsable peine à savoir si cette difficulté touche aussi les autres usagers.

Démarches Faciles Mauritanie permet de décrire l’étape où l’on a bloqué. Un modèle propose une catégorie en français ou en arabe. Le citoyen peut la corriger et obtenir une référence privée. Les équipes peuvent examiner les signalements, mettre à jour leur état et voir des tendances agrégées. Les descriptions restent dans un espace restreint. Le prototype a été présenté au Builder Day, puis enrichi et testé localement. L’accompagnement nous aidera à mesurer le bénéfice auprès d’un service pilote, à évaluer le modèle sur davantage de formulations et à préparer la collecte réelle.

## 3 minutes

Bonjour, je suis Mohameden Mohamed, à SUPNUM. Je travaille sur Démarches Faciles Mauritanie. Partons d’un cas fictif. Une personne remplit une demande d’inscription en ligne. Au moment de joindre son justificatif, elle reçoit une erreur et ne sait pas si le fichier est dans le mauvais format ou si elle a choisi le mauvais document. Pour qui maintient le service, un seul retour dit peu de choses. Quand des personnes rencontrent la même difficulté, pouvoir les regrouper aide à décider quoi corriger.

Le parcours commence par une description courte. Le citoyen peut l’écrire sans compte et sans transmettre de coordonnées. Il précise le domaine et la difficulté. Le modèle de classification propose une catégorie s’il reconnaît assez de caractéristiques dans le texte. La personne peut garder ou corriger cette proposition. Elle conserve ensuite une référence temporairement visible à l’écran, qu’elle utilise pour vérifier le statut du signalement.

L’équipe autorisée dispose d’un accès séparé. Elle peut consulter le contexte, filtrer les dossiers, regrouper des formulations similaires et suivre l’avancement. Le tableau public affiche des volumes par mois, domaine et catégorie lorsque les effectifs le permettent. Cela sert à décider quelles améliorations examiner. Une baisse après correction mérite d’être interprétée avec d’autres informations, comme les changements d’usage.

Le modèle calcule des similarités entre des vecteurs de texte et des exemples français et arabes. Il tourne localement. Les essais actuels confirment plusieurs scénarios fictifs. Une évaluation indépendante doit établir où le modèle se trompe et comment il traite les formulations en hassaniya.

Notre objectif sur six mois est de valider une démarche avec un organisme volontaire, mesurer combien de temps prend la qualification et examiner quels obstacles se répètent. La collecte réelle dépend d’une revue de la protection des données, de l’exploitation et des sessions. Je sollicite le programme pour l’accès à un organisme pilote, la revue cybersécurité et le cadrage de l’évaluation linguistique. La mise en service et l’accompagnement institutionnels constituent des pistes de financement à tester.

## 5 minutes

Bonjour, je suis Mohameden Mohamed, à SUPNUM. Démarches Faciles Mauritanie part d’un problème très concret. Une personne a une demande à compléter en ligne. Elle trouve le formulaire, remplit plusieurs champs, puis arrive à une étape où le service refuse un justificatif sans préciser la marche à suivre. Elle peut changer de fichier, revenir plus tard ou solliciter un agent. Du côté du service, plusieurs retours semblables peuvent arriver par différents canaux. Il devient difficile de déterminer s’il s’agit du même problème et quelle modification aiderait le plus de personnes.

Voici le scénario que je peux montrer sur des données fictives. Je saisis une description courte, « Mon inscription scolaire refuse le justificatif PDF ». Le logiciel propose le domaine et la catégorie. Je garde la main sur ces deux champs et je précise la difficulté. Après la soumission, je reçois une référence privée. Si je reviens sur le site et que je l’utilise, je vois si le signalement a été reçu, s’il est examiné ou s’il est résolu. Ce statut concerne le signalement. La démarche administrative continue auprès de l’organisme concerné.

Côté équipes, un compte autorisé ouvre l’espace de traitement. La liste peut être filtrée. Sur un dossier donné, l’application peut trouver des descriptions proches. Les personnes responsables décident ensuite s’il s’agit d’un problème partagé et quelle correction mettre en œuvre. Le changement de statut et son auteur sont enregistrés. Côté public, on voit des agrégats mensuels filtrables. Les descriptions et les références restent privées. Les groupes trop petits sont exclus même des totaux affichés. Les chiffres doivent être interprétés avec ce périmètre en tête.

Nous utilisons un modèle lexical qui transforme un texte en vecteur et le compare à des exemples étiquetés par similarité cosinus. Il s’exécute sur le serveur, sans envoyer les descriptions à une API de modèle externe. Des exemples français et arabes sont intégrés. Le modèle peut s’abstenir, et la saisie manuelle reste disponible. En hassaniya, la faisabilité dépend d’un jeu d’exemples représentatif préparé avec des locuteurs. Nous avons testé des formulations fictives. Pour mesurer la qualité, il faudra un jeu évalué séparément, où chaque domaine représenté pourra être examiné.

Le projet initial était un prototype statique. La version de candidature y ajoute l’API, le suivi et l’espace d’administration. Les protections sont testées localement sur plusieurs scénarios. Avant un pilote, je veux vérifier Supabase Auth et les contrôles en préproduction, décider comment traiter les demandes de retrait et déterminer dans quelles conditions les données peuvent être hébergées. Le texte libre peut contenir des informations personnelles même quand aucun nom n’est demandé. La gouvernance du pilote doit en tenir compte.

Le modèle économique à explorer repose sur une collecte gratuite pour les citoyens et un accompagnement des institutions pour le déploiement, la formation et l’intégration. Une première démarche choisie avec une équipe volontaire permettrait de mesurer le délai de tri, les corrections des suggestions IA et les difficultés traitées. Le programme peut aider à trouver cet interlocuteur, cadrer la sécurité et la protection des données et évaluer ce qui apporte une valeur mesurable. Mon objectif est de partir d’une démarche, de documenter ce que le pilote permet d’observer, puis de décider si et comment élargir le service.

## Questions possibles du jury

1. **Quel problème précis visez-vous ?** Les obstacles récurrents empêchant les usagers de terminer une démarche publique numérique.
2. **À qui s’adresse le produit ?** Aux personnes qui utilisent ces services et aux équipes qui peuvent les améliorer.
3. **Quels secteurs couvrez-vous ?** Éducation, santé, état civil, transport, fiscalité, emploi, protection sociale, services municipaux et autres services publics.
4. **Avez-vous déjà des utilisateurs actifs ?** Aucun chiffre d’usage n’est vérifié pour cette candidature.
5. **Avez-vous un partenaire ?** Aucun partenariat pilote confirmé n’est présenté.
6. **Pourquoi demander une référence ?** Pour permettre le suivi sans créer de compte ni collecter de coordonnées.
7. **Que se passe-t-il si elle est perdue ?** Le suivi par la référence devient indisponible. Les anciens signalements ne reçoivent pas automatiquement une référence.
8. **Pourquoi utilisez-vous Supabase ?** Pour PostgreSQL, Auth et l’API PostgREST tout en conservant des migrations SQL.
9. **Qu’est-ce qui tourne où ?** Le navigateur affiche l’interface, Node traite l’API et l’IA, Supabase gère la base et Auth.
10. **Quel modèle utilisez-vous ?** TF-IDF sur mots et trigrammes de caractères, puis plus proche exemple par cosinus et seuil d’abstention.
11. **Quel est son taux de précision ?** Il n’existe pas encore de mesure représentative. Les tests locaux montrent plusieurs scénarios fictifs réussis.
12. **Pourquoi les citoyens peuvent-ils corriger la proposition ?** Le contexte peut être mal interprété et l’usager peut mieux connaître le service concerné.
13. **Comment définissez-vous la priorité ?** Le module donne une priorité indicative selon la catégorie. La décision de traitement appartient à l’équipe.
14. **Le hassaniya est-il opérationnel ?** Sa qualité n’a pas été validée. Il faut des exemples annotés, des locuteurs et un protocole.
15. **Pourquoi ne pas utiliser un service IA hébergé ?** Le modèle local limite la circulation des descriptions et simplifie les coûts du prototype.
16. **Comment gérez-vous les problèmes similaires ?** La comparaison de texte est bornée aux 100 signalements récents hors dossier courant dans l’espace autorisé.
17. **Que contient le tableau public ?** Les agrégats mensuels de groupes atteignant cinq signalements, sans description.
18. **Ce seuil suffit-il à anonymiser ?** Il réduit la divulgation de petits effectifs. Les recoupements et la mise à jour historique demandent une analyse.
19. **Comment sécurisez-vous l’accès admin ?** Auth, UUID autorisé, vérification serveur à chaque appel protégé et jeton en mémoire.
20. **Comment détectez-vous les abus ?** Quotas par adresse de connexion, validation, limites de taille et temps de traitement. Le proxy reste à configurer pour un pilote.
21. **Comment traitez-vous une demande de retrait ?** L’opérateur doit vérifier la référence via son empreinte et appliquer une procédure approuvée.
22. **Êtes-vous conforme à la loi ?** La loi mauritanienne applicable a été identifiée, et les obligations restent à vérifier avant collecte réelle.
23. **Pourquoi différencier contact et signalement ?** Le contact nécessite une adresse pour répondre. Le signalement seul fonctionne sans coordonnées.
24. **Que couvre le test mobile ?** Chromium à 320 px, français et RTL, et un parcours incluant soumission, suivi et administration simulée.
25. **Le produit est-il déployé ?** Le prototype statique est accessible. La version de candidature a été testée localement.
26. **Quel est votre modèle économique ?** Mise en service, formation et support pour les institutions constituent des hypothèses à valider.
27. **Comment mesurerez-vous l’impact ?** Délai de qualification, proportion de dossiers traités, erreurs de classification et récurrence après intervention.
28. **Quel premier pilote proposez-vous ?** Une seule démarche avec une équipe volontaire. Le choix dépend des entretiens et de l’accès terrain.
29. **Quel est le principal risque ?** Ouvrir la collecte sans accord sur la confidentialité, la conservation et l’exploitation. Ces conditions précèdent le pilote.
30. **Qu’attendez-vous du programme ?** Accès à un interlocuteur pilote, revue sécurité et juridique, et appui à l’évaluation multilingue.
