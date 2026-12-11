/* ==========================================================================
   donnees.js — Jeu de données initiales (seed) pour AutoFleet Manager
   Auteur : Wail
   ========================================================================== */
(function (global) {
  const SEED_VERSION = "1.0.0";

  const INITIAL_DATA = {
    utilisateurs: [
      {
        id: "USR-001",
        username: "wail",
        password: "123",
        nom: "Wail Benali",
        role: "Administrateur & Locations",
        email: "wail@autofleet.ma"
      },
      {
        id: "USR-002",
        username: "marwan",
        password: "123",
        nom: "Marwan Idrissi",
        role: "Responsable Flotte & Maintenance",
        email: "marwan@autofleet.ma"
      },
      {
        id: "USR-003",
        username: "saad",
        password: "123",
        nom: "Saad El Amrani",
        role: "Responsable Clients & Chauffeurs",
        email: "saad@autofleet.ma"
      }
    ],

    voitures: [
      { id: "VOI-001", marque: "Dacia", modele: "Logan", annee: 2023, immatriculation: "12458-A-1", categorie: "Économique", carburant: "Diesel", prixJour: 280, kilometrage: 34200, statut: "Disponible" },
      { id: "VOI-002", marque: "Renault", modele: "Clio 5", annee: 2024, immatriculation: "45890-B-6", categorie: "Citadine", carburant: "Essence", prixJour: 330, kilometrage: 18500, statut: "Louée" },
      { id: "VOI-003", marque: "Peugeot", modele: "208 GT", annee: 2024, immatriculation: "77412-A-26", categorie: "Citadine", carburant: "Essence", prixJour: 360, kilometrage: 14900, statut: "Disponible" },
      { id: "VOI-004", marque: "Hyundai", modele: "Tucson", annee: 2023, immatriculation: "33901-D-1", categorie: "SUV", carburant: "Diesel", prixJour: 620, kilometrage: 41000, statut: "Louée" },
      { id: "VOI-005", marque: "Volkswagen", modele: "Golf 8", annee: 2023, immatriculation: "55120-B-7", categorie: "Berline", carburant: "Diesel", prixJour: 540, kilometrage: 29400, statut: "En maintenance" },
      { id: "VOI-006", marque: "Mercedes", modele: "Classe A", annee: 2024, immatriculation: "90811-A-1", categorie: "Luxe", carburant: "Hybride", prixJour: 890, kilometrage: 11200, statut: "Disponible" },
      { id: "VOI-007", marque: "Toyota", modele: "Yaris Cross", annee: 2024, immatriculation: "61204-E-6", categorie: "SUV", carburant: "Hybride", prixJour: 480, kilometrage: 16800, statut: "Louée" },
      { id: "VOI-008", marque: "BMW", modele: "Série 3", annee: 2023, immatriculation: "81920-A-26", categorie: "Luxe", carburant: "Diesel", prixJour: 950, kilometrage: 27600, statut: "Disponible" }
    ],

    clients: [
      { id: "CLI-001", nom: "Alami", prenom: "Youssef", telephone: "0661-234567", email: "y.alami@gmail.com", cin: "AB452189", ville: "Casablanca", statut: "Fidèle" },
      { id: "CLI-002", nom: "Bennani", prenom: "Salma", telephone: "0662-887711", email: "salma.bennani@outlook.com", cin: "BE784512", ville: "Rabat", statut: "Actif" },
      { id: "CLI-003", nom: "Chraibi", prenom: "Karim", telephone: "0670-119922", email: "k.chraibi@entreprise.ma", cin: "EE331209", ville: "Marrakech", statut: "VIP" },
      { id: "CLI-004", nom: "Tazi", prenom: "Nadia", telephone: "0668-554433", email: "nadia.tazi@yahoo.fr", cin: "K998120", ville: "Tanger", statut: "Actif" },
      { id: "CLI-005", nom: "Fassi", prenom: "Omar", telephone: "0663-441122", email: "omar.fassi@gmail.com", cin: "CD651029", ville: "Fès", statut: "Fidèle" },
      { id: "CLI-006", nom: "Ziani", prenom: "Hajar", telephone: "0664-990011", email: "hajar.ziani@gmail.com", cin: "BK210944", ville: "Casablanca", statut: "Actif" }
    ],

    chauffeurs: [
      { id: "CHF-001", nom: "Kabbaj", prenom: "Rachid", telephone: "0655-102030", permis: "B / D", experience: 9, tarifJour: 220, ville: "Casablanca", statut: "En mission" },
      { id: "CHF-002", nom: "Moussaoui", prenom: "Hassan", telephone: "0656-405060", permis: "B / C", experience: 6, tarifJour: 190, ville: "Rabat", statut: "Disponible" },
      { id: "CHF-003", nom: "Berrada", prenom: "Tarik", telephone: "0657-708090", permis: "B", experience: 4, tarifJour: 170, ville: "Marrakech", statut: "Disponible" },
      { id: "CHF-004", nom: "Ouazzani", prenom: "Samir", telephone: "0658-314159", permis: "B / D", experience: 11, tarifJour: 250, ville: "Tanger", statut: "En mission" },
      { id: "CHF-005", nom: "Lahlou", prenom: "Amine", telephone: "0659-271828", permis: "B", experience: 3, tarifJour: 160, ville: "Casablanca", statut: "Indisponible" }
    ],

    locations: [
      { id: "LOC-001", clientId: "CLI-001", voitureId: "VOI-002", chauffeurId: "", dateDebut: "2026-12-08", dateFin: "2026-12-14", montantTotal: 1980, statut: "En cours", notes: "Déplacement professionnel" },
      { id: "LOC-002", clientId: "CLI-003", voitureId: "VOI-004", chauffeurId: "CHF-001", dateDebut: "2026-12-09", dateFin: "2026-12-13", montantTotal: 3360, statut: "En cours", notes: "Transfert VIP avec chauffeur" },
      { id: "LOC-003", clientId: "CLI-002", voitureId: "VOI-007", chauffeurId: "CHF-004", dateDebut: "2026-12-10", dateFin: "2026-12-15", montantTotal: 3650, statut: "En cours", notes: "Circuit Tanger - Chefchaouen" },
      { id: "LOC-004", clientId: "CLI-005", voitureId: "VOI-001", chauffeurId: "", dateDebut: "2026-11-18", dateFin: "2026-11-23", montantTotal: 1400, statut: "Terminée", notes: "Retour sans incident" },
      { id: "LOC-005", clientId: "CLI-004", voitureId: "VOI-006", chauffeurId: "", dateDebut: "2026-11-04", dateFin: "2026-11-08", montantTotal: 3560, statut: "Terminée", notes: "Événement corporate" },
      { id: "LOC-006", clientId: "CLI-006", voitureId: "VOI-008", chauffeurId: "CHF-002", dateDebut: "2026-12-18", dateFin: "2026-12-21", montantTotal: 3420, statut: "Réservée", notes: "Réservation confirmée" }
    ],

    factures: [
      { id: "FAC-001", numero: "FAC-2026-001", locationId: "LOC-004", clientId: "CLI-005", dateEmission: "2026-11-23", montantHT: 1400, tva: 280, montantTTC: 1680, statut: "Payée" },
      { id: "FAC-002", numero: "FAC-2026-002", locationId: "LOC-005", clientId: "CLI-004", dateEmission: "2026-11-08", montantHT: 3560, tva: 712, montantTTC: 4272, statut: "Payée" },
      { id: "FAC-003", numero: "FAC-2026-003", locationId: "LOC-001", clientId: "CLI-001", dateEmission: "2026-12-08", montantHT: 1980, tva: 396, montantTTC: 2376, statut: "En attente" },
      { id: "FAC-004", numero: "FAC-2026-004", locationId: "LOC-002", clientId: "CLI-003", dateEmission: "2026-12-09", montantHT: 3360, tva: 672, montantTTC: 4032, statut: "Payée" },
      { id: "FAC-005", numero: "FAC-2026-005", locationId: "LOC-003", clientId: "CLI-002", dateEmission: "2026-12-10", montantHT: 3650, tva: 730, montantTTC: 4380, statut: "En retard" }
    ],

    maintenances: [
      { id: "MNT-001", voitureId: "VOI-005", type: "Révision complète", date: "2026-12-10", garage: "AutoPro Casablanca", cout: 2450, kilometrage: 29400, statut: "En cours", description: "Vidange, filtres et plaquettes avant" },
      { id: "MNT-002", voitureId: "VOI-001", type: "Vidange", date: "2026-11-25", garage: "Speedy Rabat", cout: 680, kilometrage: 34000, statut: "Terminée", description: "Huile 5W30 + filtre à huile" },
      { id: "MNT-003", voitureId: "VOI-004", type: "Pneumatiques", date: "2026-11-12", garage: "PneuExpress", cout: 3200, kilometrage: 39800, statut: "Terminée", description: "Remplacement 4 pneus Michelin" },
      { id: "MNT-004", voitureId: "VOI-008", type: "Contrôle technique", date: "2026-12-20", garage: "Centre Dekra", cout: 450, kilometrage: 27600, statut: "Planifiée", description: "Visite périodique annuelle" },
      { id: "MNT-005", voitureId: "VOI-002", type: "Freinage", date: "2026-10-19", garage: "AutoPro Casablanca", cout: 1350, kilometrage: 16200, statut: "Terminée", description: "Disques et plaquettes" }
    ]
  };

  function seedIfNeeded(force) {
    const initialized = global.Stockage.getValue("seed_version", null);
    if (!force && initialized === SEED_VERSION) {
      return;
    }
    Object.keys(INITIAL_DATA).forEach(function (collection) {
      global.Stockage.saveAll(collection, JSON.parse(JSON.stringify(INITIAL_DATA[collection])));
    });
    global.Stockage.setValue("seed_version", SEED_VERSION);
  }

  function resetDemoData() {
    global.Stockage.clearAll();
    seedIfNeeded(true);
  }

  global.Donnees = {
    INITIAL_DATA: INITIAL_DATA,
    seedIfNeeded: seedIfNeeded,
    resetDemoData: resetDemoData
  };

  seedIfNeeded(false);
})(window);
