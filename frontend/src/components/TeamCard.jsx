import { useState } from "react";
import { api, MAX_PLAYERS, fullName, playerKey } from "../api";
import ExperienceBadge from "./ExperienceBadge";

export default function TeamCard({ team, freeAgents, run }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(team.teamName);
  const [coach, setCoach] = useState(team.coachName);
  const [selected, setSelected] = useState("");

  const count = team.players.length;
  const full = count >= MAX_PLAYERS;
  const experienced = team.players.filter((p) => p.previousExperience).length;

  const save = async () => {
    const ok = await run(
      () => api.updateTeam(team.teamName, { teamName: name.trim(), coachName: coach.trim() }),
      "Team updated"
    );
    if (ok) setEditing(false);
  };

  const remove = () => {
    if (window.confirm(`Delete "${team.teamName}"? Its players become unassigned.`)) {
      run(() => api.deleteTeam(team.teamName), `Team "${team.teamName}" deleted`);
    }
  };

  const addPlayer = async () => {
    const player = freeAgents.find((p) => playerKey(p) === selected);
    if (!player) return;
    const ok = await run(
      () => api.addPlayerToTeam(team.teamName, player.firstName, player.lastName),
      `${fullName(player)} joined ${team.teamName}`
    );
    if (ok) setSelected("");
  };

  return (
    <article className="card team-card">
      <div className="team-head">
        {editing ? (
          <div className="row grow">
            <label className="field">
              <span>Team name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="field">
              <span>Coach</span>
              <input value={coach} onChange={(e) => setCoach(e.target.value)} />
            </label>
          </div>
        ) : (
          <div>
            <h3>{team.teamName}</h3>
            <p className="muted">Coach {team.coachName}</p>
          </div>
        )}
        <div className="actions">
          {editing ? (
            <>
              <button className="btn btn-green btn-sm" onClick={save} disabled={!name.trim() || !coach.trim()}>
                Save
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setEditing(false);
                  setName(team.teamName);
                  setCoach(team.coachName);
                }}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-outline-blue btn-sm" onClick={() => setEditing(true)}>
                Edit
              </button>
              <button className="btn btn-danger-ghost btn-sm" onClick={remove}>
                Remove
              </button>
            </>
          )}
        </div>
      </div>

      <div className="capacity">
        <div className="capacity-label">
          <span>
            <strong>{count}</strong> / {MAX_PLAYERS} players
          </span>
          <span className="muted">
            {experienced} experienced · {count - experienced} new
          </span>
        </div>
        <div className="bar">
          <div className={`bar-fill ${full ? "full" : ""}`} style={{ width: `${(count / MAX_PLAYERS) * 100}%` }} />
        </div>
      </div>

      {count === 0 ? (
        <p className="muted small">No players on this team yet.</p>
      ) : (
        <table className="roster">
          <thead>
            <tr>
              <th>Player</th>
              <th>Height</th>
              <th>Experience</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {team.players.map((p) => (
              <tr key={playerKey(p)}>
                <td>{fullName(p)}</td>
                <td>{p.heightInInches} in</td>
                <td>
                  <ExperienceBadge value={p.previousExperience} />
                </td>
                <td className="right">
                  <button
                    className="icon-btn"
                    title="Remove from team"
                    onClick={() =>
                      run(
                        () => api.removePlayerFromTeam(team.teamName, p.firstName, p.lastName),
                        `${fullName(p)} removed from ${team.teamName}`
                      )
                    }
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="add-player">
        <select value={selected} onChange={(e) => setSelected(e.target.value)} disabled={full || freeAgents.length === 0}>
          <option value="">
            {full ? "Team is full (11 max)" : freeAgents.length === 0 ? "No unassigned players" : "Choose a player to add…"}
          </option>
          {freeAgents.map((p) => (
            <option key={playerKey(p)} value={playerKey(p)}>
              {fullName(p)} — {p.heightInInches} in, {p.previousExperience ? "experienced" : "new"}
            </option>
          ))}
        </select>
        <button className="btn btn-green btn-sm" onClick={addPlayer} disabled={!selected || full}>
          Add
        </button>
      </div>
    </article>
  );
}
