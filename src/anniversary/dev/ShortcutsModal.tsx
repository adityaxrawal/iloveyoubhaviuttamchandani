import { SHORTCUTS } from "./constants";

export default function ShortcutsModal({ onClose }: { onClose: () => void }) {
  const categories = Array.from(new Set(SHORTCUTS.map(s => s.category)));

  return (
    <div
      className="amModalOverlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="amModalContent" style={{ maxWidth: 600 }}>
        <div className="amModalHeader">
          <h2 className="amModalTitle">⌨️ Keyboard Shortcuts</h2>
          <button className="amModalClose" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="amShortcutTable" style={{ display: "flex", flexDirection: "column", gap: 24, maxHeight: "60vh", overflowY: "auto", paddingRight: 8 }}>
          {categories.map(cat => (
            <div key={cat}>
              <h4 style={{ margin: "0 0 12px", color: "#8b949e", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em" }}>{cat}</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {SHORTCUTS.filter(s => s.category === cat).map((s) => (
                  <div className="amShortcutRow" key={s.id}>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <span className="amShortcutDesc" style={{ fontWeight: 500, color: "#fff" }}>{s.action}</span>
                      <span style={{ fontSize: 13, color: "#8b949e" }}>{s.description}</span>
                    </div>
                    <span className="amKeyCombo">
                      {s.keys.map((k, j) => (
                        <kbd key={j} style={k === "+" || k === "/" ? { background: "transparent", border: "none", boxShadow: "none", color: "#8b949e", padding: "0 2px" } : {}}>{k}</kbd>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
