// Registre des quiz en cours.
//
// Avant, /quiz posait ses questions dans une boucle await sans aucun état partagé :
// deux quiz lancés dans le même salon installaient deux collecteurs concurrents qui
// se volaient les réponses, et rien ne permettait d'arrêter une partie en cours.
// Une session explicite règle les deux problèmes.

const sessions = new Map();

function cle(channelId, userId) {
  return `${channelId}:${userId}`;
}

class SessionQuiz {
  constructor(channelId, userId, sujet) {
    this.channelId = channelId;
    this.userId = userId;
    this.sujet = sujet;
    this.id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    this.score = 0;
    this.index = 0;
    this.arretee = false;

    // Résolue quand l'utilisateur demande l'arrêt : permet d'interrompre
    // l'attente d'une réponse sans attendre l'expiration du délai.
    this.promesseArret = new Promise((resolve) => {
      this._signalerArret = resolve;
    });
  }

  arreter() {
    if (this.arretee) return false;
    this.arretee = true;
    this._signalerArret();
    return true;
  }
}

// Crée et enregistre une session, ou retourne null si l'utilisateur en a déjà une
// dans ce salon.
function demarrer(channelId, userId, sujet) {
  const identifiant = cle(channelId, userId);

  if (sessions.has(identifiant)) return null;

  const session = new SessionQuiz(channelId, userId, sujet);
  sessions.set(identifiant, session);

  return session;
}

function terminer(session) {
  const identifiant = cle(session.channelId, session.userId);

  // On ne supprime que si c'est bien la session courante, pour ne pas effacer
  // une partie relancée entre-temps.
  if (sessions.get(identifiant) === session) {
    sessions.delete(identifiant);
  }
}

function trouverParId(id) {
  for (const session of sessions.values()) {
    if (session.id === id) return session;
  }
  return null;
}

module.exports = { demarrer, terminer, trouverParId };
