const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { creerEmbedLecon } = require('../utils/embed');
const { getLecon, sujetsLecons, versChoix } = require('../utils/data');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lesson')
    .setDescription('Affiche une leçon sur un sujet Python')
    .addStringOption((option) =>
      option
        .setName('sujet')
        .setDescription('Le sujet de la leçon')
        .setRequired(true)
        .addChoices(...versChoix(sujetsLecons()))
    ),

  async execute(interaction) {
    const sujet = interaction.options.getString('sujet');
    const lecon = getLecon(sujet);

    if (!lecon) {
      await interaction.reply({
        content: 'Cette leçon est introuvable.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await interaction.reply({ embeds: [creerEmbedLecon(lecon)] });
  },
};
