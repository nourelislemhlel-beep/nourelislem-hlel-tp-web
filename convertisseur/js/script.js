"use strict";

/* ==========================================================
   Convertisseur d'unités et de devises
   Principe : chaque valeur est d'abord convertie vers une
   unité de base (mètre, kilogramme, kelvin, dinar), puis de
   cette unité de base vers l'unité d'arrivée.
   ========================================================== */

/** Crée une unité proportionnelle à l'unité de base (facteur multiplicatif). */
function uniteProportionnelle(nom, facteur) {
  return {
    nom: nom,
    versBase: (valeur) => valeur * facteur,
    depuisBase: (base) => base / facteur
  };
}

/* ---------- Données ---------- */

/** Taux indicatifs : 1 unité = X dinars tunisiens (TND). À modifier au besoin. */
const TAUX_TND = {
  TND: 1,
  EUR: 3.35,
  USD: 2.95,
  GBP: 3.85
};

const CATEGORIES = {
  longueur: {
    label: "Longueur",
    unites: {
      km: uniteProportionnelle("Kilomètre (km)", 1000),
      m: uniteProportionnelle("Mètre (m)", 1),
      cm: uniteProportionnelle("Centimètre (cm)", 0.01),
      mm: uniteProportionnelle("Millimètre (mm)", 0.001),
      mi: uniteProportionnelle("Mile (mi)", 1609.344),
      ft: uniteProportionnelle("Pied (ft)", 0.3048),
      in: uniteProportionnelle("Pouce (in)", 0.0254)
    },
    depart: "km",
    arrivee: "m"
  },

  masse: {
    label: "Masse",
    unites: {
      t: uniteProportionnelle("Tonne (t)", 1000),
      kg: uniteProportionnelle("Kilogramme (kg)", 1),
      g: uniteProportionnelle("Gramme (g)", 0.001),
      mg: uniteProportionnelle("Milligramme (mg)", 0.000001),
      lb: uniteProportionnelle("Livre (lb)", 0.45359237),
      oz: uniteProportionnelle("Once (oz)", 0.028349523125)
    },
    depart: "kg",
    arrivee: "lb"
  },

  temperature: {
    label: "Température",
    // L'unité de base est le kelvin
    unites: {
      C: {
        nom: "Celsius (°C)",
        versBase: (v) => v + 273.15,
        depuisBase: (k) => k - 273.15
      },
      F: {
        nom: "Fahrenheit (°F)",
        versBase: (v) => ((v - 32) * 5) / 9 + 273.15,
        depuisBase: (k) => ((k - 273.15) * 9) / 5 + 32
      },
      K: {
        nom: "Kelvin (K)",
        versBase: (v) => v,
        depuisBase: (k) => k
      }
    },
    depart: "C",
    arrivee: "F",
    // Le zéro absolu (0 K) est le minimum possible
    minBase: 0,
    messageMin: "Cette température est inférieure au zéro absolu (−273,15 °C)."
  },

  devise: {
    label: "Devise",
    unites: {
      TND: uniteProportionnelle("Dinar tunisien (TND)", TAUX_TND.TND),
      EUR: uniteProportionnelle("Euro (EUR)", TAUX_TND.EUR),
      USD: uniteProportionnelle("Dollar américain (USD)", TAUX_TND.USD),
      GBP: uniteProportionnelle("Livre sterling (GBP)", TAUX_TND.GBP)
    },
    depart: "EUR",
    arrivee: "TND",
    note: "Taux indicatifs saisis dans le code (objet TAUX_TND), non mis à jour en temps réel."
  }
};

/* ---------- Éléments du DOM ---------- */

const formulaire = document.getElementById("formulaire");
const conteneurCategories = document.getElementById("categories");
const champValeur = document.getElementById("valeur");
const selectDepart = document.getElementById("unite-depart");
const selectArrivee = document.getElementById("unite-arrivee");
const boutonInverser = document.getElementById("inverser");
const zoneErreur = document.getElementById("erreur");
const zoneResultat = document.getElementById("resultat-valeur");
const zoneDetail = document.getElementById("resultat-detail");
const zoneNote = document.getElementById("note");

let categorieCourante = "longueur";

/* ---------- Mise en forme ---------- */

const formatNombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 6 });

/** Arrondit et formate un nombre de façon lisible (notation scientifique si extrême). */
function formaterNombre(nombre) {
  const absolu = Math.abs(nombre);
  if (absolu !== 0 && (absolu < 1e-6 || absolu >= 1e15)) {
    return nombre.toExponential(4).replace(".", ",");
  }
  const texte = formatNombre.format(nombre);
  // Évite l'affichage « -0 » après arrondi
  return texte === "-0" ? "0" : texte;
}

/* ---------- Construction de l'interface ---------- */

/** Génère les boutons radio des catégories. */
function creerCategories() {
  Object.keys(CATEGORIES).forEach((cle) => {
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "categorie";
    radio.id = "categorie-" + cle;
    radio.value = cle;
    radio.checked = cle === categorieCourante;

    const etiquette = document.createElement("label");
    etiquette.htmlFor = radio.id;
    etiquette.textContent = CATEGORIES[cle].label;

    conteneurCategories.append(radio, etiquette);
  });
}

/** Remplit un <select> avec les unités de la catégorie courante. */
function remplirSelect(select, unites, valeurChoisie) {
  select.innerHTML = "";
  Object.keys(unites).forEach((code) => {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = unites[code].nom;
    select.append(option);
  });
  select.value = valeurChoisie;
}

/** Charge une catégorie : unités par défaut puis conversion. */
function chargerCategorie(cle) {
  categorieCourante = cle;
  const categorie = CATEGORIES[cle];
  remplirSelect(selectDepart, categorie.unites, categorie.depart);
  remplirSelect(selectArrivee, categorie.unites, categorie.arrivee);
  zoneNote.textContent = categorie.note || "";
  convertir();
}

/* ---------- Conversion ---------- */

/** Affiche un message d'erreur et vide le résultat. */
function afficherErreur(message) {
  zoneErreur.textContent = message;
  champValeur.setAttribute("aria-invalid", "true");
  zoneResultat.textContent = "—";
  zoneDetail.textContent = "";
}

/** Efface l'erreur affichée. */
function effacerErreur() {
  zoneErreur.textContent = "";
  champValeur.removeAttribute("aria-invalid");
}

/**
 * Lit la valeur saisie.
 * Retourne un nombre, ou null si la saisie est vide ou non numérique.
 */
function lireValeur() {
  const texte = champValeur.value.trim().replace(/\s/g, "").replace(",", ".");
  if (texte === "") {
    afficherErreur("Saisissez une valeur à convertir.");
    return null;
  }
  const nombre = Number(texte);
  if (!Number.isFinite(nombre)) {
    afficherErreur("« " + champValeur.value.trim() + " » n’est pas un nombre valide.");
    return null;
  }
  return nombre;
}

/** Effectue la conversion et met à jour l'affichage. */
function convertir() {
  const valeur = lireValeur();
  if (valeur === null) {
    return;
  }

  const categorie = CATEGORIES[categorieCourante];
  const depart = categorie.unites[selectDepart.value];
  const arrivee = categorie.unites[selectArrivee.value];

  const base = depart.versBase(valeur);

  // Vérification du minimum physique (zéro absolu pour les températures)
  if (categorie.minBase !== undefined && base < categorie.minBase - 1e-9) {
    afficherErreur(categorie.messageMin);
    return;
  }

  const resultat = arrivee.depuisBase(Math.max(base, categorie.minBase ?? base));

  effacerErreur();
  zoneResultat.textContent = formaterNombre(resultat) + " " + selectArrivee.value;
  zoneDetail.textContent =
    formaterNombre(valeur) + " " + selectDepart.value + " = " +
    formaterNombre(resultat) + " " + selectArrivee.value;
}

/** Échange l'unité de départ et l'unité d'arrivée. */
function inverserUnites() {
  const ancienDepart = selectDepart.value;
  selectDepart.value = selectArrivee.value;
  selectArrivee.value = ancienDepart;
  convertir();
}

/* ---------- Événements ---------- */

conteneurCategories.addEventListener("change", (evenement) => {
  if (evenement.target.name === "categorie") {
    chargerCategorie(evenement.target.value);
  }
});

champValeur.addEventListener("input", convertir);
selectDepart.addEventListener("change", convertir);
selectArrivee.addEventListener("change", convertir);
boutonInverser.addEventListener("click", inverserUnites);

// Empêche le rechargement de la page si l'utilisateur appuie sur Entrée
formulaire.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  convertir();
});

/* ---------- Démarrage ---------- */

creerCategories();
chargerCategorie(categorieCourante);
