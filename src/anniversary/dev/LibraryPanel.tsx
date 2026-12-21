import "./LibraryPanel.css";
import { useMemo } from "react";
import Doodle, { type DoodleName } from "../components/Doodle";
import { DOODLE_NAMES, SVG_ASSETS } from "./assets";
import { PALETTE } from "./constants";
import type { LibTab, SvgAsset } from "./types";

interface LibraryPanelProps {
  libTab: LibTab;
  onLibTabChange: (tab: LibTab) => void;
  searchQ: string;
  onSearchChange: (query: string) => void;
  doodleColor: string;
  onDoodleColorChange: (color: string) => void;
  doodleSize: number;
  onDoodleSizeChange: (size: number) => void;
  saving: boolean;
  onAddDoodle: (name: DoodleName) => void;
  onAddSvg: (asset: SvgAsset) => void;
  onAddText: () => void;
}

/** Doodles, SVG elements and text that can be added to the scene. */
export default function LibraryPanel({
  libTab,
  onLibTabChange,
  searchQ,
  onSearchChange,
  doodleColor,
  onDoodleColorChange,
  doodleSize,
  onDoodleSizeChange,
  saving,
  onAddDoodle,
  onAddSvg,
  onAddText,
}: LibraryPanelProps) {
  const filteredDoodles = useMemo(() => {
    if (!searchQ) return DOODLE_NAMES;
    const q = searchQ.toLowerCase();
    return DOODLE_NAMES.filter((n) => n.toLowerCase().includes(q));
  }, [searchQ]);

  const filteredSvgs = useMemo(() => {
    if (!searchQ) return SVG_ASSETS;
    const q = searchQ.toLowerCase();
    return SVG_ASSETS.filter(
      (a) => a.label.toLowerCase().includes(q) || a.id.toLowerCase().includes(q),
    );
  }, [searchQ]);

  return (
    <>
      <div className="amCard">
        <div className="amCardHeader">
          <h3 className="amCardTitle">📚 Asset Library</h3>
        </div>
        <div className="amLibrarySubNav">
          <button
            className={`amSubTab${libTab === "doodles" ? " amSubTabActive" : ""}`}
            onClick={() => onLibTabChange("doodles")}
          >
            ✏️ Doodles ({DOODLE_NAMES.length})
          </button>
          <button
            className={`amSubTab${libTab === "elements" ? " amSubTabActive" : ""}`}
            onClick={() => onLibTabChange("elements")}
          >
            🖼 Elements ({SVG_ASSETS.length})
          </button>
          <button
            className={`amSubTab${libTab === "text" ? " amSubTabActive" : ""}`}
            onClick={() => onLibTabChange("text")}
          >
            T Text
          </button>
        </div>
        <div className="amSearchBox">
          <input
            className="amInput"
            type="text"
            placeholder={`Search ${libTab}…`}
            value={searchQ}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQ && (
            <button className="amSearchClear" onClick={() => onSearchChange("")}>×</button>
          )}
        </div>
      </div>

      {libTab === "doodles" && (
        <div className="amCard">
          {/* Color palette */}
          <div className="amCardHeader">
            <h3 className="amCardTitle">🎨 Doodle Options</h3>
          </div>
          <div className="amColorPalette">
            {PALETTE.map((c) => (
              <button
                key={c}
                className={`amColorSwatch${doodleColor === c ? " amActive" : ""}`}
                style={{ background: c }}
                onClick={() => onDoodleColorChange(c)}
                title={c}
              />
            ))}
          </div>
          <div className="amSliderRow">
            <div className="amSliderHeader">
              <span>Size</span>
              <span>{doodleSize}px</span>
            </div>
            <input
              className="amSlider"
              type="range"
              min={16}
              max={240}
              value={doodleSize}
              onChange={(e) => onDoodleSizeChange(Number(e.target.value))}
            />
          </div>

          {/* Doodle grid */}
          <div className="amDoodleGrid">
            {filteredDoodles.map((name) => (
              <div
                key={name}
                className="amDoodleItem"
                onClick={() => !saving && onAddDoodle(name)}
                title={`Add ${name}`}
                style={{ opacity: saving ? 0.5 : 1 }}
              >
                <div className="amDoodleIconWrap" style={{ color: doodleColor }}>
                  <Doodle name={name} size={36} />
                </div>
                <span className="amDoodleName">{name}</span>
              </div>
            ))}
            {filteredDoodles.length === 0 && (
              <div className="amEmptyAssets">No doodles match "{searchQ}"</div>
            )}
          </div>
        </div>
      )}

      {libTab === "elements" && (
        <div className="amCard">
          <div className="amSvgGrid">
            {filteredSvgs.map((asset) => (
              <div
                key={asset.id}
                className="amSvgItem"
                onClick={() => !saving && onAddSvg(asset)}
                title={`Add ${asset.label}`}
                style={{ opacity: saving ? 0.5 : 1 }}
              >
                <div className="amSvgThumb">
                  <img src={asset.url} alt={asset.label} />
                </div>
                <span className="amDoodleName">{asset.label}</span>
              </div>
            ))}
            {filteredSvgs.length === 0 && (
              <div className="amEmptyAssets">No elements match "{searchQ}"</div>
            )}
          </div>
        </div>
      )}

      {libTab === "text" && (
        <div className="amCard">
          <div className="amCardHeader">
            <h3 className="amCardTitle">T Text Elements</h3>
          </div>
          <div style={{ padding: "12px 16px" }}>
            <button
              className="amBtn amBtnPrimary"
              style={{ width: "100%", padding: "12px", fontSize: 15 }}
              onClick={() => !saving && onAddText()}
              disabled={saving}
            >
              ➕ Add New Text
            </button>
            <p style={{ marginTop: 16, color: "#8b949e", fontSize: 13, lineHeight: 1.5 }}>
              Text elements can be moved, rotated, and resized just like other elements.
              <br /><br />
              Double-click a text element on the canvas to edit its content.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
