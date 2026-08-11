const { MessageFlags } = require('discord.js');
const { repondreQuelQueSoitLEtat } = require('../utils/discord');
const { trouverParId } = require('../utils/quizSession');
const { PREFIXE_BOUTON_ARRET } = require('../commands/quiz');

// Gère les clics sur le bouton « Arrêter le quiz ».
async function gererBoutonArretQuiz(interaction) {
  const id = interaction.customId.slice(PREFIXE_BOUTON_ARRET.length);
  const session = trouverParId(id);

  if (!session) {
    await interaction.reply({
      content: "Ce quiz n'est plus en cours.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  // Seul le propriétaire du quiz peut l'arrêter.
  if (session.userId !== interaction.user.id) {
    await interaction.reply({
      content: "Ce quiz n'est pas le tien.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  session.arreter();

  await interaction.reply({
    content: 'Quiz arrêté.',
    flags: MessageFlags.Ephemeral,
  });
}

module.exports = {
  name: 'interactionCreate',
  once: false,

  // Se déclenche à chaque interaction : slash command ou clic sur un composant.
  async execute(interaction, client) {
    try {
      if (interaction.isButton()) {
        if (interaction.customId.startsWith(PREFIXE_BOUTON_ARRET)) {
          await gererBoutonArretQuiz(interaction);
        }
        return;
      }

      if (!interaction.isChatInputCommand()) return;

      // Recherche la commande dans la collection par son nom.
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      await command.execute(interaction);
    } catch (error) {
      console.error(`Erreur sur l'interaction ${interaction.commandName ?? interaction.customId} :`, error);

      // La commande a pu faire deferReply ou déjà répondre : un reply() sec
      // échouerait ici et masquerait l'erreur d'origine.
      await repondreQuelQueSoitLEtat(interaction, 'Une erreur est survenue.');
    }
  },
};
