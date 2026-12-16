// In-browser fake of the Spring Boot API, with the same rules (11-player cap,
// one team per player, unique names). Run with `npm run dev:mock`.

const MAX_PLAYERS = 11;

let players = [
  ["Karl", "Saygan", 42, true], ["Matt", "Gill", 40, false], ["Kimmy", "Stein", 41, false],
  ["Sammy", "Adams", 45, false], ["Karen", "Mills", 36, false], ["Suzy", "Adams", 37, true],
  ["Jim", "Smith", 46, true], ["Ben", "Finkelstein", 44, false], ["Avi", "Bitter", 33, false],
  ["Joe", "Kavalier", 39, false], ["Bob", "Bobberson", 39, true], ["Arnold", "Tinker", 47, true],
  ["Beth", "Black", 46, true], ["Lucy", "Lu", 35, false], ["Jamie", "Hill", 48, true],
].map(([firstName, lastName, heightInInches, previousExperience]) => ({
  firstName, lastName, heightInInches, previousExperience,
}));

let teams = [{ teamName: "Green Rockets", coachName: "Maria Rivera", players: [players[0], players[2], players[5]] }];

const delay = (v) => new Promise((r) => setTimeout(() => r(structuredClone(v)), 120));
const fail = (msg) => Promise.reject(new Error(msg));
const same = (p, f, l) =>
  p.firstName.toLowerCase() === f.toLowerCase() && p.lastName.toLowerCase() === l.toLowerCase();
const byLastName = (a, b) => a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName);
const findTeam = (name) => teams.find((t) => t.teamName === name);
const withCount = (t) => ({ ...t, numberOfPlayers: t.players.length });

export const mockApi = {
  getPlayers: () => delay([...players].sort(byLastName)),

  createPlayer(p) {
    if (players.some((x) => same(x, p.firstName, p.lastName))) return fail("A player with that name already exists");
    const player = { ...p };
    players.push(player);
    return delay(player);
  },

  updatePlayer(original, p) {
    const player = players.find((x) => same(x, original.firstName, original.lastName));
    if (!player) return fail("Player not found");
    if (!same(original, p.firstName, p.lastName) && players.some((x) => same(x, p.firstName, p.lastName)))
      return fail("A player with that name already exists");
    Object.assign(player, p); // teams hold the same object, so rosters update too
    return delay(player);
  },

  deletePlayer(p) {
    const player = players.find((x) => same(x, p.firstName, p.lastName));
    if (!player) return fail("Player not found");
    players = players.filter((x) => x !== player);
    teams.forEach((t) => (t.players = t.players.filter((x) => x !== player)));
    return delay(null);
  },

  getTeams: () => delay([...teams].sort((a, b) => a.teamName.localeCompare(b.teamName)).map(withCount)),

  createTeam(teamName, coachName) {
    if (findTeam(teamName)) return fail("A team with that name already exists");
    const team = { teamName, coachName, players: [] };
    teams.push(team);
    return delay(withCount(team));
  },

  updateTeam(teamName, changes) {
    const team = findTeam(teamName);
    if (!team) return fail("Team not found");
    if (changes.teamName !== teamName && findTeam(changes.teamName)) return fail("A team with that name already exists");
    Object.assign(team, changes);
    return delay(withCount(team));
  },

  deleteTeam(teamName) {
    if (!findTeam(teamName)) return fail("Team not found");
    teams = teams.filter((t) => t.teamName !== teamName);
    return delay(null);
  },

  addPlayerToTeam(teamName, firstName, lastName) {
    const team = findTeam(teamName);
    if (!team) return fail("Team not found");
    const player = players.find((x) => same(x, firstName, lastName));
    if (!player) return fail("Player not found");
    if (teams.some((t) => t.players.some((x) => same(x, firstName, lastName))))
      return fail("Player is already assigned to a team");
    if (team.players.length >= MAX_PLAYERS) return fail("A team cannot exceed 11 players");
    team.players.push(player);
    return delay(withCount(team));
  },

  removePlayerFromTeam(teamName, firstName, lastName) {
    const team = findTeam(teamName);
    if (!team) return fail("Team not found");
    if (!team.players.some((x) => same(x, firstName, lastName))) return fail("Player not found on this team");
    team.players = team.players.filter((x) => !same(x, firstName, lastName));
    return delay(withCount(team));
  },

  getHeightReport(teamName) {
    const team = findTeam(teamName);
    if (!team) return fail("Team not found");
    const groups = { under35: [], "35-40": [], "41-46": [], "47+": [] };
    team.players.forEach((p) => {
      const h = p.heightInInches;
      groups[h < 35 ? "under35" : h <= 40 ? "35-40" : h <= 46 ? "41-46" : "47+"].push(p);
    });
    return delay(groups);
  },

  getBalanceReport: () =>
    delay(
      teams.map((t) => ({
        teamName: t.teamName,
        experienced: t.players.filter((p) => p.previousExperience).length,
        inexperienced: t.players.filter((p) => !p.previousExperience).length,
      }))
    ),
};
