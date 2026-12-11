# AutoFleet Manager — Gestion de Location de Voitures

Application web modulaire de gestion d'agence de location de voitures réalisée en HTML5, CSS3 et JavaScript pur avec persistance `localStorage`.

## Structure du projet

```text
projetjswail/
├── index.html          # Page de connexion
├── login.css           # Styles de la page de connexion
├── login.js            # Script d'authentification
├── README.md           # Documentation du projet
├── Wail/               # Noyau partagé, pilotage, locations & facturation
│   ├── assets/
│   │   ├── logo.svg
│   │   └── car-placeholder.svg
│   ├── auth.js         # Gestion de session et contrôle d'accès
│   ├── crud.js         # Utilitaires CRUD, modales, badges, export CSV
│   ├── dashboard.html / dashboard.css / dashboard.js
│   ├── donnees.js      # Jeu de données initiales (seed)
│   ├── factures.html / factures.css / factures.js
│   ├── layout.js       # Barre latérale, en-tête et notifications toast
│   ├── locations.html / locations.css / locations.js
│   ├── stockage.js     # Couche d'accès localStorage
│   └── theme.css / theme.js
├── Marwan/             # Gestion du parc automobile & maintenances
│   ├── voitures.html / voitures.css / voitures.js
│   ├── maintenances.html / maintenances.css / maintenances.js
│   └── graphiques-marwan.js
└── Saad/               # Gestion des clients & chauffeurs
    ├── clients.html / clients.css / clients.js
    ├── chauffeurs.html / chauffeurs.css / chauffeurs.js
    └── graphiques-saad.js
```

## Comptes de démonstration

| Utilisateur | Mot de passe | Rôle |
|---|---|---|
| `wail` | `123` | Administrateur & Locations |
| `marwan` | `123` | Responsable Flotte & Maintenance |
| `saad` | `123` | Responsable Clients & Chauffeurs |

## Utilisation

Ouvrez simplement `index.html` dans votre navigateur (compatible directement via `file://` ou via un serveur local tel que Live Server).

## Fonctionnalités principales

- **Authentification & Thème** : Connexion par session locale, mode clair / sombre persistant.
- **Tableau de bord (Wail)** : Indicateurs clés (KPI), graphiques Canvas, activité récente et réinitialisation des données de démo.
- **Locations & Factures (Wail)** : Calcul automatique du montant selon les dates, la voiture et le chauffeur ; génération de factures TVA 20 % avec aperçu imprimable.
- **Voitures & Maintenances (Marwan)** : CRUD complet de la flotte et des interventions mécaniques, graphiques analytiques dédiés (`graphiques-marwan.js`), export CSV.
- **Clients & Chauffeurs (Saad)** : CRUD complet du portefeuille clients et des chauffeurs, statistiques de chiffre d'affaires et disponibilité (`graphiques-saad.js`), export CSV.
