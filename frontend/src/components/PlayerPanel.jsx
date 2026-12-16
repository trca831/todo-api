import { useState } from "react";
import { api, fullName, playerKey } from "../api";
import PlayerForm from "./PlayerForm";
import ExperienceBadge from "./ExperienceBadge";

const FILTERS = ["All", "Unassigned", "On a team"];

export default function PlayerPanel({ players, teamOf, run, loading }) {
  const [adding, setAdding] = useState(false);
  const [editingKey, setEditingKey] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const visible = players.filter((p) => {
    const onTeam = teamOf.has(playerKey(p));
    if (filter === "Unassigned" && onTeam) return false;
    if (filter === "On a team" && !onTeam) return false;
    return fullName(p).toLowerCase().includes(search.toLowerCase());
  });

  const remove = (p) => {
    const team = teamOf.get(playerKey(p));
    const warning = team ? ` They will also be removed from ${team}.` : "";
    if (window.confirm(`Delete ${fullName(p)}?${warning}`)) {
      run(() => api.deletePlayer(p), `${fullName(p)} deleted`);
    }
  };

  return (
    <div className="card players-card">
      <div className="section-head">
        <h2>Players</h2>
        {!adding && (
          <button className="btn btn-green btn-sm" onClick={() => setAdding(true)}>
            + Add player
          </button>
        )}
      </div>

      {adding && (
        <PlayerForm
          title="New player"
          submitLabel="Add player"
          onCancel={() => setAdding(false)}
          onSubmit={async (p) => {
            const ok = await run(() => api.createPlayer(p), `${fullName(p)} added`);
            if (ok) setAdding(false);
          }}
        />
      )}

      <div className="toolbar">
        <input
          className="search"
          placeholder="Search players…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="segmented">
          {FILTERS.map((f) => (
            <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="muted">Loading…</p>
      ) : visible.length === 0 ? (
        <div className="empty">No players match.</div>
      ) : (
        <ul className="player-list">
          {visible.map((p) => {
            const key = playerKey(p);
            const team = teamOf.get(key);
            if (editingKey === key) {
              return (
                <li key={key}>
                  <PlayerForm
                    title={`Edit ${fullName(p)}`}
                    submitLabel="Save"
                    initial={p}
                    onCancel={() => setEditingKey(null)}
                    onSubmit={async (updated) => {
                      const ok = await run(() => api.updatePlayer(p, updated), `${fullName(updated)} updated`);
                      if (ok) setEditingKey(null);
                    }}
                  />
                </li>
              );
            }
            return (
              <li key={key} className="player-row">
                <div className="avatar">
                  {p.firstName[0]}
                  {p.lastName[0]}
                </div>
                <div className="player-info">
                  <strong>{fullName(p)}</strong>
                  <div className="player-stats">
                    <span>📏 {p.heightInInches} in</span>
                    <ExperienceBadge value={p.previousExperience} />
                    {team ? <span className="pill pill-blue">{team}</span> : <span className="pill pill-outline">Unassigned</span>}
                  </div>
                </div>
                <div className="actions">
                  <button className="btn btn-outline-blue btn-sm" onClick={() => setEditingKey(key)}>
                    Edit
                  </button>
                  <button className="btn btn-danger-ghost btn-sm" onClick={() => remove(p)}>
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
