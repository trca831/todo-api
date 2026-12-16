import { useEffect } from "react";

export default function Toast({ message, type, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, type === "error" ? 5000 : 2500);
    return () => clearTimeout(t);
  }, [onDone, type]);

  return (
    <div className={`toast toast-${type}`} role="status" onClick={onDone}>
      {type === "error" ? "⚠️ " : "✓ "}
      {message}
    </div>
  );
}
