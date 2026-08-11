const fs = require('fs');
const path = require('path');

const DOSSIER_COMMANDES = path.join(__dirname, '..', 'commands');

// Chargement des commandes, partagé entre index.js (exécution) et loader.js
// (déploiement) pour que les deux voient exactement la même liste.
function chargerCommandes() {
  const commandes = [];

  for (const fichier of fs.readdirSync(DOSSIER_COMMANDES)) {
    if (!fichier.endsWith('.js')) continue;

    const commande = require(path.join(DOSSIER_COMMANDES, fichier));

    if (!commande.data || typeof commande.execute !== 'function') {
      console.warn(`${fichier} ignoré : il lui manque "data" ou "execute".`);
      continue;
    }

    commandes.push(commande);
  }

  return commandes;
}

module.exports = { chargerCommandes };
