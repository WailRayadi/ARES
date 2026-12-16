/* ==========================================================================
   donnees.js — Jeu de données initiales (seed) pour AutoFleet Manager
   Auteur : Wail
   ========================================================================== */
(function (global) {
  const SEED_VERSION = "1.2.0";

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
      { id: "VOI-001", marque: "Dacia", modele: "Bigster", annee: 2025, immatriculation: "12458-A-1", categorie: "SUV", carburant: "Hybride", prixJour: 490, kilometrage: 12400, statut: "Disponible" },
      { id: "VOI-002", marque: "Renault", modele: "Clio 5", annee: 2024, immatriculation: "45890-B-6", categorie: "Citadine", carburant: "Essence", prixJour: 330, kilometrage: 18500, statut: "Louée" },
      { id: "VOI-003", marque: "Opel", modele: "Corsa Electric", annee: 2024, immatriculation: "77412-A-26", categorie: "Citadine", carburant: "Électrique", prixJour: 390, kilometrage: 14900, statut: "Disponible" },
      { id: "VOI-004", marque: "Hyundai", modele: "Tucson", annee: 2024, immatriculation: "33901-D-1", categorie: "SUV", carburant: "Hybride", prixJour: 620, kilometrage: 24000, statut: "Louée" },
      { id: "VOI-005", marque: "Volkswagen", modele: "Golf 8", annee: 2023, immatriculation: "55120-B-7", categorie: "Berline", carburant: "Diesel", prixJour: 540, kilometrage: 29400, statut: "En maintenance" },
      { id: "VOI-006", marque: "Mercedes", modele: "Classe C", annee: 2024, immatriculation: "90811-A-1", categorie: "Luxe", carburant: "Hybride", prixJour: 920, kilometrage: 11200, statut: "Disponible" },
      { id: "VOI-007", marque: "Range Rover", modele: "Sport", annee: 2025, immatriculation: "61204-E-6", categorie: "Luxe", carburant: "Hybride", prixJour: 1650, kilometrage: 9800, statut: "Louée" },
      { id: "VOI-008", marque: "BMW", modele: "Série 3", annee: 2024, immatriculation: "81920-A-26", categorie: "Luxe", carburant: "Diesel", prixJour: 950, kilometrage: 21600, statut: "Disponible" },
      { id: "VOI-009", marque: "Porsche", modele: "Cayenne", annee: 2025, immatriculation: "11092-A-1", categorie: "Luxe", carburant: "Hybride", prixJour: 1850, kilometrage: 6400, statut: "Disponible" },
      { id: "VOI-010", marque: "BYD", modele: "Seal U PHEV", annee: 2025, immatriculation: "24580-B-1", categorie: "SUV", carburant: "Hybride", prixJour: 760, kilometrage: 7200, statut: "Disponible" },
      { id: "VOI-011", marque: "Volkswagen", modele: "Touareg R-Line", annee: 2025, immatriculation: "39012-A-26", categorie: "SUV", carburant: "Diesel", prixJour: 1150, kilometrage: 10500, statut: "Disponible" }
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
      { id: "LOC-006", clientId: "CLI-006", voitureId: "VOI-008", chauffeurId: "CHF-002", dateDebut: "2026-12-18", dateFin: "2026-12-21", montantTotal: 3420, statut: "Réservée", notes: "Réservation confirmée" },
      { id: "LOC-007", clientId: "CLI-003", voitureId: "VOI-008", chauffeurId: "CHF-001", dateDebut: "2026-10-12", dateFin: "2026-10-18", montantTotal: 7020, statut: "Terminée", notes: "Séminaire Marrakech" },
      { id: "LOC-008", clientId: "CLI-001", voitureId: "VOI-005", chauffeurId: "", dateDebut: "2026-10-03", dateFin: "2026-10-08", montantTotal: 2700, statut: "Terminée", notes: "Mission Casablanca - Rabat" },
      { id: "LOC-009", clientId: "CLI-005", voitureId: "VOI-004", chauffeurId: "CHF-003", dateDebut: "2026-09-14", dateFin: "2026-09-21", montantTotal: 5530, statut: "Terminée", notes: "Tournée régionale" },
      { id: "LOC-010", clientId: "CLI-002", voitureId: "VOI-003", chauffeurId: "", dateDebut: "2026-09-04", dateFin: "2026-09-09", montantTotal: 1800, statut: "Terminée", notes: "Déplacement urbain" },
      { id: "LOC-011", clientId: "CLI-004", voitureId: "VOI-006", chauffeurId: "CHF-004", dateDebut: "2026-08-10", dateFin: "2026-08-17", montantTotal: 7980, statut: "Terminée", notes: "Séjour estival Tanger" },
      { id: "LOC-012", clientId: "CLI-006", voitureId: "VOI-007", chauffeurId: "", dateDebut: "2026-07-15", dateFin: "2026-07-22", montantTotal: 3360, statut: "Terminée", notes: "Location vacances" }
    ],

    factures: [
      { id: "FAC-001", numero: "FAC-2026-001", locationId: "LOC-004", clientId: "CLI-005", dateEmission: "2026-11-23", montantHT: 1400, tva: 280, montantTTC: 1680, statut: "Payée" },
      { id: "FAC-002", numero: "FAC-2026-002", locationId: "LOC-005", clientId: "CLI-004", dateEmission: "2026-11-08", montantHT: 3560, tva: 712, montantTTC: 4272, statut: "Payée" },
      { id: "FAC-003", numero: "FAC-2026-003", locationId: "LOC-001", clientId: "CLI-001", dateEmission: "2026-12-08", montantHT: 1980, tva: 396, montantTTC: 2376, statut: "En attente" },
      { id: "FAC-004", numero: "FAC-2026-004", locationId: "LOC-002", clientId: "CLI-003", dateEmission: "2026-12-09", montantHT: 3360, tva: 672, montantTTC: 4032, statut: "Payée" },
      { id: "FAC-005", numero: "FAC-2026-005", locationId: "LOC-003", clientId: "CLI-002", dateEmission: "2026-12-10", montantHT: 3650, tva: 730, montantTTC: 4380, statut: "En retard" },
      { id: "FAC-006", numero: "FAC-2026-006", locationId: "LOC-007", clientId: "CLI-003", dateEmission: "2026-10-18", montantHT: 7020, tva: 1404, montantTTC: 8424, statut: "Payée" },
      { id: "FAC-007", numero: "FAC-2026-007", locationId: "LOC-008", clientId: "CLI-001", dateEmission: "2026-10-08", montantHT: 2700, tva: 540, montantTTC: 3240, statut: "Payée" },
      { id: "FAC-008", numero: "FAC-2026-008", locationId: "LOC-009", clientId: "CLI-005", dateEmission: "2026-09-21", montantHT: 5530, tva: 1106, montantTTC: 6636, statut: "Payée" },
      { id: "FAC-009", numero: "FAC-2026-009", locationId: "LOC-010", clientId: "CLI-002", dateEmission: "2026-09-09", montantHT: 1800, tva: 360, montantTTC: 2160, statut: "Payée" },
      { id: "FAC-010", numero: "FAC-2026-010", locationId: "LOC-011", clientId: "CLI-004", dateEmission: "2026-08-17", montantHT: 7980, tva: 1596, montantTTC: 9576, statut: "Payée" },
      { id: "FAC-011", numero: "FAC-2026-011", locationId: "LOC-012", clientId: "CLI-006", dateEmission: "2026-07-22", montantHT: 3360, tva: 672, montantTTC: 4032, statut: "Payée" }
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
