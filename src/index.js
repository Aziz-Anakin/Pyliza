const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { token } = require('./config/config');
const { chargerCommandes } = require('./utils/commands');

// Création du client Discord avec les permissions nécessaires.
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// Collection qui stocke toutes les commandes du bot.
client.commands = new Collection();

for (const command of chargerCommandes()) {
  client.commands.set(command.data.name, command);
}

// Lecture du dossier events et enregistrement de chaque event sur le client.
const eventsPath = path.join(__dirname, 'events');

if (fs.existsSync(eventsPath)) {
  const eventFiles = fs.readdirSync(eventsPath).filter((file) => file.endsWith('.js'));

  for (const file of eventFiles) {
    const event = require(path.join(eventsPath, file));

    // once: true = l'event se déclenche une seule fois (ex: ready).
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
  }
}

// Une erreur non gérée dans un handler ne doit pas tuer le process silencieusement.
client.on('error', (error) => console.error('Erreur du client Discord :', error));
process.on('unhandledRejection', (error) => console.error('Rejet non géré :', error));

// Arrêt propre : sans ça, la connexion gateway reste ouverte le temps du timeout.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    console.log(`\n${signal} reçu, déconnexion...`);
    client.destroy();
    process.exit(0);
  });
}

client.login(token);
