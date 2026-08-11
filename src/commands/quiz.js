const {
  SlashCommandBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags,
} = require('discord.js');
const { creerEmbedQuestion, creerEmbedResultat, creerEmbedScore } = require('../utils/embed');
const { getQuiz, sujetsQuiz, versChoix } = require('../utils/data');
const { demarrer, terminer } = require('../utils/quizSession');
const { quizAnswerTimeoutMs } = require('../config/config');

const PREFIXE_BOUTON_ARRET = 'quiz:stop:';

// Normalise une réponse pour comparer sans majuscules ni accents.
function normaliser(texte) {
  return texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function estCorrecte(question, reponse) {
  const attendue = normaliser(reponse);
  return question.acceptedAnswers.some((valide) => normaliser(valide) === attendue);
}

function ligneBoutonArret(session) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(PREFIXE_BOUTON_ARRET + session.id)
      .setLabel('Arrêter le quiz')
      .setStyle(ButtonStyle.Secondary)
  );
}

// Attend la réponse de l'utilisateur, ou la fin du délai, ou une demande d'arrêt.
// Retourne { type: 'reponse' | 'timeout' | 'arret', contenu? }.
function attendreReponse(salon, session) {
  return new Promise((resolve) => {
    const collecteur = salon.createMessageCollector({
      filter: (message) => message.author.id === session.userId,
      max: 1,
      time: quizAnswerTimeoutMs,
    });

    collecteur.on('collect', (message) => {
      resolve({ type: 'reponse', contenu: message.content });
    });

    collecteur.on('end', (collectes, raison) => {
      if (raison === 'time') resolve({ type: 'timeout' });
    });

    // L'arrêt coupe le collecteur au lieu d'attendre les 30 secondes.
    session.promesseArret.then(() => {
      collecteur.stop('arret');
      resolve({ type: 'arret' });
    });
  });
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('quiz')
    .setDescription('Lance un quiz sur un sujet Python')
    .addStringOption((option) =>
      option
        .setName('sujet')
        .setDescription('Le sujet du quiz')
        .setRequired(true)
        .addChoices(...versChoix(sujetsQuiz()))
    ),

  // Exposé pour que interactionCreate route les clics du bouton d'arrêt.
  PREFIXE_BOUTON_ARRET,

  async execute(interaction) {
    const sujet = interaction.options.getString('sujet');
    const quizData = getQuiz(sujet);

    if (!quizData) {
      await interaction.reply({
        content: 'Ce quiz est introuvable.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const session = demarrer(interaction.channelId, interaction.user.id, sujet);

    if (!session) {
      await interaction.reply({
        content: 'Tu as déjà un quiz en cours dans ce salon. Termine-le ou arrête-le avant.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const questions = quizData.questions;

    try {
      await interaction.reply({
        content: `Quiz sur **${sujet}** — ${questions.length} questions. C'est parti !`,
        components: [ligneBoutonArret(session)],
      });

      for (const [position, question] of questions.entries()) {
        session.index = position;

        await interaction.channel.send({
          embeds: [creerEmbedQuestion(question, position + 1, questions.length)],
        });

        const resultat = await attendreReponse(interaction.channel, session);

        if (resultat.type === 'arret') {
          await interaction.channel.send(
            `Quiz arrêté. Score au moment de l'arrêt : **${session.score}/${questions.length}**.`
          );
          return;
        }

        if (resultat.type === 'timeout') {
          await interaction.channel.send('Temps écoulé ! Quiz interrompu.');
          return;
        }

        const correct = estCorrecte(question, resultat.contenu);
        if (correct) session.score++;

        await interaction.channel.send({
          embeds: [creerEmbedResultat(correct, question.explanation)],
        });
      }

      await interaction.channel.send({
        embeds: [creerEmbedScore(session.score, questions.length)],
      });
    } finally {
      // Quoi qu'il arrive (fin normale, arrêt, erreur), la session est libérée :
      // sinon l'utilisateur resterait bloqué et ne pourrait plus relancer de quiz.
      terminer(session);

      // On retire le bouton d'arrêt, devenu inopérant.
      await interaction.editReply({ components: [] }).catch(() => {});
    }
  },
};
