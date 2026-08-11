const { EmbedBuilder } = require('discord.js');
const { tronquer } = require('./discord');
const { quizAnswerTimeoutMs } = require('../config/config');

// Discord refuse un embed de plus de 25 champs.
const MAX_CHAMPS = 25;

// Crée un embed pour afficher une leçon complète.
function creerEmbedLecon(lecon) {
  const embed = new EmbedBuilder()
    .setTitle(lecon.title)
    .setColor(0x3498db)
    .setFooter({ text: `Durée estimée : ${lecon.estimatedMinutes} min` });

  const sections = (lecon.sections || []).slice(0, MAX_CHAMPS - 1);

  // Ajoute chaque section de la leçon comme un champ.
  for (const section of sections) {
    let valeur = section.content;

    // Si la section a des exemples de code, on les affiche en bloc Python.
    if (section.examples && section.examples.length > 0) {
      valeur += '\n```python\n' + section.examples.join('\n') + '\n```';
    }

    // Un champ dépassant 1024 caractères fait rejeter tout l'embed par l'API.
    embed.addFields({ name: tronquer(section.title, 256), value: tronquer(valeur) });
  }

  embed.addFields({ name: 'Résumé', value: tronquer(lecon.summary) });

  return embed;
}

// Crée un embed pour afficher une question de quiz.
function creerEmbedQuestion(question, numero, total) {
  return new EmbedBuilder()
    .setTitle(`Question ${numero}/${total}`)
    .setDescription(tronquer(question.question, 4096))
    .setColor(0xe67e22)
    .setFooter({ text: `Tu as ${quizAnswerTimeoutMs / 1000} secondes pour répondre` });
}

// Crée un embed pour afficher si la réponse était correcte ou non.
function creerEmbedResultat(correct, explication) {
  return new EmbedBuilder()
    .setTitle(correct ? 'Bonne réponse !' : 'Mauvaise réponse')
    .setDescription(tronquer(explication, 4096))
    .setColor(correct ? 0x2ecc71 : 0xe74c3c);
}

// Crée un embed pour afficher le score final du quiz.
function creerEmbedScore(score, total) {
  const pourcentage = total === 0 ? 0 : Math.round((score / total) * 100);

  return new EmbedBuilder()
    .setTitle('Quiz terminé !')
    .setDescription(`Tu as obtenu **${score}/${total}** (${pourcentage} %)`)
    .setColor(pourcentage >= 70 ? 0x2ecc71 : 0xe67e22);
}

module.exports = { creerEmbedLecon, creerEmbedQuestion, creerEmbedResultat, creerEmbedScore };
