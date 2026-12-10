# Architecture

L’application utilise les pages HTML existantes, CSS et des modules JavaScript natifs. Node fournit l’API sur la même origine. Le serveur valide les entrées, calcule les références privées, applique des quotas et contrôle les accès administratifs. Supabase fournit Auth et PostgREST devant PostgreSQL. Les descriptions restent dans le service et la base. Le modèle traite le texte dans le processus Node.

```mermaid
flowchart LR
  C[Navigateur citoyen] -->|HTTPS| N[API Node]
  A[Navigateur administration] -->|Jeton en mémoire| N
  N -->|Authentification et vérification utilisateur| S[Supabase Auth]
  N --> K[Classification locale]
  N -->|Clé serveur| P[PostgREST]
  P --> D[(Signalements privés et journal)]
  D --> R[RPC des agrégats publiables]
  R --> N
  N -->|Agrégats ou statut par référence| C
```

```mermaid
sequenceDiagram
  participant C as Citoyen
  participant N as API Node
  participant P as PostgreSQL via Supabase
  C->>N: Description pour suggestion facultative
  N-->>C: Domaine et catégorie proposés
  C->>N: Signalement corrigé et difficulté
  N->>P: Insérer avec empreinte de référence
  P-->>N: Confirmation
  N-->>C: Référence privée
  C->>N: Référence pour suivi
  N->>P: Sélection du statut par empreinte
  N-->>C: Statut et date
```
