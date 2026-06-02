import { todayYmd, yesterdayYmd, twoDaysAgoYmd, tomorrowYmd } from "../utils/dates.js";
import { normalizeText } from "../utils/normalize.js";

const SPORT = process.env.DEFAULT_SPORT || "basketball";
const LEAGUE = process.env.DEFAULT_LEAGUE || "nba";

const TEAM_ALIASES = {
  hawks: ["hawks", "atlanta", "atl"],
  celtics: ["celtics", "boston", "bos"],
  nets: ["nets", "brooklyn", "bkn"],
  hornets: ["hornets", "charlotte", "cha"],
  bulls: ["bulls", "chicago", "chi"],
  cavaliers: ["cavaliers", "cavs", "cleveland", "cle"],
  mavericks: ["mavericks", "mavs", "dallas", "dal"],
  nuggets: ["nuggets", "denver", "den"],
  pistons: ["pistons", "detroit", "det"],
  warriors: ["warriors", "golden state", "gsw", "gs"],
  rockets: ["rockets", "houston", "hou"],
  pacers: ["pacers", "indiana", "ind"],
  clippers: ["clippers", "la clippers", "lac"],
  lakers: ["lakers", "la lakers", "los angeles lakers", "lal"],
  grizzlies: ["grizzlies", "memphis", "mem"],
  heat: ["heat", "miami", "mia"],
  bucks: ["bucks", "milwaukee", "mil"],
  timberwolves: ["timberwolves", "wolves", "minnesota", "min"],
  pelicans: ["pelicans", "new orleans", "nop"],
  knicks: ["knicks", "new york", "nyk"],
  thunder: ["thunder", "okc", "oklahoma city"],
  magic: ["magic", "orlando", "orl"],
  sixers: ["sixers", "76ers", "philadelphia", "phi"],
  suns: ["suns", "phoenix", "phx"],
  blazers: ["blazers", "trail blazers", "portland", "por"],
  kings: ["kings", "sacramento", "sac"],
  spurs: ["spurs", "san antonio", "sas"],
  raptors: ["raptors", "toronto", "tor"],
  jazz: ["jazz", "utah", "uta"],
  wizards: ["wizards", "washington", "was"]
};

function scoreboardUrl(dateYmd) {
  return `https://site.api.espn.com/apis/site/v2/sports/${SPORT}/${LEAGUE}/scoreboard?dates=${dateYmd}`;
}

function summaryUrl(eventId) {
  return `https://site.api.espn.com/apis/site/v2/sports/${SPORT}/${LEAGUE}/summary?event=${eventId}`;
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      "accept": "application/json",
      "user-agent": "whatsapp-score-bot/1.0"
    }
  });

  if (!response.ok) {
    throw new Error(`ESPN request failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

function extractGames(scoreboard) {
  const events = scoreboard.events || [];

  return events.map((event) => {
    const competition = event.competitions?.[0];
    const competitors = competition?.competitors || [];

    const teams = competitors.map((competitor) => ({
      id: competitor.team?.id,
      name: competitor.team?.displayName,
      shortName: competitor.team?.shortDisplayName,
      abbreviation: competitor.team?.abbreviation,
      homeAway: competitor.homeAway,
      score: Number(competitor.score || 0),
      winner: Boolean(competitor.winner),
      linescores: competitor.linescores || []
    }));

    return {
      id: event.id,
      name: event.name,
      shortName: event.shortName,
      date: event.date,
      status: {
        type: competition?.status?.type?.name,
        state: competition?.status?.type?.state,
        detail: competition?.status?.type?.detail,
        shortDetail: competition?.status?.type?.shortDetail
      },
      teams
    };
  });
}

function findTeamKeysInMessage(message) {
  const found = [];

  for (const [teamKey, aliases] of Object.entries(TEAM_ALIASES)) {
    if (aliases.some((alias) => message.includes(alias))) {
      found.push(teamKey);
    }
  }

  return found;
}

function teamMatches(team, teamKeys) {
  const haystack = normalizeText([
    team.name,
    team.shortName,
    team.abbreviation
  ].filter(Boolean).join(" "));

  return teamKeys.some((teamKey) => {
    const aliases = TEAM_ALIASES[teamKey] || [];
    return aliases.some((alias) => haystack.includes(alias));
  });
}

function getDateSearchOrder(message) {
  if (message.includes("yesterday")) {
    return [yesterdayYmd(), twoDaysAgoYmd(), todayYmd()];
  }

  if (message.includes("tomorrow")) {
    return [tomorrowYmd(), todayYmd()];
  }

  return [todayYmd(), yesterdayYmd(), twoDaysAgoYmd(), tomorrowYmd()];
}

export async function findGameForMessage(message) {
  const normalizedMessage = normalizeText(message);
  const teamKeys = findTeamKeysInMessage(normalizedMessage);

  if (teamKeys.length === 0) {
    return null;
  }

  const datesToSearch = getDateSearchOrder(normalizedMessage);

  for (const dateYmd of datesToSearch) {
    const scoreboard = await fetchJson(scoreboardUrl(dateYmd));
    const games = extractGames(scoreboard);

    const matchingGames = games.filter((game) =>
      game.teams.some((team) => teamMatches(team, teamKeys))
    );

    if (matchingGames.length > 0) {
      // Prefer games that are finished or in progress over scheduled games.
      const finishedOrLive = matchingGames.find((game) =>
        ["post", "in"].includes(game.status?.state)
      );

      return finishedOrLive || matchingGames[0];
    }
  }

  return null;
}

export async function getBoxScoreForEvent(eventId) {
  return fetchJson(summaryUrl(eventId));
}

function getHomeAwayTeams(game) {
  const away = game.teams.find((team) => team.homeAway === "away") || game.teams[0];
  const home = game.teams.find((team) => team.homeAway === "home") || game.teams[1];
  return { away, home };
}

export function formatScore(game) {
  const { away, home } = getHomeAwayTeams(game);
  const status = game.status?.shortDetail || game.status?.detail || "Status unavailable";

  return `🏀 ${away.shortName || away.name} ${away.score} - ${home.score} ${home.shortName || home.name}
${status}`;
}

function getTopAthletes(boxScore, maxPlayers = 6) {
  const players = boxScore.boxscore?.players || [];
  const rows = [];

  for (const teamBlock of players) {
    const teamName = teamBlock.team?.shortDisplayName || teamBlock.team?.displayName || "Team";
    const statsGroups = teamBlock.statistics || [];

    for (const group of statsGroups) {
      const labels = group.labels || [];
      const athletes = group.athletes || [];

      for (const athleteRow of athletes) {
        const athlete = athleteRow.athlete || {};
        const stats = athleteRow.stats || [];

        const pointsIndex = labels.findIndex((label) => ["PTS", "Points"].includes(label));
        const reboundsIndex = labels.findIndex((label) => ["REB", "Rebounds"].includes(label));
        const assistsIndex = labels.findIndex((label) => ["AST", "Assists"].includes(label));

        const points = Number(stats[pointsIndex] || 0);
        const rebounds = stats[reboundsIndex] || "0";
        const assists = stats[assistsIndex] || "0";

        if (athlete.displayName && Number.isFinite(points)) {
          rows.push({
            teamName,
            name: athlete.displayName,
            points,
            rebounds,
            assists
          });
        }
      }
    }
  }

  return rows
    .sort((a, b) => b.points - a.points)
    .slice(0, maxPlayers);
}

function formatLineScore(team) {
  if (!team.linescores || team.linescores.length === 0) {
    return "";
  }

  const quarters = team.linescores.map((period) => period.value).join("-");
  return `${team.shortName || team.name}: ${quarters}`;
}

export function formatBoxScore(game, boxScore) {
  const { away, home } = getHomeAwayTeams(game);
  const scoreLine = formatScore(game);
  const leaders = getTopAthletes(boxScore);

  const lineScores = [
    formatLineScore(away),
    formatLineScore(home)
  ].filter(Boolean);

  const leaderLines = leaders.length
    ? leaders.map((player, index) =>
        `${index + 1}. ${player.name} (${player.teamName}): ${player.points} pts, ${player.rebounds} reb, ${player.assists} ast`
      )
    : ["No player box score available yet."];

  return `${scoreLine}

📊 Box Score
${lineScores.length ? lineScores.join("\n") + "\n\n" : ""}Top players:
${leaderLines.join("\n")}`;
}
