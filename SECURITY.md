# Sécurité et confidentialité

## Exploitation

- Créer chaque compte administrateur dans Supabase Auth et enregistrer son UUID dans ADMIN_USER_IDS. Retirer l’UUID pour révoquer immédiatement l’accès au niveau de l’application et désactiver la session côté Auth. Utiliser un secret distinct pour l’API et effectuer la rotation en cas d’exposition.
- Configurer HTTPS et HSTS au proxy, interdire l’accès direct au serveur et limiter les tentatives par client au proxy. Le quota local est par adresse de connexion et par processus. Derrière un proxy, plusieurs utilisateurs peuvent être comptés ensemble. Mettre en place une limite partagée avant déploiement multi-instance.
- Le jeton administratif reste en mémoire. Après déconnexion, un jeton d’accès précédemment obtenu peut rester valide jusqu’à son expiration selon Supabase Auth. Configurer une durée courte et valider le comportement. MFA n’est pas encore imposée.
- Le journal transactionnel conserve l’acteur, l’heure et les états successifs des modifications. Ne journaliser ni description, ni référence privée, ni jeton, ni mot de passe. Restreindre le diagnostic aux opérateurs autorisés.
- Signaler un incident à l’opérateur désigné par un canal privé. Si une clé serveur est exposée, la révoquer et examiner les journaux d’infrastructure. Le responsable et son canal doivent être confirmés avant pilote.

## Données personnelles

Le signalement est sans compte et ne demande aucune coordonnée. Le formulaire avertit qu’un texte libre peut contenir des informations identifiantes. Les signalements utilisent une référence aléatoire de 192 bits, stockée sous forme d’empreinte SHA-256. Le formulaire de contact est séparé et demande uniquement les informations nécessaires à une réponse.

Proposition à valider avant pilote. Restreindre les descriptions aux personnes chargées de traiter les dossiers. Examiner les données saisies accidentellement et masquer les éléments inutiles en environnement administré. À réception d’une demande privée, vérifier la référence sur la base via son empreinte et documenter la décision. Ne demander de justificatif supplémentaire qu’en cas de nécessité. La suppression est une opération manuelle réservée à l’opérateur de base, avec procédure d’approbation et traitement des sauvegardes. Aucune donnée existante n’a été modifiée ou supprimée.

Cibles de conservation à approuver. Examiner les descriptions 90 jours après résolution, les contacts 90 jours après réponse et les événements 180 jours après action, avec exceptions motivées. Ces durées ne sont actuellement ni configurées ni automatisées.

## Cadre mauritanien à instruire

La loi mauritanienne n° 2017-020 relative à la protection des données à caractère personnel est le point de départ. Avant collecte réelle, vérifier le texte en vigueur et les formalités auprès de l’Autorité de protection des données. Documenter le responsable, la finalité et la base légale, l’information des personnes, leurs droits, la conservation, les obligations du sous-traitant, la localisation et les transferts éventuels liés à l’hébergement. Les durées proposées et le seuil statistique exigent une validation. Aucune conformité juridique n’a été établie.

[Autorité de protection des données de Mauritanie](https://www.apd.mr/)
