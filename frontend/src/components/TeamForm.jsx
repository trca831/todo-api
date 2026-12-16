import { useState } from "react";

export default function TeamForm({ onCreate }) {
  const [teamName, setTeamName] = useState("");
  const [coachName, setCoachName] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!teamName.trim() || !coachName.trim()) return;
    setSaving(true);
    const ok = await onCreate(teamName.trim(), coachName.trim());
    setSaving(false);
    if (ok) {
      setTeamName("");
      setCoachName("");
    }
  };

  return (
    <form className="card form-card" onSubmit={submit}>
      <h2>Create a team</h2>
      <div className="row">
        <label className="field">
          <span>Team name</span>
          <input value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="e.g. Green Rockets" />
        </label>
        <label className="field">
          <span>Coach name</span>
          <input value={coachName} onChange={(e) => setCoachName(e.target.value)} placeholder="e.g. Maria Rivera" />
        </label>
      </div>
      <button className="btn btn-green" disabled={saving || !teamName.trim() || !coachName.trim()}>
        {saving ? "Creating…" : "+ Add team"}
      </button>
    </form>
  );
}
