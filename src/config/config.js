require('dotenv').config();

const token = process.env.DISCORD_TOKEN;

// On échoue tôt et avec un message clair plutôt que de laisser discord.js
// planter avec une erreur d'authentification obscure au login.
if (!token) {
  console.error("DISCORD_TOKEN est absent. Copie .env.exemple vers .env et renseigne le token.");
  process.exit(1);
}

module.exports = {
  token,

  // Adresse d'Ollama, surchargeable via le .env.
  // On utilise 127.0.0.1 plutôt que localhost : sous Node, localhost peut se résoudre
  // en IPv6 (::1) alors qu'Ollama n'écoute qu'en IPv4, ce qui provoque ECONNREFUSED.
  ollamaUrl: process.env.OLLAMA_URL || 'http://127.0.0.1:11434',
  ollamaModel: process.env.OLLAMA_MODEL || 'phi3:mini',

  // Délai max d'une génération avant abandon (le defer Discord expire au bout de 15 min,
  // mais laisser un /ask pendre plusieurs minutes n'a aucun intérêt).
  ollamaTimeoutMs: Number(process.env.OLLAMA_TIMEOUT_MS) || 120000,

  // Nombre de messages (user + assistant) gardés dans l'historique d'un salon.
  historyMaxMessages: Number(process.env.HISTORY_MAX_MESSAGES) || 20,
  // Au-delà de ce délai sans activité, l'historique d'un salon est oublié.
  historyTtlMs: Number(process.env.HISTORY_TTL_MS) || 60 * 60 * 1000,

  // Temps laissé à l'utilisateur pour répondre à une question de quiz.
  quizAnswerTimeoutMs: Number(process.env.QUIZ_ANSWER_TIMEOUT_MS) || 30000,
};
