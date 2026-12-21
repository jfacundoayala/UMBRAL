// A work that can be moved: it tilts following the cursor, it turns and it slides when dragged,
// and it returns to its place on its own with a spring, like a picture settling on the wall. With `zoom`, a double click (or double tap)
// zooms the image at that point; zoomed in, it is dragged to look around and the wheel changes the zoom.
// With `vuelta`, it turns fully like an object: dragged, it goes all the way around and shows its edge and its back;
// when released it stays front or back, whichever face is closer. `forma` draws the edge: a picture or a seal.
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

const MAX_GIRO_Y = 55;
const MAX_GIRO_X = 35;
const MAX_DESLIZ = 36;
const AUMENTO = 2.4;
const AUMENTO_MAX = 4;

type Props = {
  children: ReactNode;
  className?: string;
  zoom?: boolean;
  /** What is seen when it is flipped. If it is set, the piece turns 360°. */
  dorso?: ReactNode;
  forma?: "cuadro" | "moneda";
  /** Thickness of the edge, in pixels. */
  grosor?: number;
  /** How many discs form a seal's edge. More discs, a more solid edge from the side. */
  capas?: number;
};

/** Layers of a seal's edge: stacked discs that, from the side, look like a cylinder. */
const CAPAS = 12;

export function Movible({ children, className = "", zoom = false, dorso, forma = "cuadro", grosor = 14, capas = CAPAS }: Props) {
  const vuelta = dorso !== undefined;
  const caja = useRef<HTMLSpanElement>(null);
  const movio = useRef(false);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // With no motion: the outside button still flips it, in one go.
      let deEspaldas = false;
      const girar = () => {
        if (!vuelta) return;
        deEspaldas = !deEspaldas;
        el.style.transform = deEspaldas ? "rotateY(180deg)" : "";
      };
      el.addEventListener("darvuelta", girar);
      return () => el.removeEventListener("darvuelta", girar);
    }
    // State: turn (rx, ry), slide (tx, ty) and their speeds. "meta" is where the spring returns to.
    // "cara" is the angle of the face that stays in front: 0 the front, 180 the back (and its turns).
    let cara = 0;
    const s = { rx: 0, ry: 0, tx: 0, ty: 0, vrx: 0, vry: 0, vtx: 0, vty: 0, metaX: 0, metaY: 0, z: 1, zMeta: 1, px: 0, py: 0, pxMeta: 0, pyMeta: 0 };
    let ultimoToque = { t: 0, x: 0, y: 0 };
    const acercada = () => s.zMeta > 1.01;
    let arrastre: { id: number; x: number; y: number; ux: number; uy: number; t: number } | null = null;
    let cuadro = 0;
    const limitar = (v: number, m: number) => Math.max(-m, Math.min(m, v));

    const pintar = () => {
      const escala = arrastre ? 1.04 : 1 + Math.min(0.02, (Math.abs(s.rx) + Math.abs(s.ry)) / 2000);
      el.style.transform = `perspective(${vuelta ? 1400 : 900}px) translate3d(${s.tx.toFixed(1)}px, ${s.ty.toFixed(1)}px, 0) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) scale(${escala.toFixed(3)})`;
      const sombra = 10 + Math.abs(s.ry) / 3 + Math.abs(s.rx) / 3;
      el.style.setProperty("--sombra-x", `${(-s.ry / 4).toFixed(1)}px`);
      el.style.setProperty("--sombra-y", `${(8 + s.rx / 4).toFixed(1)}px`);
      el.style.setProperty("--sombra-b", `${sombra.toFixed(1)}px`);
      // The shine follows the turn. With the sine, a piece that goes all the way around has it near the center again.
      el.style.setProperty("--brillo-x", `${(50 + Math.sin((s.ry * Math.PI) / 180) * 70).toFixed(1)}%`);
      el.style.setProperty("--brillo-y", `${(50 - s.rx * 1.2).toFixed(1)}%`);
      el.style.setProperty("--z", s.z.toFixed(3));
      el.style.setProperty("--px", `${s.px.toFixed(1)}px`);
      el.style.setProperty("--py", `${s.py.toFixed(1)}px`);
    };
    /** The travel possible at a given zoom, so the image does not show its edges. */
    const encuadrar = () => {
      const r = el.getBoundingClientRect();
      s.pxMeta = limitar(s.pxMeta, ((s.zMeta - 1) * r.width) / 2);
      s.pyMeta = limitar(s.pyMeta, ((s.zMeta - 1) * r.height) / 2);
    };
    /** Zooms in or out keeping the point (cx, cy) of the screen still. */
    const aumentar = (nuevo: number, cx: number, cy: number) => {
      const r = el.getBoundingClientRect();
      const dx = cx - (r.left + r.width / 2);
      const dy = cy - (r.top + r.height / 2);
      const z0 = s.zMeta;
      s.zMeta = Math.max(1, Math.min(AUMENTO_MAX, nuevo));
      // The point under the cursor is at (d - p) / z of the image: the aim is for it to stay in the same place.
      s.pxMeta = dx - ((dx - s.pxMeta) / z0) * s.zMeta;
      s.pyMeta = dy - ((dy - s.pyMeta) / z0) * s.zMeta;
      if (s.zMeta <= 1.01) s.pxMeta = s.pyMeta = 0;
      encuadrar();
      el.classList.toggle("acercada", acercada());
      el.style.touchAction = acercada() ? "none" : "";
      despertar();
    };

    const paso = () => {
      if (!arrastre) {
        // Spring with damping: it returns to the target (0, or the cursor's tilt) with a soft bounce.
        s.vry += (s.metaY - s.ry) * 0.06;
        s.vrx += (s.metaX - s.rx) * 0.06;
        s.vtx += -s.tx * 0.07;
        s.vty += -s.ty * 0.07;
        for (const k of ["vrx", "vry", "vtx", "vty"] as const) s[k] *= 0.84;
        s.ry += s.vry;
        s.rx += s.vrx;
        s.tx += s.vtx;
        s.ty += s.vty;
      }
      s.z += (s.zMeta - s.z) * 0.22;
      s.px += (s.pxMeta - s.px) * 0.3;
      s.py += (s.pyMeta - s.py) * 0.3;
      pintar();
      const quieto =
        !arrastre &&
        Math.abs(s.ry - s.metaY) + Math.abs(s.rx - s.metaX) + Math.abs(s.tx) + Math.abs(s.ty) < 0.05 &&
        Math.abs(s.vry) + Math.abs(s.vrx) + Math.abs(s.vtx) + Math.abs(s.vty) < 0.05 &&
        Math.abs(s.z - s.zMeta) < 0.002 &&
        Math.abs(s.px - s.pxMeta) + Math.abs(s.py - s.pyMeta) < 0.2;
      cuadro = quieto ? 0 : requestAnimationFrame(paso);
    };
    const despertar = () => {
      if (!cuadro) cuadro = requestAnimationFrame(paso);
    };

    const encima = (e: PointerEvent) => {
      if (arrastre || e.pointerType === "touch") return;
      if (acercada()) {
        s.metaX = 0;
        s.metaY = cara;
        return;
      }
      const r = el.getBoundingClientRect();
      s.metaY = cara + ((e.clientX - r.left) / r.width - 0.5) * 16;
      s.metaX = -((e.clientY - r.top) / r.height - 0.5) * 12;
      despertar();
    };
    const salir = () => {
      s.metaX = 0;
      s.metaY = cara;
      despertar();
    };
    const bajar = (e: PointerEvent) => {
      if (e.button !== 0) return;
      arrastre = { id: e.pointerId, x: e.clientX, y: e.clientY, ux: e.clientX, uy: e.clientY, t: performance.now() };
      movio.current = false;
      s.vrx = s.vry = s.vtx = s.vty = 0;
      el.classList.add("moviendo");
      despertar();
    };
    const arrastrar = (e: PointerEvent) => {
      if (!arrastre || e.pointerId !== arrastre.id) {
        encima(e);
        return;
      }
      const dx = e.clientX - arrastre.ux;
      const dy = e.clientY - arrastre.uy;
      if (!movio.current && Math.hypot(e.clientX - arrastre.x, e.clientY - arrastre.y) > 6) {
        movio.current = true;
        // From here the pointer belongs to the work: the drag continues even if the cursor leaves it.
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // Without an active pointer (for example, a simulated event), the drag still works inside the work.
        }
      }
      if (!movio.current) return;
      if (acercada()) {
        // Zoomed in: dragging moves around the image instead of turning it.
        s.pxMeta += dx;
        s.pyMeta += dy;
        encuadrar();
        arrastre.ux = e.clientX;
        arrastre.uy = e.clientY;
        despertar();
        return;
      }
      const ahora = performance.now();
      const dt = Math.max(8, ahora - arrastre.t);
      const fy = vuelta ? 0.6 : 0.45;
      s.ry = vuelta ? s.ry + dx * fy : limitar(s.ry + dx * fy, MAX_GIRO_Y);
      s.rx = limitar(s.rx - dy * 0.35, MAX_GIRO_X);
      if (!vuelta) {
        s.tx = limitar(s.tx + dx * 0.25, MAX_DESLIZ);
        s.ty = limitar(s.ty + dy * 0.18, MAX_DESLIZ);
      }
      // The speed of the last stretch stays as momentum when released.
      s.vry = ((dx * fy) / dt) * 16;
      s.vrx = ((-dy * 0.35) / dt) * 16;
      arrastre.ux = e.clientX;
      arrastre.uy = e.clientY;
      arrastre.t = ahora;
    };
    const soltar = (e: PointerEvent) => {
      if (!arrastre || e.pointerId !== arrastre.id) return;
      // Double tap on a phone: two short taps, close together and in a row.
      if (zoom && e.pointerType !== "mouse" && !movio.current) {
        const ahora = performance.now();
        if (ahora - ultimoToque.t < 320 && Math.hypot(e.clientX - ultimoToque.x, e.clientY - ultimoToque.y) < 30) {
          if (deDorso()) alFrente();
          else aumentar(acercada() ? 1 : AUMENTO, e.clientX, e.clientY);
          ultimoToque = { t: 0, x: 0, y: 0 };
        } else ultimoToque = { t: ahora, x: e.clientX, y: e.clientY };
      }
      arrastre = null;
      el.classList.remove("moviendo");
      // The closer face stays, counting the momentum: a strong flick flips it.
      if (vuelta) cara = Math.round((s.ry + s.vry * 6) / 180) * 180;
      s.metaX = 0;
      s.metaY = cara;
      despertar();
    };

    /** Zoom is only from the front: if it is on its back, it flips first. */
    const deDorso = () => vuelta && ((cara % 360) + 360) % 360 === 180;
    const alFrente = () => {
      cara = Math.round(s.ry / 360) * 360;
      s.metaY = cara;
      despertar();
    };
    const dobleClic = (e: MouseEvent) => {
      e.preventDefault();
      if (deDorso()) return alFrente();
      aumentar(acercada() ? 1 : AUMENTO, e.clientX, e.clientY);
    };
    const rueda = (e: WheelEvent) => {
      // The wheel only changes the zoom if the image is already zoomed in: otherwise the page scrolls as usual.
      if (!acercada()) return;
      e.preventDefault();
      aumentar(s.zMeta * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
    };
    /** An outside button flips it without dragging (event "darvuelta"). */
    const darVuelta = () => {
      if (!vuelta) return;
      cara += 180;
      s.metaX = 0;
      s.metaY = cara;
      despertar();
    };
    el.addEventListener("darvuelta", darVuelta);
    if (zoom) {
      el.addEventListener("dblclick", dobleClic);
      el.addEventListener("wheel", rueda, { passive: false });
    }
    el.addEventListener("pointerenter", encima);
    el.addEventListener("pointermove", arrastrar);
    el.addEventListener("pointerleave", salir);
    el.addEventListener("pointerdown", bajar);
    el.addEventListener("pointerup", soltar);
    el.addEventListener("pointercancel", soltar);
    return () => {
      cancelAnimationFrame(cuadro);
      el.removeEventListener("pointerenter", encima);
      el.removeEventListener("pointermove", arrastrar);
      el.removeEventListener("pointerleave", salir);
      el.removeEventListener("pointerdown", bajar);
      el.removeEventListener("pointerup", soltar);
      el.removeEventListener("pointercancel", soltar);
      el.removeEventListener("dblclick", dobleClic);
      el.removeEventListener("wheel", rueda);
      el.removeEventListener("darvuelta", darVuelta);
    };
  }, [zoom, vuelta]);

  return (
    <span
      ref={caja}
      className={`movible ${zoom ? "movible-zoom" : ""} ${vuelta ? `movible-vuelta vuelta-${forma}` : ""} ${className}`}
      style={vuelta ? ({ "--grosor": `${grosor}px` } as CSSProperties) : undefined}
      title={zoom ? (vuelta ? "Arrastrala para darle la vuelta. Doble clic para acercar." : "Arrastrala para girarla. Doble clic para acercar.") : undefined}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        // If it was a drag, it is not a click: it does not open the work.
        if (movio.current) {
          e.preventDefault();
          e.stopPropagation();
          movio.current = false;
        }
      }}
    >
      {vuelta ? (
        <>
          <span className="cara cara-frente">{children}</span>
          {forma === "cuadro"
            ? ["izq", "der", "arr", "aba"].map((l) => <span key={l} className={`canto canto-${l}`} aria-hidden="true" />)
            : Array.from({ length: capas }, (_, i) => (
                <span key={i} className="capa" aria-hidden="true" style={{ transform: `translateZ(${(((i + 0.5) / capas - 0.5) * grosor).toFixed(2)}px)` }} />
              ))}
          <span className="cara cara-dorso">{dorso}</span>
        </>
      ) : (
        children
      )}
    </span>
  );
}
