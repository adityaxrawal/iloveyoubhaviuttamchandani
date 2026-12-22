// ─── Pure helpers ────────────────────────────────────────────────────────────

/**
 * Dev-mode scoped class names are `Base__local__hash4`.
 * Returns null for infrastructure classes (section, bg) and unrecognised names.
 */
export function parseScopedClass(cls: string): { base: string; local: string } | null {
  const m = cls.match(/^([A-Za-z][A-Za-z0-9]*)__([A-Za-z0-9_]+)__[a-z0-9]{1,8}$/);
  if (!m) return null;
  const local = m[2];
  if (local === "section" || local === "bg" || local === "page") return null;
  return { base: m[1], local };
}

/**
 * Walk up from `el` to find the first element in the iframe DOM that carries
 * an editable scoped class name.
 *
 * NOTE: Chrome/Chromium returns `position: static` for SVG elements via
 * getComputedStyle even when the CSS rule sets `position: absolute`. We work
 * around this by also accepting any element that has the `data-doodle` attribute
 * (all <Doodle> components render as <svg data-doodle="true">).
 */
export function findEditable(
  el: Element,
  doc: Document,
): { el: HTMLElement; base: string; local: string } | null {
  let node: Element | null = el;
  const win = doc.defaultView;
  while (node && node !== doc.body) {
    for (const cls of Array.from(node.classList)) {
      const p = parseScopedClass(cls);
      if (p) {
        // SVG doodles: Chrome always reports position=static for SVG elements,
        // so we bypass the position check and accept them by their data attribute.
        const isDoodle = node.hasAttribute("data-doodle");
        if (isDoodle) {
          return { el: node as HTMLElement, ...p };
        }
        // For HTML elements, only select the absolutely positioned layout wrappers.
        // This prevents selecting inner elements like <img> or relative containers.
        if (win) {
          const cs = win.getComputedStyle(node);
          if (cs.position === "absolute") {
            return { el: node as HTMLElement, ...p };
          }
        } else {
          return { el: node as HTMLElement, ...p };
        }
      }
    }
    node = node.parentElement;
  }
  return null;
}

/** Read element rotation in degrees from the iframe window's computed style. */
export function readRotation(el: HTMLElement, win: Window): number {
  const cs = win.getComputedStyle(el);
  const r = cs.rotate;
  if (r && r !== "none") {
    if (r.endsWith("deg")) return parseFloat(r);
    if (r.endsWith("rad")) return (parseFloat(r) * 180) / Math.PI;
    if (r.endsWith("turn")) return parseFloat(r) * 360;
  }
  const t = cs.transform;
  if (t && t !== "none") {
    const m = new DOMMatrix(t);
    return Math.atan2(m.b, m.a) * (180 / Math.PI);
  }
  return 0;
}

/**
 * Read the element's current center position as percentages of its offset parent.
 * Works with the `left / top + translate: -50% -50%` pattern used by the CSS module.
 */
export function readCenterPct(
  el: HTMLElement,
  win: Window,
): { left: number; top: number } {
  // SVGs often have null offsetParent; fallback to closest section or parent
  let parent = el.offsetParent as HTMLElement | null;
  if (!parent && el.parentElement) {
    parent = el.closest("section") || (el.parentElement as HTMLElement);
  }
  if (!parent) return { left: 50, top: 50 };

  const cs = win.getComputedStyle(el);
  const pxL = parseFloat(cs.left);
  const pxT = parseFloat(cs.top);

  // Since all editable items use `translate: -50% -50%`, the `left` and `top`
  // CSS properties already point to the exact center of the element.
  if (!isNaN(pxL) && !isNaN(pxT)) {
    return {
      left: (pxL / parent.offsetWidth) * 100,
      top: (pxT / parent.offsetHeight) * 100,
    };
  }

  // Fallback for 'auto'
  const elRect = el.getBoundingClientRect();
  const parentRect = parent.getBoundingClientRect();
  const cx = elRect.left - parentRect.left + elRect.width / 2;
  const cy = elRect.top - parentRect.top + elRect.height / 2;
  return {
    left: (cx / parent.offsetWidth) * 100,
    top: (cy / parent.offsetHeight) * 100,
  };
}

export function fmtPct(n: number): string {
  return `${n.toFixed(2)}%`;
}

/**
 * Get the unrotated dimensions of an element, even if it has a CSS transform.
 * Fallbacks handle both HTML elements and SVGs correctly.
 */
export function getUnrotatedSize(el: Element, win: Window): { width: number; height: number } {
  // 1. If HTML element, offsetWidth/Height is reliable
  if (el instanceof (win as Window & typeof globalThis).HTMLElement && (el as HTMLElement).offsetWidth > 0) {
    return { width: (el as HTMLElement).offsetWidth, height: (el as HTMLElement).offsetHeight };
  }
  
  // 2. If SVG, prioritize inline style or explicit attributes
  if (el instanceof (win as Window & typeof globalThis).SVGElement) {
    const sw = parseFloat((el as SVGElement).style.width);
    const sh = parseFloat((el as SVGElement).style.height);
    if (!isNaN(sw) && !isNaN(sh) && sw > 0 && sh > 0) return { width: sw, height: sh };
    
    const aw = parseFloat(el.getAttribute("width") || "");
    const ah = parseFloat(el.getAttribute("height") || "");
    if (!isNaN(aw) && !isNaN(ah) && aw > 0 && ah > 0) return { width: aw, height: ah };
  }

  // 3. Try getComputedStyle (works for inline styles and CSS rules)
  const cs = win.getComputedStyle(el);
  const cw = parseFloat(cs.width);
  const ch = parseFloat(cs.height);
  if (!isNaN(cw) && !isNaN(ch) && cw > 0 && ch > 0) return { width: cw, height: ch };
  
  // 4. Try clientWidth/clientHeight (unrotated)
  if (el.clientWidth > 0 && el.clientHeight > 0) {
    return { width: el.clientWidth, height: el.clientHeight };
  }

  // 5. Fallback to bounding client rect (will be distorted if rotated)
  const r = el.getBoundingClientRect();
  return { width: r.width, height: r.height };
}
export function fmtDeg(n: number): string {
  return `${n.toFixed(1)}deg`;
}
export function uid8(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 8);
}
