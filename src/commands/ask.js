const { SlashCommandBuilder } = require('discord.js');
const { ask } = require('../llm/ollama');
const { repondreTexteLong } = require('../utils/discord');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ask')
    .setDescription('Pose une question sur Python à PyLiza')
    .addStringOption((option) =>
      option.setName('question').setDescription('La question à poser').setRequired(true)
    ),

  async execute(interaction) {
    const question = interaction.options.getString('question');

    // La génération dépasse largement les 3 s d'une réponse immédiate.
    await interaction.deferReply();

    try {
      const reply = await ask(interaction.channelId, question);
      // Les réponses du modèle dépassent souvent les 2000 caractères autorisés par Discord.
      await repondreTexteLong(interaction, reply);
    } catch (error) {
      console.error('Erreur /ask :', error);
      await interaction.editReply(`Erreur lors de la communication avec Ollama : ${error.message}`);
    }
  },
};
