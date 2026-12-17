"use strict";

const SCORE_MAX = 5;
const CHOIX = ["pierre", "feuille", "ciseaux"];
// Chaque clé bat la valeur associée
const BAT = { pierre: "ciseaux", feuille: "pierre", ciseaux: "feuille" };

const boutons = document.querySelectorAll("[data-choix]");
const resultat = document.querySelector("#resultat");
const affichageJoueur = document.querySelector("#score-joueur");
const affichageOrdi = document.querySelector("#score-ordi");
const historique = document.querySelector("#historique");
const boutonReinitialiser = document.querySelector("#reinitialiser");
let scoreJoueur = 0;
let scoreOrdi = 0;

// L'ordinateur tire un élément au hasard dans le tableau
function choixOrdinateur() {
  const index = Math.floor(Math.random() * CHOIX.length);
  return CHOIX[index];
}

// Retourne "egalite", "gagne" ou "perdu"
function comparer(joueur, ordi) {
  if (joueur === ordi) {
    return "egalite";
  }
  return BAT[joueur] === ordi ? "gagne" : "perdu";
}

// Affiche un message et relance l'animation
function afficherResultat(message, etat) {
  resultat.textContent = message;
  resultat.className = `resultat ${etat}`;
  void resultat.offsetWidth; // force le navigateur à redémarrer l'animation
  resultat.classList.add("animation");
}

function jouer(joueur) {
  const ordi = choixOrdinateur();
  const etat = comparer(joueur, ordi);
  const phrases = { gagne: "Gagné !", perdu: "Perdu !", egalite: "Égalité !" };
  let message = `${phrases[etat]} Vous : ${joueur}, ordinateur : ${ordi}.`;

  if (etat === "gagne") {
    scoreJoueur++;
  } else if (etat === "perdu") {
    scoreOrdi++;
  }
  affichageJoueur.textContent = scoreJoueur;
  affichageOrdi.textContent = scoreOrdi;

  // La manche la plus récente apparaît en haut de la liste
  const manche = document.createElement("li");
  manche.textContent = message;
  historique.prepend(manche);

  // Fin de partie : on bloque les boutons de choix
  if (scoreJoueur === SCORE_MAX || scoreOrdi === SCORE_MAX) {
    const vainqueur = scoreJoueur === SCORE_MAX ? "Vous remportez" : "L'ordinateur remporte";
    message = `${vainqueur} la partie ! Cliquez sur « Rejouer ».`;
    boutons.forEach((bouton) => (bouton.disabled = true));
    boutonReinitialiser.textContent = "Rejouer";
  }

  afficherResultat(message, etat);
}

function reinitialiser() {
  scoreJoueur = 0;
  scoreOrdi = 0;
  affichageJoueur.textContent = 0;
  affichageOrdi.textContent = 0;
  historique.replaceChildren();
  boutons.forEach((bouton) => (bouton.disabled = false));
  boutonReinitialiser.textContent = "Réinitialiser";
  afficherResultat("À vous de jouer !", "egalite");
}

boutons.forEach((bouton) => {
  bouton.addEventListener("click", () => jouer(bouton.dataset.choix));
});
boutonReinitialiser.addEventListener("click", reinitialiser);
