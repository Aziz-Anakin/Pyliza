# PyLiza

Bot Discord pour apprendre Python des leçons, des quiz, et un assistant IA qui tourne en local.

## Les commandes

| Commande | Ce que ça fait |
| --- | --- |
| `/ask` | Pose une question sur Python, l'IA répond |
| `/lesson` | Affiche une leçon sur un sujet |
| `/quiz` | Lance un quiz (un bouton permet de l'arrêter en cours) |
| `/help` | Affiche l'aide |
| `/ping` | Vérifie que le bot répond |

Tu peux aussi écrire directement `PyLiza` suivi de ta question dans un salon.

Sujets disponibles : **variables**, **fonctions**, **boucles**, **conditions**, **listes**.

## Ce qu'il faut avant de commencer

* Node.js 20 ou plus
* [Ollama](https://ollama.com) installé
* Un bot créé sur le [portail développeur Discord](https://discord.com/developers/applications)

## Installation

```bash id="inst01"
git clone https://github.com/Aziz-Anakin/Pyliza.git
cd Pyliza
npm install
```

Récupère le modèle IA :

```bash id="inst02"
ollama pull phi3:mini
```

Crée ton fichier de configuration et colle ton token Discord dedans :

```bash id="inst03"
cp .env.exemple .env
```

Seul `DISCORD_TOKEN` est obligatoire.

## Lancer le bot

Enregistre les commandes auprès de Discord (à refaire uniquement si tu modifies une commande) :

```bash id="lanc01"
npm run deploy
```

Puis démarre le bot :

```bash id="lanc02"
npm start
```

## Avec Docker

Tout en une commande, Ollama compris :

```bash id="dock01"
docker compose up --build
```

Le modèle est téléchargé automatiquement avant le démarrage du bot.

## Configuration

Tout est optionnel sauf le token. Les valeurs par défaut suffisent dans la plupart des cas.

| Variable | Défaut | Rôle |
| --- | --- | --- |
| `DISCORD_TOKEN` | — | Token du bot (**obligatoire**) |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Adresse d'Ollama |
| `OLLAMA_MODEL` | `phi3:mini` | Modèle utilisé |
| `OLLAMA_TIMEOUT_MS` | `120000` | Temps max pour une réponse |
| `HISTORY_MAX_MESSAGES` | `20` | Messages gardés en mémoire par salon |
| `HISTORY_TTL_MS` | `3600000` | Délai avant d'oublier une conversation |
| `QUIZ_ANSWER_TIMEOUT_MS` | `30000` | Temps pour répondre à une question |

## Structure du projet

```text id="struc1"
src/
├── index.js        # Point d'entrée
├── commands/       # ask, lesson, quiz, help, ping
├── events/         # Gestion des événements Discord
├── llm/            # Communication avec Ollama
├── config/         # Configuration
├── data/           # Leçons et quiz en JSON
└── utils/          # Fonctions utilitaires
```

Pour ajouter une leçon ou un quiz, il suffit de déposer un fichier JSON dans
`src/data/lessons/` ou `src/data/quiz/` : le sujet apparaît automatiquement dans les
commandes après un redémarrage.

## Technologies utilisées

Discord.js v14 · Ollama (Phi-3 Mini) · Node.js 20 · Docker

---

Projet réalisé dans le cadre de mes études, durant mon année à **Epitech Paris**.
