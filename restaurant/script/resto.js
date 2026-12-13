
// MENU 


const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const navigationItems = document.querySelectorAll(".nav-link");

menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Ouvrir le menu" : "Fermer le menu"
    );

    navLinks.classList.toggle("open");
});

navigationItems.forEach((link) => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Ouvrir le menu");
    });
});



//  ELEMENTS DU FORMULAIRE


const reservationForm = document.getElementById("reservation-form");

const nameInput = document.getElementById("customer-name");
const dateInput = document.getElementById("reservation-date");
const guestsInput = document.getElementById("guests");

const formFeedback = document.getElementById("form-feedback");
const reservationList = document.getElementById("reservation-list");


// LOCAL STORAGE


// Récupérer les réservations enregistrées
let reservations = JSON.parse(
    localStorage.getItem("dar-reservations") || "[]"
);

// Sauvegarder les réservations
function saveReservations() {
    localStorage.setItem(
        "dar-reservations",
        JSON.stringify(reservations)
    );
}



//  DATE MINIMALE


const now = new Date();

const today = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

dateInput.min = today;



//  AFFICHER L'HISTORIQUE


function displayReservations() {

    reservationList.replaceChildren();

    if (reservations.length === 0) {
        const message = document.createElement("p");

        message.className = "empty-history";
        message.textContent = "Aucune réservation pour le moment.";

        reservationList.appendChild(message);
        return;
    }

    reservations.forEach((reservation) => {

        const item = document.createElement("div");
        item.className = "reservation-item";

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

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-reservation";
        deleteButton.textContent = "Supprimer";

        deleteButton.addEventListener("click", () => {
            deleteReservation(reservation.id);
        });

        item.appendChild(information);
        item.appendChild(deleteButton);

        reservationList.appendChild(item);
    });
}



//  SUPPRIMER UNE RESERVATION

function deleteReservation(id) {

    const confirmation = confirm(
        "Voulez-vous vraiment supprimer cette réservation ?"
    );

    if (confirmation) {

        reservations = reservations.filter(
            (reservation) => reservation.id !== id
        );

        saveReservations();
        displayReservations();
    }
}


/
//  VALIDER LE FORMULAIRE


function showError(field, errorId, message) {

    document.getElementById(errorId).textContent = message;

    field.classList.toggle("input-error", message !== "");

    field.setAttribute("aria-invalid", String(message !== ""));
}

reservationForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const customerName = nameInput.value.trim();
    const reservationDate = dateInput.value;
    const numberOfGuests = Number(guestsInput.value);

    let isValid = true;

    // Vérifier le nom
    if (customerName.length < 2) {
        showError(
            nameInput,
            "name-error",
            "Saisissez un nom d'au moins 2 caractères."
        );
        isValid = false;
    } else {
        showError(nameInput, "name-error", "");
    }

    // Vérifier la date
    if (reservationDate === "") {
        showError(dateInput, "date-error", "Choisissez une date.");
        isValid = false;

    } else if (reservationDate < today) {
        showError(
            dateInput,
            "date-error",
            "La date ne peut pas être dans le passé."
        );
        isValid = false;

    } else {
        showError(dateInput, "date-error", "");
    }

    // Vérifier le nombre de personnes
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
        showError(guestsInput, "guests-error", "");
    }

    // Si le formulaire est invalide
    if (!isValid) {
        formFeedback.textContent =
            "Veuillez corriger les champs indiqués.";
        return;
    }

    // Créer une nouvelle réservation
    const newReservation = {
        id: Date.now(),
        name: customerName,
        date: reservationDate,
        guests: numberOfGuests
    };

    // Ajouter la réservation au tableau
    reservations.push(newReservation);

    // Enregistrer dans localStorage
    saveReservations();

    // Actualiser l'historique
    displayReservations();

    // Message de confirmation
    formFeedback.textContent =
        "Votre réservation a été enregistrée avec succès !";

    // Réinitialiser le formulaire
    reservationForm.reset();

    dateInput.min = today;
});



//  AFFICHER LES RESERVATIONS AU CHARGEMENT


displayReservations();

