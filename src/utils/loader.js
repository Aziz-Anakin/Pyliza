const { REST, Routes } = require('discord.js');
const { token } = require('../config/config');
const { chargerCommandes } = require('./commands');

const commands = chargerCommandes().map((commande) => commande.data.toJSON());

const rest = new REST().setToken(token);

// Enregistre les slash commands auprès de Discord via l'API.
async function deployCommands() {
  // Récupère l'ID de l'application directement à partir du token.
  const application = await rest.get(Routes.currentApplication());

  console.log(`Déploiement global de ${commands.length} commande(s)...`);
  await rest.put(Routes.applicationCommands(application.id), { body: commands });
  console.log('Commandes déployées avec succès.');
}

deployCommands().catch((error) => {
  // Sans ce catch, un échec de déploiement se terminait par un rejet non géré,
  // et le `npm run deploy && npm start` du Dockerfile enchaînait quand même.
  console.error('Échec du déploiement des commandes :', error.message);
  process.exit(1);
});
