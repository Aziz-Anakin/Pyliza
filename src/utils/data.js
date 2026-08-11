const fs = require('fs');
const path = require('path');

const DOSSIER_DATA = path.join(__dirname, '..', 'data');

// On charge tout au démarrage : ça évite le cache de require() (qui rendait
// impossible la modification d'un JSON sans redémarrer) et ça permet de
// construire la liste des sujets dynamiquement pour les slash commands.
function chargerDossier(nom) {
  const dossier = path.join(DOSSIER_DATA, nom);
  const contenus = new Map();

  if (!fs.existsSync(dossier)) {
    console.warn(`Dossier de données introuvable : ${dossier}`);
    return contenus;
  }

  for (const fichier of fs.readdirSync(dossier)) {
    if (!fichier.endsWith('.json')) continue;

    const sujet = path.basename(fichier, '.json');

    try {
      const brut = fs.readFileSync(path.join(dossier, fichier), 'utf8');
      contenus.set(sujet, JSON.parse(brut));
    } catch (error) {
      // Un JSON cassé ne doit pas empêcher le bot de démarrer.
      console.error(`Impossible de charger ${nom}/${fichier} :`, error.message);
    }
  }

  return contenus;
}

const lecons = chargerDossier('lessons');
const quiz = chargerDossier('quiz');

function getLecon(sujet) {
  return lecons.get(sujet) || null;
}

function getQuiz(sujet) {
  const donnees = quiz.get(sujet);

  // Un quiz sans question exploitable est traité comme absent.
  if (!donnees || !Array.isArray(donnees.questions) || donnees.questions.length === 0) {
    return null;
  }

  return donnees;
}

// Liste des sujets utilisée pour générer les choix des slash commands.
function sujetsLecons() {
  return [...lecons.keys()].sort();
}

function sujetsQuiz() {
  return [...quiz.keys()].sort();
}

// Discord limite une option de slash command à 25 choix.
function versChoix(sujets) {
  return sujets.slice(0, 25).map((sujet) => ({ name: sujet, value: sujet }));
}

module.exports = { getLecon, getQuiz, sujetsLecons, sujetsQuiz, versChoix };
