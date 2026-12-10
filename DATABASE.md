# Base de données

Les migrations historiques conservent les contacts et les signalements. La migration 00002 ajoute des valeurs par défaut pour les lignes anciennes et laisse leur empreinte de référence à NULL. Les contacts restent isolés des signalements. Le journal des statuts est écrit dans la même transaction que le changement, sous verrou de ligne.

```mermaid
erDiagram
  SERVICE_REPORTS ||--o{ REPORT_EVENTS : journalise
  SERVICE_REPORTS {
    uuid id PK
    timestamp created_at
    text category
    text description
    text difficulty
    text issue
    text status
    text reference_hash UK
  }
  REPORT_EVENTS {
    bigint event_id PK
    uuid report_id FK
    uuid actor
    text old_status
    text new_status
    timestamp occurred_at
  }
  CONTACT_MESSAGES {
    uuid id PK
    timestamp created_at
    text name
    text email
    text message
  }
```

RLS est activée et les rôles anon et authenticated ne disposent d’aucun accès aux lignes ou aux fonctions. Le rôle service_role sert à l’API serveur, contourne RLS et reçoit des privilèges de colonnes adaptés aux requêtes sur les tables du MVP. Le journal n’est pas lisible directement par ce rôle. Les agrégats groupent les douze derniers mois UTC clôturés par mois, domaine et catégorie, puis excluent chaque groupe inférieur à cinq avant tout calcul de total et filtre côté navigateur. Les corrections ou suppressions de données historiques peuvent faire varier les résultats déjà publiés. Une politique de publication d’instantanés est à valider avant un pilote.
