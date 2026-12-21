import "./KeyCombo.css";
/** Keys are separate <kbd>s; "+" and "/" between them render as plain separators. */
const SEPARATOR_STYLE = {
  background: "transparent",
  border: "none",
  boxShadow: "none",
  color: "#8b949e",
  padding: "0 2px",
} as const;

export default function KeyCombo({ keys }: { keys: string[] }) {
  return (
    <span className="amKeyCombo">
      {keys.map((k, j) => (
        <kbd key={j} style={k === "+" || k === "/" ? SEPARATOR_STYLE : {}}>{k}</kbd>
      ))}
    </span>
  );
}
