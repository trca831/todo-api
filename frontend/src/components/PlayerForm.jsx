import { useState } from "react";

const EMPTY = { firstName: "", lastName: "", heightInInches: "", previousExperience: false };

export default function PlayerForm({ title, submitLabel, initial = EMPTY, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...initial, heightInInches: String(initial.heightInInches) });
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) =>
    setForm({ ...form, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const height = Number(form.heightInInches);
  const valid =
    form.firstName.trim() && form.lastName.trim() && Number.isInteger(height) && height > 0 && height < 100;

  const submit = async (e) => {
    e.preventDefault();
    if (!valid) return;
    setSaving(true);
    await onSubmit({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      heightInInches: height,
      previousExperience: form.previousExperience,
    });
    setSaving(false);
  };

  return (
    <form className="player-form" onSubmit={submit}>
      <h4>{title}</h4>
      <div className="row">
        <label className="field">
          <span>First name</span>
          <input value={form.firstName} onChange={set("firstName")} autoFocus />
        </label>
        <label className="field">
          <span>Last name</span>
          <input value={form.lastName} onChange={set("lastName")} />
        </label>
      </div>
      <div className="row align-end">
        <label className="field">
          <span>Height (inches)</span>
          <input type="number" min="1" max="99" step="1" value={form.heightInInches} onChange={set("heightInInches")} />
        </label>
        <label className="toggle">
          <input type="checkbox" checked={form.previousExperience} onChange={set("previousExperience")} />
          <span className="switch" />
          Previous experience
        </label>
      </div>
      <div className="actions">
        <button className="btn btn-green btn-sm" disabled={!valid || saving}>
          {saving ? "Saving…" : submitLabel}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
