
// =========================================
// 1. MENU MOBILE
// =========================================

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

const navigationItems = document.querySelectorAll(".nav-link");

// Ouvrir et fermer le menu

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

        const isOpen =
            menuToggle.getAttribute("aria-expanded") === "true";

        menuToggle.setAttribute(
            "aria-expanded",
            String(!isOpen)
        );

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Ouvrir le menu" : "Fermer le menu"
        );

        navLinks.classList.toggle("open");

    });


    // Fermer le menu après avoir cliqué sur un lien

    navigationItems.forEach((link) => {

        link.addEventListener("click", () => {

            navLinks.classList.remove("open");

            menuToggle.setAttribute("aria-expanded", "false");

            menuToggle.setAttribute(
                "aria-label",
                "Ouvrir le menu"
            );

        });

    });


    // Fermer le menu avec la touche Escape

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {

            navLinks.classList.remove("open");

            menuToggle.setAttribute("aria-expanded", "false");

            menuToggle.setAttribute(
                "aria-label",
                "Ouvrir le menu"
            );

        }

    });

}


// =========================================
// 2. ELEMENTS DU FORMULAIRE
// =========================================

const reservationForm =
    document.getElementById("reservation-form");

const nameInput =
    document.getElementById("customer-name");

const dateInput =
    document.getElementById("reservation-date");

const guestsInput =
    document.getElementById("guests");

const formFeedback =
    document.getElementById("form-feedback");

const reservationList =
    document.getElementById("reservation-list");


// =========================================
// 3. LOCAL STORAGE
// =========================================

// Récupérer les réservations enregistrées

let reservations = [];

try {

    const savedReservations = JSON.parse(
        localStorage.getItem("dar-reservations") || "[]"
    );

    if (Array.isArray(savedReservations)) {

        reservations = savedReservations.filter((reservation) => {

            return (
                reservation &&
                Number.isFinite(reservation.id) &&
                typeof reservation.name === "string" &&
                typeof reservation.date === "string" &&
                Number.isInteger(reservation.guests)
            );

        });

    }

} catch (error) {

    reservations = [];

}


// Sauvegarder les réservations

function saveReservations() {

    try {

        localStorage.setItem(
            "dar-reservations",
            JSON.stringify(reservations)
        );

        return true;

    } catch (error) {

        console.error(
            "Erreur lors de la sauvegarde des réservations :",
            error
        );

        return false;

    }

}


// =========================================
// 4. DATE MINIMALE
// =========================================

// Obtenir la date actuelle au format YYYY-MM-DD

function getTodayDate() {

    const now = new Date();

    const today = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    );

    return today.toISOString().split("T")[0];

}


// Définir la date minimale

if (dateInput) {

    dateInput.min = getTodayDate();

}


// =========================================
// 5. AFFICHER L'HISTORIQUE
// =========================================

function displayReservations() {

    if (!reservationList) return;

    // Vider la liste avant de la remplir

    reservationList.replaceChildren();


    // Vérifier si l'historique est vide

    if (reservations.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-history";

        message.textContent =
            "Aucune réservation pour le moment.";

        reservationList.appendChild(message);

        return;

    }


    // Afficher chaque réservation

    reservations.forEach((reservation) => {

        const item = document.createElement("div");

        item.className = "reservation-item";


        // Informations de réservation

        const information = document.createElement("div");

        const name = document.createElement("strong");

        name.textContent = reservation.name;


        const date = document.createElement("p");

        date.textContent = "Date : " + reservation.date;


        const guests = document.createElement("p");

        guests.textContent =
            "Nombre de personnes : " + reservation.guests;


        information.appendChild(name);

        information.appendChild(date);

        information.appendChild(guests);


        // Bouton supprimer

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.className = "delete-reservation";

        deleteButton.textContent = "Supprimer";

        deleteButton.setAttribute(
            "aria-label",
            "Supprimer la réservation de " + reservation.name
        );


        deleteButton.addEventListener("click", () => {

            deleteReservation(reservation.id);

        });


        // Ajouter les éléments à la réservation

        item.appendChild(information);

        item.appendChild(deleteButton);

        reservationList.appendChild(item);

    });

}


// =========================================
// 6. SUPPRIMER UNE RESERVATION
// =========================================

function deleteReservation(id) {

    const confirmation = confirm(
        "Voulez-vous vraiment supprimer cette réservation ?"
    );


    if (confirmation) {

        // Garder les réservations qui ont un autre ID

        reservations = reservations.filter(
            (reservation) => reservation.id !== id
        );


        // Sauvegarder et actualiser

        saveReservations();

        displayReservations();

    }

}


// =========================================
// 7. AFFICHER LES ERREURS
// =========================================

function showError(field, errorId, message) {

    const errorElement =
        document.getElementById(errorId);


    if (!field || !errorElement) return;


    errorElement.textContent = message;

    field.classList.toggle(
        "input-error",
        message !== ""
    );

    field.setAttribute(
        "aria-invalid",
        String(message !== "")
    );

}


// =========================================
// 8. VALIDATION DU FORMULAIRE
// =========================================

if (reservationForm) {

    reservationForm.addEventListener("submit", (event) => {

        // Empêcher le rechargement de la page

        event.preventDefault();


        // Récupérer les valeurs

        const customerName = nameInput.value.trim();

        const reservationDate = dateInput.value;

        const numberOfGuests = Number(guestsInput.value);


        let isValid = true;


        // ---------------------------------
        // Vérifier le nom
        // ---------------------------------

        if (customerName.length < 2) {

            showError(
                nameInput,
                "name-error",
                "Saisissez un nom d'au moins 2 caractères."
            );

            isValid = false;

        } else {

            showError(
                nameInput,
                "name-error",
                ""
            );

        }


        // ---------------------------------
        // Vérifier la date
        // ---------------------------------

        if (reservationDate === "") {

            showError(
                dateInput,
                "date-error",
                "Choisissez une date."
            );

            isValid = false;

        } else if (reservationDate < getTodayDate()) {

            showError(
                dateInput,
                "date-error",
                "La date ne peut pas être dans le passé."
            );

            isValid = false;

        } else {

            showError(
                dateInput,
                "date-error",
                ""
            );

        }


        // ---------------------------------
        // Vérifier le nombre de personnes
        // ---------------------------------

        if (
            !Number.isInteger(numberOfGuests) ||
            numberOfGuests < 1 ||
            numberOfGuests > 8
        ) {

            showError(
                guestsInput,
                "guests-error",
                "Choisissez entre 1 et 8 personnes."
            );

            isValid = false;

        } else {

            showError(
                guestsInput,
                "guests-error",
                ""
            );

        }


        // ---------------------------------
        // Si le formulaire est invalide
        // ---------------------------------

        if (!isValid) {

            formFeedback.textContent =
                "Veuillez corriger les champs indiqués.";

            return;

        }


        // ---------------------------------
        // Créer une nouvelle réservation
        // ---------------------------------

        const newReservation = {

            id: Date.now(),

            name: customerName,

            date: reservationDate,

            guests: numberOfGuests

        };


        // Ajouter la réservation au tableau

        reservations.push(newReservation);


        // Enregistrer dans localStorage

        const isSaved = saveReservations();


        // Actualiser l'historique

        displayReservations();


        // Afficher le message de confirmation

        if (isSaved) {

            formFeedback.textContent =
                "Votre réservation a été enregistrée avec succès !";

            // Réinitialiser le formulaire

            reservationForm.reset();

            // Conserver la date minimale

            dateInput.min = getTodayDate();

        } else {

            // Annuler l'ajout si la sauvegarde échoue

            reservations.pop();

            displayReservations();

            formFeedback.textContent =
                "Erreur : impossible d'enregistrer la réservation.";

        }

    });

}


// =========================================
// 9. AFFICHER LES RESERVATIONS AU CHARGEMENT
// =========================================

displayReservations();
