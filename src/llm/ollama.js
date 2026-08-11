const {
  ollamaUrl,
  ollamaModel,
  ollamaTimeoutMs,
  historyMaxMessages,
  historyTtlMs,
} = require('../config/config');

// Ce qu'on dit au modèle pour qu'il joue le rôle de PyLiza.
const SYSTEM_PROMPT = `Tu es PyLiza, un assistant pédagogique spécialisé dans l'apprentissage de Python.
Tu réponds en français, de façon claire et concise.
Tu donnes des exemples de code quand c'est utile, entre balises \`\`\`python\`\`\`.
Tu n'abordes que des sujets liés à Python et à la programmation.
Si on te pose une question hors sujet, ramène poliment la conversation à Python.`;

// Un historique par salon : { messages: [...], derniereActivite: timestamp }.
// Le contexte est volontairement partagé entre les membres d'un salon, pour que
// le bot suive une discussion collective plutôt que des monologues isolés.
const histories = new Map();

// Sans ça la Map grossit indéfiniment sur un serveur actif : chaque salon utilisé
// une seule fois gardait son historique en mémoire jusqu'au redémarrage.
function purgerHistoriquesExpires() {
  const maintenant = Date.now();

  for (const [channelId, historique] of histories) {
    if (maintenant - historique.derniereActivite > historyTtlMs) {
      histories.delete(channelId);
    }
  }
}

function getHistory(channelId) {
  purgerHistoriquesExpires();

  let historique = histories.get(channelId);

  if (!historique) {
    historique = { messages: [], derniereActivite: Date.now() };
    histories.set(channelId, historique);
  }

  return historique;
}

// Envoie le message à Ollama et retourne la réponse.
async function ask(channelId, userMessage) {
  const historique = getHistory(channelId);

  // On envoie le system prompt, l'historique et le nouveau message.
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...historique.messages,
    { role: 'user', content: userMessage },
  ];

  // Sans timeout, un Ollama qui ne répond jamais laisse l'interaction pendre.
  const signal = AbortSignal.timeout(ollamaTimeoutMs);

  let response;
  try {
    response = await fetch(`${ollamaUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: ollamaModel, messages, stream: false }),
      signal,
    });
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw new Error(`Ollama n'a pas répondu en ${ollamaTimeoutMs / 1000} s.`);
    }
    throw new Error(`Ollama est injoignable sur ${ollamaUrl} (${error.message}).`);
  }

  if (!response.ok) {
    // Ollama renvoie 404 tant que le modèle n'a pas été tiré : on le dit explicitement.
    if (response.status === 404) {
      throw new Error(`Le modèle ${ollamaModel} n'est pas disponible (ollama pull ${ollamaModel}).`);
    }
    throw new Error(`Ollama a répondu avec le statut ${response.status}.`);
  }

  const donnees = await response.json();
  const reply = donnees?.message?.content;

  if (!reply) {
    throw new Error('Ollama a renvoyé une réponse vide.');
  }

  // On ajoute l'échange à l'historique du salon.
  historique.messages.push({ role: 'user', content: userMessage });
  historique.messages.push({ role: 'assistant', content: reply });
  historique.derniereActivite = Date.now();

  // On limite le nombre de messages pour ne pas surcharger le contexte.
  if (historique.messages.length > historyMaxMessages) {
    historique.messages.splice(0, historique.messages.length - historyMaxMessages);
  }

  return reply;
}

// Oublie le contexte d'un salon (utile pour repartir de zéro).
function reinitialiserHistorique(channelId) {
  return histories.delete(channelId);
}

module.exports = { ask, reinitialiserHistorique };
