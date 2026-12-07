const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");

const bienvenue = document.querySelector("#bienvenue");
const formulaire = document.querySelector("#form-tache");
const nouvelleTache = document.querySelector("#nouvelle-tache");
const message = document.querySelector("#message");
const chargement = document.querySelector("#chargement");
const liste = document.querySelector("#liste");
const compteur = document.querySelector("#compteur");
const filtres = document.querySelectorAll(".filtre");
const progression = document.querySelector("#progression");
const pourcentage = document.querySelector("#pourcentage");
const supprimer = document.querySelector("#supprimer-terminees");
const deconnexion = document.querySelector("#deconnexion");

let taches = [];
let filtreActuel = "toutes";
let minuteur;

if (!username || username.trim() === "") {
    window.location.href = "login.html";
} else {
    bienvenue.textContent = `Bienvenue, ${username} !`;
}

function afficherMessage(texte, erreur = false) {
    clearTimeout(minuteur);

    message.textContent = texte;
    message.classList.toggle("erreur", erreur);

    if (!erreur) {
        minuteur = setTimeout(() => {
            message.textContent = "";
        }, 2000);
    }
}

async function chargerTaches() {
    try {
        const reponse = await fetch("data/taches.json");

        if (!reponse.ok) {
            throw new Error("Erreur de chargement");
        }

        taches = await reponse.json();

        afficherTaches();

    } catch (erreur) {
        afficherMessage(
            "Impossible de charger les tâches.",
            true
        );

    } finally {
        chargement.hidden = true;
    }
}

function afficherTaches() {
    liste.innerHTML = "";

    const tachesFiltrees = taches.filter(tache => {
        if (filtreActuel === "afaire") {
            return !tache.terminee;
        }

        if (filtreActuel === "terminees") {
            return tache.terminee;
        }

        return true;
    });

    tachesFiltrees.forEach(tache => {
        const li = document.createElement("li");
        const caseACocher = document.createElement("input");
        const span = document.createElement("span");

        caseACocher.type = "checkbox";
        caseACocher.checked = tache.terminee;
        caseACocher.dataset.index = taches.indexOf(tache);
        caseACocher.setAttribute("aria-label", tache.texte);

        span.textContent = tache.texte;

        if (tache.terminee) {
            li.classList.add("terminee");
        }

        li.appendChild(caseACocher);
        li.appendChild(span);

        liste.appendChild(li);
    });

    if (tachesFiltrees.length === 0) {
        const li = document.createElement("li");

        li.textContent = "Aucune tâche à afficher.";
        li.classList.add("vide");

        liste.appendChild(li);
    }

    compterTaches();
}

formulaire.addEventListener("submit", e => {
    e.preventDefault();

    const texte = nouvelleTache.value.trim();

    if (texte === "") {
        return;
    }

    const existe = taches.find(tache =>
        tache.texte.toUpperCase() === texte.toUpperCase()
    );

    if (existe) {
        afficherMessage("Cette tâche existe déjà.", true);
        return;
    }

    taches.push({
        texte: texte,
        terminee: false
    });

    nouvelleTache.value = "";

    afficherTaches();

    afficherMessage("Tâche ajoutée ✔");
});

liste.addEventListener("change", e => {
    if (e.target.type === "checkbox") {
        const index = Number(e.target.dataset.index);

        taches[index].terminee = e.target.checked;

        afficherTaches();
    }
});

function compterTaches() {
    const nbTerminees = taches.reduce((total, tache) =>
        total + (tache.terminee ? 1 : 0), 0
    );

    compteur.textContent =
        `${nbTerminees} tâche(s) terminée(s) sur ${taches.length}`;

    const taux = taches.length === 0
        ? 0
        : Math.round(nbTerminees / taches.length * 100);

    progression.style.width = `${taux}%`;
    pourcentage.textContent = `${taux}%`;
}

filtres.forEach(bouton => {
    bouton.addEventListener("click", () => {
        filtreActuel = bouton.dataset.filtre;

        filtres.forEach(filtre => {
            filtre.classList.remove("actif");
        });

        bouton.classList.add("actif");

        afficherTaches();
    });
});

supprimer.addEventListener("click", () => {
    taches = taches.filter(tache => !tache.terminee);

    afficherTaches();

    afficherMessage("Tâches terminées supprimées ✔");
});

deconnexion.addEventListener("click", e => {
    e.preventDefault();

    bienvenue.textContent = `À bientôt, ${username} !`;

    setTimeout(() => {
        window.location.href = "login.html";
    }, 1000);
});

if (username && username.trim() !== "") {
    chargerTaches();
}