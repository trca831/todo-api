import { useCallback, useEffect, useMemo, useState } from "react";
import { api, usingMock, playerKey } from "./api";
import TeamForm from "./components/TeamForm";
import TeamCard from "./components/TeamCard";
import PlayerPanel from "./components/PlayerPanel";
import ReportsModal from "./components/ReportsModal";
import Toast from "./components/Toast";

export default function App() {
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showReports, setShowReports] = useState(false);

  const notify = (message, type = "success") => setToast({ message, type, id: Date.now() });
  const clearToast = useCallback(() => setToast(null), []);

  const refresh = useCallback(async () => {
    try {
      const [t, p] = await Promise.all([api.getTeams(), api.getPlayers()]);
      setTeams(t);
      setPlayers(p);
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Runs an API call, shows a toast, then reloads everything from the server.
  const run = useCallback(
    async (action, successMessage) => {
      try {
        await action();
        if (successMessage) notify(successMessage);
        await refresh();
        return true;
      } catch (e) {
        notify(e.message, "error");
        return false;
      }
    },
    [refresh]
  );

  // Map each player to the team they're on
  const teamOf = useMemo(() => {
    const map = new Map();
    teams.forEach((t) => t.players.forEach((p) => map.set(playerKey(p), t.teamName)));
    return map;
  }, [teams]);

  const freeAgents = players.filter((p) => !teamOf.has(playerKey(p)));

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo">⚽</span>
          <div>
            <h1>Soccer Team Organizer</h1>
            <p className="muted">
              {teams.length} {teams.length === 1 ? "team" : "teams"} · {players.length} players · {freeAgents.length} unassigned
              {usingMock && <span className="pill pill-blue">Demo data</span>}
            </p>
          </div>
        </div>
        <button className="btn btn-blue" onClick={() => setShowReports(true)}>
          📊 Reports
        </button>
      </header>

      <main className="layout">
        <section className="column">
          <TeamForm
            onCreate={(name, coach) => run(() => api.createTeam(name, coach), `Team "${name}" created`)}
          />
          <div className="section-head">
            <h2>Teams</h2>
          </div>
          {loading ? (
            <p className="muted">Loading…</p>
          ) : teams.length === 0 ? (
            <div className="empty">No teams yet. Create your first one above.</div>
          ) : (
            <div className="stack">
              {teams.map((team) => (
                <TeamCard key={team.teamName} team={team} freeAgents={freeAgents} run={run} />
              ))}
            </div>
          )}
        </section>

        <section className="column">
          <PlayerPanel players={players} teamOf={teamOf} run={run} loading={loading} />
        </section>
      </main>

      {showReports && <ReportsModal teams={teams} onClose={() => setShowReports(false)} />}
      {toast && <Toast key={toast.id} {...toast} onDone={clearToast} />}
    </div>
  );
}
