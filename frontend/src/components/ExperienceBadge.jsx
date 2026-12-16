export default function ExperienceBadge({ value }) {
  return value ? <span className="pill pill-green">Experienced</span> : <span className="pill pill-gray">New</span>;
}
