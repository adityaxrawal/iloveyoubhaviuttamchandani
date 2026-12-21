import { useEffect, type PointerEvent, type RefObject } from "react";
import type { DragKind } from "./types";

// ─── SelectionBox sub-component ─────────────────────────────────────────────

interface SelectionBoxProps {
  boxRef: RefObject<HTMLDivElement | null>;
  rotation: number;
  locked: boolean;
  onMoveDown: (e: PointerEvent) => void;
  onResizeDown: (kind: DragKind) => (e: PointerEvent) => void;
  onRotateDown: (e: PointerEvent) => void;
  isEditingText?: boolean;
  textValue?: string;
  onTextChange?: (val: string) => void;
  onStopEditing?: () => void;
}

export default function SelectionBox({
  boxRef,
  rotation,
  locked,
  onMoveDown,
  onResizeDown,
  onRotateDown,
  isEditingText,
  textValue,
  onTextChange,
  onStopEditing,
}: SelectionBoxProps) {
  useEffect(() => {
    if (isEditingText) {
      const ta = boxRef.current?.querySelector("textarea");
      if (ta) {
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
      }
    }
  }, [isEditingText, boxRef]);

  return (
    <div
      ref={boxRef}
      className={`amBox${locked ? " amBoxLocked" : ""}${isEditingText ? " amBoxEditingText" : ""}`}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <div className="amBodyMove" onPointerDown={locked ? undefined : onMoveDown} />

      {isEditingText && (
        <textarea
          className="amInlineTextEditor"
          value={textValue || ""}
          onChange={(e) => onTextChange?.(e.target.value)}
          onBlur={onStopEditing}
          style={{
            position: "absolute", inset: 0, width: "100%", height: "100%",
            background: "transparent", border: "none", color: "transparent",
            caretColor: "#fff", resize: "none", overflow: "hidden",
            zIndex: 30, padding: 0, margin: 0, outline: "none",
          }}
        />
      )}

      {!locked && !isEditingText && (
        <>
          {/* Corner handles */}
          <div className="amHandle amHandleCorner amHandleNW" onPointerDown={onResizeDown("resize-nw")} />
          <div className="amHandle amHandleCorner amHandleNE" onPointerDown={onResizeDown("resize-ne")} />
          <div className="amHandle amHandleCorner amHandleSE" onPointerDown={onResizeDown("resize-se")} />
          <div className="amHandle amHandleCorner amHandleSW" onPointerDown={onResizeDown("resize-sw")} />

          {/* Edge handles */}
          <div className="amHandle amHandleEdgeH amHandleN" onPointerDown={onResizeDown("resize-n")} />
          <div className="amHandle amHandleEdgeH amHandleS" onPointerDown={onResizeDown("resize-s")} />
          <div className="amHandle amHandleEdgeV amHandleE" onPointerDown={onResizeDown("resize-e")} />
          <div className="amHandle amHandleEdgeV amHandleW" onPointerDown={onResizeDown("resize-w")} />

          {/* Rotation stem + handle */}
          <div className="amRotateStem" />
          <div className="amHandleRotate" onPointerDown={onRotateDown} />
        </>
      )}

      {/* Dimension badge rendered below the box */}
      {!isEditingText && <div className="amDimensionBadge" id="am-dim-badge" />}
    </div>
  );
}
