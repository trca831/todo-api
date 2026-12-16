// Talks to the Spring Boot TeamController.
// Your controller uses @RequestParam everywhere, so every value goes in the query string.

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

async function request(method, path, params) {
  const url = new URL(path, BASE_URL);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    });
  }

  let res;
  try {
    res = await fetch(url, { method });
  } catch {
    throw new Error(`Can't reach the API at ${BASE_URL}. Is Spring Boot running, and is CORS enabled?`);
  }

  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      // Spring only includes "message" if server.error.include-message=always
      message = body.message || body.error || message;
    } catch {
      /* body wasn't JSON */
    }
    if (res.status === 404 && message === "Not Found") {
      message = `Endpoint ${method} ${path} doesn't exist yet (see backend-additions/)`;
    }
    throw new Error(message);
  }

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const httpApi = {
  // ----- players (existing: GET /players) -----
  getPlayers: () => request("GET", "/players"),
  createPlayer: (p) =>
    request("POST", "/players", {
      firstName: p.firstName,
      lastName: p.lastName,
      heightInInches: p.heightInInches,
      previousExperience: p.previousExperience,
    }),
  updatePlayer: (original, p) =>
    request("PUT", "/players", {
      firstName: original.firstName,
      lastName: original.lastName,
      newFirstName: p.firstName,
      newLastName: p.lastName,
      heightInInches: p.heightInInches,
      previousExperience: p.previousExperience,
    }),
  deletePlayer: (p) =>
    request("DELETE", "/players", { firstName: p.firstName, lastName: p.lastName }),

  // ----- teams (existing: GET/POST /teams) -----
  getTeams: () => request("GET", "/teams"),
  createTeam: (teamName, coachName) => request("POST", "/teams", { teamName, coachName }),
  updateTeam: (teamName, changes) =>
    request("PUT", "/teams", {
      teamName,
      newTeamName: changes.teamName,
      coachName: changes.coachName,
    }),
  deleteTeam: (teamName) => request("DELETE", "/teams", { teamName }),

  // ----- roster (existing) -----
  addPlayerToTeam: (teamName, firstName, lastName) =>
    request("POST", "/teams/players", { teamName, firstName, lastName }),
  removePlayerFromTeam: (teamName, firstName, lastName) =>
    request("DELETE", "/teams/players", { teamName, firstName, lastName }),

  // ----- reports (existing) -----
  getHeightReport: (teamName) => request("GET", "/teams/height-report", { teamName }),
  getBalanceReport: () => request("GET", "/teams/balance-report"),
};
