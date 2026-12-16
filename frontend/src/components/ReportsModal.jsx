import { useEffect, useState } from "react";
import { api, fullName } from "../api";

const HEIGHT_LABELS = {
  under35: "Under 35 in",
  "35-40": "35–40 in",
  "41-46": "41–46 in",
  "47+": "47 in and up",
};

export default function ReportsModal({ teams, onClose }) {
  const [tab, setTab] = useState("height");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="section-head">
          <h2>Reports</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="segmented wide">
          <button className={tab === "height" ? "active" : ""} onClick={() => setTab("height")}>
            Height by team
          </button>
          <button className={tab === "balance" ? "active" : ""} onClick={() => setTab("balance")}>
            Experience balance
          </button>
        </div>
        {tab === "height" ? <HeightReport teams={teams} /> : <BalanceReport />}
      </div>
    </div>
  );
}

function HeightReport({ teams }) {
  const [teamName, setTeamName] = useState(teams[0]?.teamName ?? "");
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!teamName) return;
    setReport(null);
    setError("");
    api.getHeightReport(teamName).then(setReport).catch((e) => setError(e.message));
  }, [teamName]);

  if (teams.length === 0) return <div className="empty">Create a team first.</div>;

  const max = report ? Math.max(1, ...Object.values(report).map((g) => g.length)) : 1;

  return (
    <div>
      <label className="field">
        <span>Team</span>
        <select value={teamName} onChange={(e) => setTeamName(e.target.value)}>
          {teams.map((t) => (
            <option key={t.teamName}>{t.teamName}</option>
          ))}
        </select>
      </label>
      {error && <p className="error-text">{error}</p>}
      {report && (
        <div className="report-groups">
          {Object.entries(report).map(([group, list]) => (
            <div key={group} className="report-group">
              <div className="report-group-head">
                <strong>{HEIGHT_LABELS[group] ?? group}</strong>
                <span className="muted">{list.length} players</span>
              </div>
              <div className="bar">
                <div className="bar-fill blue" style={{ width: `${(list.length / max) * 100}%` }} />
              </div>
              <p className="small muted">
                {list.length ? list.map((p) => `${fullName(p)} (${p.heightInInches})`).join(", ") : "—"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BalanceReport() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getBalanceReport().then(setRows).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error-text">{error}</p>;
  if (!rows) return <p className="muted">Loading…</p>;
  if (rows.length === 0) return <div className="empty">Create a team first.</div>;

  return (
    <div className="report-groups">
      <div className="legend">
        <span><i className="dot green" /> Experienced</span>
        <span><i className="dot blue" /> New</span>
      </div>
      {rows.map((r) => {
        const total = r.experienced + r.inexperienced;
        const pct = total ? Math.round((r.experienced / total) * 100) : 0;
        return (
          <div key={r.teamName} className="report-group">
            <div className="report-group-head">
              <strong>{r.teamName}</strong>
              <span className="muted">
                {r.experienced} experienced · {r.inexperienced} new {total > 0 && `· ${pct}% experienced`}
              </span>
            </div>
            <div className="bar split">
              {total === 0 ? null : (
                <>
                  <div className="bar-fill" style={{ width: `${pct}%` }} />
                  <div className="bar-fill blue" style={{ width: `${100 - pct}%` }} />
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
