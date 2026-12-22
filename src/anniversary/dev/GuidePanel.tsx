import "./GuidePanel.css";
import { SHORTCUTS } from "./constants";
import KeyCombo from "./KeyCombo";

/** How-to notes and the shortcut list, shown in the sidebar's Guide tab. */
export default function GuidePanel() {
  return (
    <div className="amGuideCard">
      <h3 className="amGuideHeading">📖 How to Use the Editor</h3>
      <ul className="amGuideList">
        <li className="amGuideItem">
          <span className="amGuideItemIcon">🖱</span>
          <span><strong>Click</strong> any element on the canvas to select it</span>
        </li>
        <li className="amGuideItem">
          <span className="amGuideItemIcon">↔️</span>
          <span><strong>Drag</strong> the body area to move</span>
        </li>
        <li className="amGuideItem">
          <span className="amGuideItemIcon">⤡</span>
          <span><strong>Corner handles</strong> resize (hold <kbd>⇧</kbd> for free scale)</span>
        </li>
        <li className="amGuideItem">
          <span className="amGuideItemIcon">🔄</span>
          <span><strong>Top stem handle</strong> rotates (hold <kbd>⇧</kbd> for 15° snaps)</span>
        </li>
        <li className="amGuideItem">
          <span className="amGuideItemIcon">💾</span>
          <span><strong>Save</strong> writes directly into <code>S1Anniversary.tsx</code> + <code>.module.css</code></span>
        </li>
        <li className="amGuideItem">
          <span className="amGuideItemIcon">♻️</span>
          <span><strong>HMR</strong> automatically refreshes the canvas after every inject</span>
        </li>
      </ul>
      <div className="amShortcutTable">
        {SHORTCUTS.slice(2).map((s) => (
          <div className="amShortcutRow" key={s.id}>
            <span className="amShortcutDesc">{s.action}</span>
            <KeyCombo keys={s.keys} />
          </div>
        ))}
      </div>
    </div>
  );
}
