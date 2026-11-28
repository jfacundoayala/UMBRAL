// El cursor de UMBRAL: una constelación efímera. El puntero deja nodos chicos que se unen con líneas finas
// solo cuando están cerca, y se apagan en poco más de un segundo. No toma clics ni toques.
import { useEffect, useRef } from "react";

const VIDA = 1300; // ms hasta que un nodo se apaga
const MAX = 60; // nodos a la vez
const CADA_MS = 45; // tiempo mínimo entre dos nodos
const CADA_PX = 16; // distancia mínima entre dos nodos
const UNIR_PX = 70; // solo se unen los nodos más cerca que esto

// Donde hay formularios, obras que se mueven o la escena 3D, el cursor no deja rastro.
const SIN_RASTRO = "input, textarea, select, button, label, form, .movible, .constelacion, .sello-vivo, canvas:not(.estela-global)";

export function Estela() {
  const lienzo = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = lienzo.current;
    const ctx = c?.getContext("2d");
    // Solo con mouse o lápiz y sin "reducir movimiento": en el celular el dedo ya tapa la pantalla.
    if (!c || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    let nodos: { x: number; y: number; t: number; r: number }[] = [];
    let activo = false;
    let ultimo = { x: -999, y: -999, t: 0 };
    const verde = () => getComputedStyle(document.documentElement).getPropertyValue("--petroleo").trim() || "#D4F51B";
    let color = verde();
    const medir = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      c.width = innerWidth * dpr;
      c.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      color = verde();
    };
    const dibujar = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const ahora = performance.now();
      nodos = nodos.filter((q) => ahora - q.t < VIDA);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 0.75;
      for (let i = 0; i < nodos.length; i++) {
        const a = nodos[i];
        const va = 1 - (ahora - a.t) / VIDA;
        // Líneas con los nodos cercanos que vinieron después (cada par una sola vez).
        for (let j = i + 1; j < nodos.length && j < i + 4; j++) {
          const b = nodos[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > UNIR_PX) continue;
          const vb = 1 - (ahora - b.t) / VIDA;
          ctx.globalAlpha = Math.min(va, vb) * 0.55 * (1 - d / UNIR_PX / 2);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.globalAlpha = va * 0.9;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (nodos.length) requestAnimationFrame(dibujar);
      else activo = false;
    };
    const mover = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const ahora = performance.now();
      if (ahora - ultimo.t < CADA_MS || Math.hypot(e.clientX - ultimo.x, e.clientY - ultimo.y) < CADA_PX) return;
      const sobre = e.target instanceof Element ? e.target : null;
      if (sobre?.closest(SIN_RASTRO)) return;
      ultimo = { x: e.clientX, y: e.clientY, t: ahora };
      nodos.push({ x: e.clientX, y: e.clientY, t: ahora, r: 1 + Math.random() });
      if (nodos.length > MAX) nodos.shift();
      if (!activo) {
        activo = true;
        requestAnimationFrame(dibujar);
      }
    };
    // Al bajar o subir la página, la constelación vieja se borra para que no quede corrida.
    const desplazar = () => {
      nodos = [];
    };
    medir();
    addEventListener("resize", medir);
    addEventListener("pointermove", mover, { passive: true });
    addEventListener("scroll", desplazar, { passive: true });
    return () => {
      removeEventListener("resize", medir);
      removeEventListener("pointermove", mover);
      removeEventListener("scroll", desplazar);
    };
  }, []);
  return <canvas className="estela-global" ref={lienzo} aria-hidden="true" />;
}
