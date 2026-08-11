const { ask } = require('../llm/ollama');
const { repondreMessageLong } = require('../utils/discord');

const PREFIXE = 'pyliza';

module.exports = {
  name: 'messageCreate',
  once: false,

  async execute(message) {
    if (message.author.bot) return;

    const content = message.content.trim();

    if (!content.toLowerCase().startsWith(PREFIXE)) return;

    // On retire le préfixe, et la ponctuation qui le suit souvent (« PyLiza, ... »).
    const prompt = content.slice(PREFIXE.length).replace(/^[\s,:!?-]+/, '').trim();

    if (!prompt) {
      await message.reply('Pose-moi une question après `PyLiza`.');
      return;
    }

    try {
      await message.channel.sendTyping();
      const reply = await ask(message.channel.id, prompt);
      await repondreMessageLong(message, reply);
    } catch (error) {
      console.error('Erreur messageCreate :', error);
      await message.reply("Je n'arrive pas à répondre pour le moment.");
    }
  },
};
