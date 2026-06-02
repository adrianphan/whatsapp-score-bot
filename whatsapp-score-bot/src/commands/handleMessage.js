import {
  findGameForMessage,
  getBoxScoreForEvent,
  formatScore,
  formatBoxScore
} from "../services/espn.js";
import { normalizeText } from "../utils/normalize.js";

const HELP_TEXT = `🏀 Score Bot

Ask me things like:

• score lakers
• box score lakers
• what was the warriors score?
• box score celtics vs knicks
• score yesterday lakers

For now I work best with NBA games.`;

export async function handleIncomingMessage(rawMessage) {
  const message = normalizeText(rawMessage);

  if (!message || message === "help" || message === "?") {
    return HELP_TEXT;
  }

  const wantsBoxScore =
    message.includes("box") ||
    message.includes("boxscore") ||
    message.includes("stats") ||
    message.includes("stat line");

  const wantsScore =
    message.includes("score") ||
    message.includes("final") ||
    message.includes("game") ||
    wantsBoxScore;

  if (!wantsScore) {
    return `I can help with scores and box scores. Try: score lakers`;
  }

  const game = await findGameForMessage(message);

  if (!game) {
    return `I couldn't find that game. Try a team name like: score lakers`;
  }

  if (!wantsBoxScore) {
    return formatScore(game);
  }

  const boxScore = await getBoxScoreForEvent(game.id);
  return formatBoxScore(game, boxScore);
}
