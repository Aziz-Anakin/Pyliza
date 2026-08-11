const { MessageFlags } = require('discord.js');

// Limites imposées par l'API Discord.
const MAX_MESSAGE_LENGTH = 2000;
const MAX_FIELD_VALUE_LENGTH = 1024;

// Coupe un texte en morceaux de taille <= limite, en essayant de couper sur un
// saut de ligne puis sur un espace pour ne pas casser un mot au milieu.
// Les blocs de code ouverts par un morceau sont refermés puis rouverts dans le suivant.
function decouperTexte(texte, limite = MAX_MESSAGE_LENGTH) {
  if (typeof texte !== 'string' || texte.length === 0) return [];
  if (texte.length <= limite) return [texte];

  const morceaux = [];
  let reste = texte;
  // Langage du bloc de code laissé ouvert par le morceau précédent, sinon null.
  let blocOuvert = null;

  while (reste.length > 0) {
    const prefixe = blocOuvert === null ? '' : '```' + blocOuvert + '\n';
    // On réserve la place du prefixe et de la fermeture ```
    const budget = limite - prefixe.length - 4;

    if (prefixe.length + reste.length <= limite) {
      morceaux.push(prefixe + reste);
      break;
    }

    let coupe = reste.lastIndexOf('\n', budget);
    if (coupe <= 0) coupe = reste.lastIndexOf(' ', budget);
    if (coupe <= 0) coupe = budget;

    let morceau = reste.slice(0, coupe);
    reste = reste.slice(coupe).replace(/^[\n ]/, '');

    blocOuvert = blocDeCodeOuvert(prefixe + morceau);
    if (blocOuvert !== null) morceau += '\n```';

    morceaux.push(prefixe + morceau);
  }

  return morceaux;
}

// Détecte si un fragment se termine à l'intérieur d'un bloc ```.
// Retourne le langage du bloc ouvert ('' si non précisé), ou null si tout est fermé.
function blocDeCodeOuvert(fragment) {
  const marqueurs = fragment.match(/```[^\n`]*/g);
  if (!marqueurs || marqueurs.length % 2 === 0) return null;
  return marqueurs[marqueurs.length - 1].slice(3).trim();
}

// Tronque proprement une valeur destinée à un champ d'embed.
function tronquer(texte, limite = MAX_FIELD_VALUE_LENGTH) {
  if (typeof texte !== 'string') return '';
  if (texte.length <= limite) return texte;
  return texte.slice(0, limite - 1) + '…';
}

// Répond à une interaction déjà deferred avec un texte potentiellement trop long :
// le premier morceau va dans editReply, les suivants en follow-up.
async function repondreTexteLong(interaction, texte) {
  const morceaux = decouperTexte(texte);

  if (morceaux.length === 0) {
    await interaction.editReply("Je n'ai rien à répondre à ça.");
    return;
  }

  await interaction.editReply(morceaux[0]);

  for (const morceau of morceaux.slice(1)) {
    await interaction.followUp(morceau);
  }
}

// Même principe pour une réponse à un message classique.
async function repondreMessageLong(message, texte) {
  const morceaux = decouperTexte(texte);

  if (morceaux.length === 0) {
    await message.reply("Je n'ai rien à répondre à ça.");
    return;
  }

  await message.reply(morceaux[0]);

  for (const morceau of morceaux.slice(1)) {
    await message.channel.send(morceau);
  }
}

// Répond à une interaction sans savoir dans quel état elle se trouve.
// Sans ça, un catch qui appelle reply() sur une interaction déjà deferred échoue.
async function repondreQuelQueSoitLEtat(interaction, contenu) {
  const charge = { content: contenu, flags: MessageFlags.Ephemeral };

  try {
    if (interaction.deferred) {
      await interaction.editReply({ content: contenu });
    } else if (interaction.replied) {
      await interaction.followUp(charge);
    } else {
      await interaction.reply(charge);
    }
  } catch (error) {
    // L'interaction a pu expirer entre-temps : on log sans relancer.
    console.error("Impossible de répondre à l'interaction :", error);
  }
}

module.exports = {
  MAX_MESSAGE_LENGTH,
  MAX_FIELD_VALUE_LENGTH,
  decouperTexte,
  tronquer,
  repondreTexteLong,
  repondreMessageLong,
  repondreQuelQueSoitLEtat,
};
