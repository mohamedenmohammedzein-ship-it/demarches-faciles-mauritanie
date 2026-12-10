# Guide administration

Ouvre /admin et utilise un compte Supabase Auth confirmé autorisé dans ADMIN_USER_IDS. En cas d’expiration, reconnecte-toi. Utilise un poste de confiance et ferme la session en fin d’utilisation.

Filtre par domaine, statut ou difficulté pour trouver les dossiers. Le niveau de difficulté aide à organiser la revue. Passe un dossier de **Reçu** à **En cours d’examen**, puis à **Résolu** après traitement. Le changement est journalisé. Examine le contexte et les résultats de similarité avant de les interpréter comme des doublons.

L’export CSV contient les groupes publics. Il ne contient ni texte individuel ni coordonnées. Les graphiques publics servent à comparer les mois clôturés. La gestion des demandes de retrait et la révocation des accès relèvent de l’opérateur décrit dans SECURITY.md.
