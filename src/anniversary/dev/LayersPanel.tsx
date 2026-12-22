import "./LayersPanel.css";
import type { LayerEntry } from "./types";

interface LayersPanelProps {
  layers: LayerEntry[];
  iframeReady: boolean;
  selectedLocal: string | undefined;
  saving: boolean;
  isLocked: (layer: LayerEntry) => boolean;
  onSelect: (layer: LayerEntry) => void;
  onToggleLock: (layer: LayerEntry) => void;
  onDuplicate: (layer: LayerEntry) => void;
  onDelete: (layer: LayerEntry) => void;
}

/** Every editable element in the scene, topmost first. */
export default function LayersPanel({
  layers,
  iframeReady,
  selectedLocal,
  saving,
  isLocked,
  onSelect,
  onToggleLock,
  onDuplicate,
  onDelete,
}: LayersPanelProps) {
  return (
    <div className="amCard">
      <div className="amCardHeader">
        <h3 className="amCardTitle">📋 Scene Layers</h3>
        <span className="amKindBadge amCss">{layers.length}</span>
      </div>
      {layers.length === 0 ? (
        <p style={{ color: "#8b949e", fontSize: 12, margin: "8px 0 0" }}>
          {iframeReady
            ? "No editable elements found. Add some from the Library."
            : "Canvas loading…"}
        </p>
      ) : (
        <div className="amLayersList">
          {[...layers].reverse().map((layer, i) => {
            const isLayerLocked = isLocked(layer);
            return (
            <div
              key={i}
              className={`amLayerCard${selectedLocal === layer.local ? " amActive" : ""}`}
              onClick={() => onSelect(layer)}
            >
              <div className="amLayerMain">
                <div className="amLayerIconBox">
                  {isLayerLocked ? "🔒" : (layer.local.startsWith("custom_") ? "✦" : "◈")}
                </div>
                <div className="amLayerMeta">
                  <span className="amLayerName">.{layer.local}</span>
                  <span className="amLayerSubtext">{layer.base}</span>
                </div>
                <div className="amLayerBadges" onClick={(e) => e.stopPropagation()}>
                  <button
                    title="Toggle Lock"
                    className="amLayerActionBtn"
                    onClick={() => onToggleLock(layer)}
                    disabled={saving}
                  >{isLayerLocked ? "🔓" : "🔒"}</button>
                  <button
                    title="Duplicate"
                    className="amLayerActionBtn"
                    onClick={() => onDuplicate(layer)}
                    disabled={saving || isLayerLocked}
                  >⧉</button>
                  <button
                    title="Delete"
                    className="amLayerActionBtn"
                    style={{ color: "#f87171", borderColor: "rgba(248,113,113,0.3)" }}
                    onClick={() => onDelete(layer)}
                    disabled={saving || isLayerLocked}
                  >🗑</button>
                </div>
              </div>
            </div>
          )})}
        </div>
      )}
    </div>
  );
}
