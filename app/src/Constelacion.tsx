// Drawing of a work and its stamps in 3D: the work in the center and each generation on a larger
// spherical shell. Each branch takes an angle according to how many leaves it has (like the design mockup) and also
// rises or falls a little, always the same for the same id. It turns by dragging, with the arrows, or on its own, slowly.
// No libraries: positions are rotated and projected in perspective inside the same SVG.
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { urlFoto, type Huella } from "./base";
import { cajaDeNombre, etiquetasVisibles } from "./etiquetas";
import "./Constelacion.css";

type Punto = { id: string; x: number; y: number; z: number; padre: string | null; nivel: number; desc: number };
type Giro = { yaw: number; pitch: number };
type Vec = { x: number; y: number; z: number };

/** Radius of each generation: the work in the center and each continuation on the next shell. */
const ORBITAS = [112, 204, 296, 388, 480, 572];
const radioDe = (nivel: number) => (nivel ? ORBITAS[nivel - 1] ?? ORBITAS[ORBITAS.length - 1] + (nivel - ORBITAS.length) * 92 : 0);

/** The tilt it is viewed at first: the rings look like ellipses. */
const INCLINACION = 0.42;
/** Automatic turn, in radians per second. */
const VELOCIDAD_SOLA = 0.12;
/** While it turns on its own, the view rises and falls slightly, so the depth shows. */
const VAIVEN = 0.07;
/** Maximum blur of what is farthest, in drawing units. */
const DESENFOQUE_MAX = 1.6;
/** How long it stays still after someone touched it before turning on its own again. */
const ESPERA_MS = 7000;
/** Size of the names on screen on a phone, in pixels. */
const NOMBRE_CELULAR_PX = 12.5;
/** The last thing the person used was the keyboard (and not the mouse or a finger): so it is known where a focus came from. */
let ultimoFueTecla = false;
if (typeof window !== "undefined") {
  window.addEventListener("keydown", () => (ultimoFueTecla = true), true);
  window.addEventListener("pointerdown", () => (ultimoFueTecla = false), true);
}
/** How much it turns per pixel dragged. */
const POR_PIXEL = 0.0085;

/** A fixed number between 0 and 1 for each id: the drawing is always the same, but it does not fall in a straight line. */
function azarDe(id: string) {
  let s = 0;
  for (let i = 0; i < id.length; i++) s = (s * 31 + id.charCodeAt(i)) % 1_000_003;
  return s / 1_000_003;
}

function ubicar(obra: Huella, huellas: Huella[]): Punto[] {
  const hijos = new Map<string, Huella[]>();
  for (const h of huellas) if (h.padre) hijos.set(h.padre, [...(hijos.get(h.padre) ?? []), h]);
  const hojas = (id: string): number => {
    const hs = hijos.get(id) ?? [];
    return hs.length ? hs.reduce((n, h) => n + hojas(h.id), 0) : 1;
  };
  const descendientes = (id: string): number => (hijos.get(id) ?? []).reduce((n, h) => n + 1 + descendientes(h.id), 0);
  const salida: Punto[] = [];
// Each branch takes a sector according to how many leaves it has. Inside its sector, each stamp shifts a little
// (always the same for the same id): so a chain of continuations draws a figure and not a line.
// The height (elevation) follows the parent's with its own offset: the branches rise or fall together.
  const paso = (id: string, desde: number, hasta: number, nivel: number, padre: string | null, elevPadre: number) => {
    const ancho = hasta - desde;
    const corrimiento = nivel ? (azarDe(id) - 0.5) * Math.min(ancho * 0.7, 1.1) : 0;
    const ang = (desde + hasta) / 2 + corrimiento;
    const elev = nivel ? Math.max(-1.05, Math.min(1.05, elevPadre * 0.65 + (azarDe(`${id}·alto`) - 0.5) * 1.3)) : 0;
    const radio = radioDe(nivel);
    salida.push({
      id,
      x: Math.cos(elev) * Math.cos(ang) * radio,
      y: Math.sin(elev) * radio,
      z: Math.cos(elev) * Math.sin(ang) * radio,
      padre,
      nivel,
      desc: descendientes(id),
    });
    // The children are spread around where the parent ended up, not around the center of the sector.
    const mitad = nivel ? Math.min(ancho, Math.PI * 0.9) / 2 : Math.PI;
    let a = ang - mitad;
    const total = hojas(id);
    for (const h of hijos.get(id) ?? []) {
      const parte = (2 * mitad * hojas(h.id)) / total;
      paso(h.id, a, a + parte, nivel + 1, id, elev);
      a += parte;
    }
  };
  // The first branch starts at a different angle for each work.
  const inicio = -Math.PI / 2 + (azarDe(obra.id) - 0.5) * Math.PI;
  paso(obra.id, inicio, inicio + Math.PI * 2, 0, null, 0);
  return salida;
}

/** Turns a point (first around the vertical axis, then it tilts) and projects it in perspective.
 *  Positive `z`: closer to the viewer. `f`: how much it grows for being close. */
function proyectar(p: Vec, g: Giro, distancia: number) {
  const cy = Math.cos(g.yaw), sy = Math.sin(g.yaw), cp = Math.cos(g.pitch), sp = Math.sin(g.pitch);
  const x1 = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;
  const y2 = p.y * cp - z1 * sp;
  const z2 = p.y * sp + z1 * cp;
  const f = distancia / (distancia - z2);
  return { sx: x1 * f, sy: -y2 * f, z: z2, f };
}

/** A fixed pseudorandom number for each work: the background does not change between visits. */
function semilla(texto: string) {
  let s = 7;
  for (const c of texto) s = (s * 31 + c.charCodeAt(0)) % 2147483647;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Waves of fine identity lines, still under the drawing. They only decorate. */
function useOndas(alcance: number) {
  return useMemo(() => {
    const k = alcance / 300;
    return Array.from({ length: 22 }, (_, i) => {
      let d = "";
      for (let x = -alcance * 1.6; x <= alcance * 1.6; x += alcance / 40) {
        const y = alcance * 0.7 - i * 5.5 * k + Math.sin(x / (95 * k) + i * 0.12) * 30 * k + Math.sin(x / (36 * k)) * 4 * k - x * 0.14;
        d += `${d ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)} `;
      }
      return d;
    });
  }, [alcance]);
}

/** Loose dots on a large sphere: they turn with everything and give a sense of depth. */
function useAstros(radio: number, id: string) {
  return useMemo(() => {
    const az = semilla(id);
    return Array.from({ length: 64 }, () => {
      const u = az() * 2 - 1;
      const t = az() * Math.PI * 2;
      const r = radio * (0.55 + az() * 0.45);
      const s = Math.sqrt(1 - u * u);
      return { x: r * s * Math.cos(t), y: r * u, z: r * s * Math.sin(t), r: az() < 0.15 ? 2.2 : 1, o: 0.25 + az() * 0.45 };
    });
  }, [radio, id]);
}

/** A ring of radius `r` (on the horizontal plane, or vertical if `meridiano`) already turned and projected. */
function anillo(r: number, g: Giro, distancia: number, meridiano = false) {
  let d = "";
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const p = meridiano ? { x: Math.cos(a) * r, y: Math.sin(a) * r, z: 0 } : { x: Math.cos(a) * r, y: 0, z: Math.sin(a) * r };
    const q = proyectar(p, g, distancia);
    d += `${i ? "L" : "M"}${q.sx.toFixed(1)} ${q.sy.toFixed(1)} `;
  }
  return d;
}

/** The work's icon according to what it has: audio, photo or text only. */
function Icono({ h }: { h: Huella }): ReactNode {
  if (h.audio_ruta)
    return (
      <g className="icono">
        {[5, 10, 15, 9, 4].map((alto, i) => <line key={i} className={i === 2 ? "acento" : ""} x1={-8 + i * 4} x2={-8 + i * 4} y1={-alto / 2} y2={alto / 2} />)}
      </g>
    );
  if (h.foto_ruta)
    return (
      <g className="icono">
        <rect x={-11} y={-8} width={22} height={16} />
        <path d="M-9 6 L-3 -1 L2 4 L5 1 L9 6" />
        <circle className="acento lleno" cx={4} cy={-3.5} r={1.6} />
      </g>
    );
  return (
    <g className="icono">
      <path d="M0 -6 C-4 -9 -9 -9 -11 -7 V8 C-9 6 -4 6 0 9 C4 6 9 6 11 8 V-7 C9 -9 4 -9 0 -6 Z M0 -6 V9" />
    </g>
  );
}

/** Listens to a media query (narrow screen, less motion). */
function useConsulta(consulta: string) {
  const [si, setSi] = useState(() => window.matchMedia(consulta).matches);
  useEffect(() => {
    const m = window.matchMedia(consulta);
    const cambio = () => setSi(m.matches);
    m.addEventListener("change", cambio);
    return () => m.removeEventListener("change", cambio);
  }, [consulta]);
  return si;
}

/** Cuts a text to about `max` letters without splitting words. */
function recortar(texto: string, max: number) {
  const t = texto.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const corte = t.slice(0, max);
  const espacio = corte.lastIndexOf(" ");
  return `${(espacio > max * 0.6 ? corte.slice(0, espacio) : corte).replace(/[\s,.;:]+$/, "")}…`;
}

/** Splits a text into lines of up to `ancho` letters. */
function renglones(texto: string, ancho: number) {
  const salida: string[] = [];
  let linea = "";
  for (const palabra of texto.split(" ")) {
    if (linea && (linea + " " + palabra).length > ancho) {
      salida.push(linea);
      linea = palabra;
    } else linea = linea ? `${linea} ${palabra}` : palabra;
  }
  if (linea) salida.push(linea);
  return salida;
}

/** `invitada`: a room's fund paid for the work (in-person badge): the circle has a dotted ring around it. */
export default function Constelacion({ obra, huellas, elegida, elegir, invitada = false }: { obra: Huella; huellas: Huella[]; elegida: string; elegir: (id: string) => void; invitada?: boolean }) {
  const puntos = useMemo(() => ubicar(obra, huellas), [obra, huellas]);
  const porId = useMemo(() => new Map([obra, ...huellas].map((h) => [h.id, h])), [obra, huellas]);
  const angosta = useConsulta("(max-width: 560px)");
  const reducida = useConsulta("(prefers-reduced-motion: reduce)");
  const base = angosta ? 150 : 215;
  const rMax = Math.max(0, ...puntos.map((p) => radioDe(p.nivel)));
  const distancia = Math.max(rMax, base) * 2.5;
  const alcance = Math.max(base * 0.9, rMax * 0.98 + 46);
  // If the thread grows, the drawing shrinks: the points and the names grow (up to double) so they can be read and tapped.
  const k = Math.min(2, alcance / base);
  const ondas = useOndas(alcance);
  const astros = useAstros(alcance * 0.95, obra.id);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const [giro, setGiro] = useState<Giro>({ yaw: 0, pitch: INCLINACION });
  const [mirando, setMirando] = useState<string | null>(null);
  const [agarrada, setAgarrada] = useState(false);

  const svg = useRef<SVGSVGElement>(null);
  const giroRef = useRef(giro);
  const vel = useRef({ yaw: 0, pitch: 0 });
  const arrastre = useRef<{ id: number; x0: number; y0: number; x: number; y: number; t: number; movido: boolean } | null>(null);
  /** There was a drag since the last pointerdown: the click that follows does not select. */
  const arrastro = useRef(false);
  const ultimoToque = useRef(-Infinity);
  const visible = useRef(true);
  const quieta = useRef(reducida);
  const cuadro = useRef<number | null>(null);
  const espera = useRef<number | null>(null);
  const arrancar = useRef<() => void>(() => {});
  /** It is being walked with the keyboard: the automatic turn pauses so nothing moves under the focus. */
  const conTeclado = useRef(false);
  /** The only point Tab reaches (roving focus); the arrows move from one to another. */
  const [foco, setFoco] = useState<string | null>(null);
  /** Screen pixels per drawing unit: on a phone the names are drawn at a fixed size on screen. */
  const [pxPorUnidad, setPxPorUnidad] = useState(1);

  const mover = (g: Giro) => {
    const nuevo = { yaw: g.yaw, pitch: Math.max(-1.25, Math.min(1.25, g.pitch)) };
    giroRef.current = nuevo;
    setGiro(nuevo);
  };

  // The animation loop: it only runs while something is turning (inertia or the automatic turn) and the drawing is visible.
  useEffect(() => {
    quieta.current = reducida;
    let antes = 0;
    const sola = () => !quieta.current && !arrastre.current && !conTeclado.current && performance.now() - ultimoToque.current > ESPERA_MS;
    const paso = (t: number) => {
      const dt = antes ? Math.min(0.05, (t - antes) / 1000) : 1 / 60;
      antes = t;
      const g = { ...giroRef.current };
      const v = vel.current;
      let sigue = false;
      if (!arrastre.current && Math.abs(v.yaw) + Math.abs(v.pitch) > 0.01) {
        g.yaw += v.yaw * dt;
        g.pitch += v.pitch * dt;
        const freno = Math.exp(-dt * 3.4);
        v.yaw *= freno;
        v.pitch *= freno;
        sigue = true;
      } else {
        v.yaw = v.pitch = 0;
      }
      if (sola()) {
        g.yaw += VELOCIDAD_SOLA * dt;
        const meta = INCLINACION + VAIVEN * Math.sin(t / 4200);
        g.pitch += (meta - g.pitch) * Math.min(1, dt * 0.4);
        sigue = true;
      }
      if (sigue) mover(g);
      cuadro.current = sigue && visible.current ? requestAnimationFrame(paso) : null;
      if (!cuadro.current) antes = 0;
    };
    arrancar.current = () => {
      if (cuadro.current === null && visible.current) {
        antes = 0;
        cuadro.current = requestAnimationFrame(paso);
      }
    };
    const frenar = () => {
      if (cuadro.current !== null) cancelAnimationFrame(cuadro.current);
      cuadro.current = null;
    };
    const ver = (enPantalla: boolean) => {
      visible.current = enPantalla && !document.hidden;
      if (visible.current) arrancar.current();
      else frenar();
    };
    let enPantalla = true;
    const obs = typeof IntersectionObserver !== "undefined" && svg.current
      ? new IntersectionObserver(([e]) => { enPantalla = e.isIntersecting; ver(enPantalla); })
      : null;
    if (obs && svg.current) obs.observe(svg.current);
    const pestaña = () => ver(enPantalla);
    document.addEventListener("visibilitychange", pestaña);
    arrancar.current();
    return () => {
      frenar();
      obs?.disconnect();
      document.removeEventListener("visibilitychange", pestaña);
      if (espera.current !== null) clearTimeout(espera.current);
    };
  }, [reducida]);

  useEffect(() => {
    const el = svg.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const medir = () => el.clientWidth && setPxPorUnidad(el.clientWidth / (alcance * 2));
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    medir();
    return () => obs.disconnect();
  }, [alcance]);

  /** Someone touched it: the automatic turn stops and comes back when a while passes with nobody touching it. */
  const tocaron = () => {
    ultimoToque.current = performance.now();
    if (espera.current !== null) clearTimeout(espera.current);
    if (!quieta.current) espera.current = window.setTimeout(() => arrancar.current(), ESPERA_MS + 50);
  };

  const alApretar = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    arrastre.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: e.timeStamp, movido: false };
    arrastro.current = false;
    vel.current = { yaw: 0, pitch: 0 };
    tocaron();
  };
  const alMover = (e: PointerEvent<SVGSVGElement>) => {
    const a = arrastre.current;
    if (!a || a.id !== e.pointerId) return;
    if (!a.movido) {
      if (Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 6) return;
      a.movido = true;
      arrastro.current = true;
      setAgarrada(true);
      try {
        svg.current?.setPointerCapture(e.pointerId);
      } catch {
        // Some browsers do not allow capturing certain pointers: the turn continues the same while it is inside.
      }
    }
    const dx = e.clientX - a.x, dy = e.clientY - a.y;
    const dt = Math.max(1, e.timeStamp - a.t) / 1000;
    a.x = e.clientX;
    a.y = e.clientY;
    a.t = e.timeStamp;
    const g = giroRef.current;
    mover({ yaw: g.yaw + dx * POR_PIXEL, pitch: g.pitch + dy * POR_PIXEL });
    // Smoothed speed, for the inertia when released.
    const v = vel.current;
    v.yaw = v.yaw * 0.6 + ((dx * POR_PIXEL) / dt) * 0.4;
    v.pitch = v.pitch * 0.6 + ((dy * POR_PIXEL) / dt) * 0.4;
  };
  const alSoltar = (e: PointerEvent<SVGSVGElement>) => {
    const a = arrastre.current;
    if (!a || a.id !== e.pointerId) return;
    arrastre.current = null;
    setAgarrada(false);
    if (svg.current?.hasPointerCapture(e.pointerId)) svg.current.releasePointerCapture(e.pointerId);
    // If it was already still before release, there is no inertia.
    if (!a.movido || quieta.current || e.timeStamp - a.t > 90) vel.current = { yaw: 0, pitch: 0 };
    else {
      const v = vel.current;
      v.yaw = Math.max(-4, Math.min(4, v.yaw));
      v.pitch = Math.max(-3, Math.min(3, v.pitch));
    }
    tocaron();
    arrancar.current();
  };
  const alTeclear = (e: KeyboardEvent<SVGSVGElement>) => {
    const paso = 0.17;
    const g = giroRef.current;
    const cambio: Record<string, Giro> = {
      ArrowLeft: { yaw: g.yaw - paso, pitch: g.pitch },
      ArrowRight: { yaw: g.yaw + paso, pitch: g.pitch },
      ArrowUp: { yaw: g.yaw, pitch: g.pitch - paso },
      ArrowDown: { yaw: g.yaw, pitch: g.pitch + paso },
    };
    if (!cambio[e.key]) return;
    e.preventDefault();
    vel.current = { yaw: 0, pitch: 0 };
    tocaron();
    mover(cambio[e.key]);
  };

// Keyboard walk: always in the same order (the work and then each branch), not in depth order,
// which changes as it turns.
  const orden = puntos.map((p) => p.id);
  const activo = foco && porId.has(foco) ? foco : porId.has(elegida) ? elegida : obra.id;
  const enfocar = (id: string) => {
    setFoco(id);
    svg.current?.querySelector<SVGGElement>(`[data-id="${id}"]`)?.focus();
  };
  const teclaEnPunto = (e: KeyboardEvent<SVGGElement>, id: string) => {
    const i = orden.indexOf(id);
    const destino: Record<string, string | undefined> = {
      ArrowRight: orden[(i + 1) % orden.length],
      ArrowDown: orden[(i + 1) % orden.length],
      ArrowLeft: orden[(i - 1 + orden.length) % orden.length],
      ArrowUp: orden[(i - 1 + orden.length) % orden.length],
      Home: orden[0],
      End: orden[orden.length - 1],
    };
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      elegir(id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      svg.current?.focus();
    } else if (destino[e.key]) {
      // The arrows on a point move to another; to turn, focus returns to the drawing (Escape or Shift+Tab).
      e.preventDefault();
      e.stopPropagation();
      enfocar(destino[e.key]!);
    }
  };
  const alEnfocar = () => {
    // Keyboard only: a click or a tap does not stop the automatic turn.
    if (ultimoFueTecla) conTeclado.current = true;
  };
  const alDesenfocar = (e: FocusEvent<SVGSVGElement>) => {
    if (svg.current?.contains(e.relatedTarget as Node | null)) return;
    if (!conTeclado.current) return;
    conTeclado.current = false;
    tocaron();
  };

// Everything projected with the current turn. It is drawn from back to front: what is behind first and fainter,
// the work (in the center, z = 0) in its place, and the stamps that are closer than it, on top.
  const vista = puntos.map((p) => ({ p, ...proyectar(p, giro, distancia) }));
  const enVista = new Map(vista.map((v) => [v.p.id, v]));
  const hondo = Math.max(rMax, 1);
  const cercania = (z: number) => Math.max(0, Math.min(1, (z + hondo) / (2 * hondo)));
  const centro = vista.find((v) => !v.p.nivel)!;
  const resto = vista.filter((v) => v.p.nivel).sort((a, b) => a.z - b.z);
  const anillos = ORBITAS.filter((r) => r <= rMax + 1);
  const astrosVista = astros.map((a) => ({ a, ...proyectar(a, giro, distancia) })).sort((a, b) => a.z - b.z);

  const marcada = mirando ?? (elegida !== obra.id ? elegida : null);

  const nombreDe = (h: Huella) => (h.estado === "retirada" ? "Retirada" : (h.nombre ?? "").split(" ")[0]);
  // Names that are shown: without overlapping each other or sitting under a circle that is farther forward.
  const nombres = etiquetasVisibles(
    vista.map(({ p, sx, sy, z, f }) => {
      const s = (p.nivel ? f : 1) * k;
      const abajo = p.nivel ? 28 + Math.min(8, p.desc * 2.5) : invitada ? 62 : 50;
      const r = p.nivel ? 11 + Math.min(8, p.desc * 2.5) : 31;
      return {
        id: p.id,
        z,
        caja: cajaDeNombre(p.nivel ? nombreDe(porId.get(p.id)!) : "Obra", sx, sy + abajo * s, angosta ? NOMBRE_CELULAR_PX / pxPorUnidad : 10 * s),
        circulo: { x: sx, y: sy, r: r * s },
        prioridad: p.id === marcada ? 2 : p.nivel ? 0 : 1,
      };
    }),
  );

  const dibujarPunto = ({ p, sx, sy, z, f }: (typeof vista)[number]) => {
    const h = porId.get(p.id)!;
    const retirada = h.estado === "retirada";
    const nombre = nombreDe(h);
    const sel = p.id === elegida;
    const clase = ["punto", p.nivel ? "" : "raiz", retirada ? "retirada" : "", sel ? "sel" : ""].join(" ");
    // Closer: larger and sharper. The work always stays the same.
    const esc = p.nivel ? f : 1;
    const enfocada = sel || p.id === mirando;
    const opacidad = p.nivel ? (enfocada ? 1 : 0.32 + 0.68 * cercania(z)) : 1;
    // What stays behind the work is blurred, like a photo with shallow depth of field.
    const desenfoque = p.nivel && !angosta && !enfocada && z < 0 ? DESENFOQUE_MAX * Math.min(1, -z / hondo) : 0;
    const rNucleo = p.nivel ? 11 + Math.min(8, p.desc * 2.5) : 31;
    return (
      <g
        key={p.id}
        className={clase}
        transform={`translate(${sx.toFixed(2)} ${sy.toFixed(2)}) scale(${(esc * k).toFixed(3)})`}
        // On a phone the name does not fade with distance (it has to be readable): only the circle fades.
        opacity={angosta ? undefined : opacidad}
        style={{
          ...(angosta ? ({ "--velo": opacidad } as CSSProperties) : {}),
          ...(desenfoque > 0.15 ? { filter: `blur(${desenfoque.toFixed(2)}px)` } : {}),
        }}
        data-id={p.id}
        tabIndex={p.id === activo ? 0 : -1}
        role="button"
        aria-label={p.nivel ? `Huella de ${nombre}` : invitada ? "La obra, con la moneda Estuve ahí" : "La obra"}
        aria-pressed={sel}
        onClick={() => {
          if (arrastro.current) return;
          setFoco(p.id);
          elegir(p.id);
        }}
        onKeyDown={(e) => teclaEnPunto(e, p.id)}
        onPointerEnter={() => setMirando(p.id)}
        onPointerLeave={() => setMirando((m) => (m === p.id ? null : m))}
        onFocus={() => {
          setFoco(p.id);
          setMirando(p.id);
        }}
        onBlur={() => setMirando((m) => (m === p.id ? null : m))}
      >
        {!p.nivel && invitada && <circle className="sello-aro" r={42} />}
        <circle className="toque" r={p.nivel ? 26 : 44} />
        <circle className="aro-foco" r={(p.nivel ? rNucleo : 31) + 6} />
        {p.nivel ? (
          <>
            {/* Larger and with a blue center the more it was continued. */}
            <circle className="nucleo" r={rNucleo} />
            {p.desc > 0 && <circle className="semilla" r={3 + Math.min(4, p.desc)} />}
          </>
        ) : (
          <>
            <circle className="nucleo" r={31} />
            {h.foto_ruta && !retirada ? (
              <>
                <clipPath id={`${uid}-recorte`}>
                  <circle r={29} />
                </clipPath>
                <image
                  className="foto-obra"
                  href={urlFoto(h.foto_ruta)}
                  x={-29}
                  y={-29}
                  width={58}
                  height={58}
                  preserveAspectRatio="xMidYMid slice"
                  clipPath={`url(#${uid}-recorte)`}
                />
              </>
            ) : (
              !retirada && <Icono h={h} />
            )}
          </>
        )}
        {nombres.has(p.id) && <text y={p.nivel ? 28 + Math.min(8, p.desc * 2.5) : invitada ? 62 : 50} style={{ fontSize: angosta ? NOMBRE_CELULAR_PX / (pxPorUnidad * esc * k) : 10 }}>{p.nivel ? nombre : "Obra"}</text>}
      </g>
    );
  };

  /** Label with the name and the start of the text of the stamp being looked at (or of the chosen one). */
  const rotulo = (() => {
    if (!marcada) return null;
    const v = enVista.get(marcada);
    const h = porId.get(marcada);
    if (!v || !h || agarrada) return null;
    const esObra = !v.p.nivel;
    const retirada = h.estado === "retirada";
    const titulo = retirada ? (esObra ? "Obra retirada" : "Huella retirada") : esObra ? h.titulo || "La obra" : h.nombre || "Sin nombre";
    const cuerpo = retirada ? "" : recortar(h.texto || (esObra ? h.descripcion ?? "" : ""), 60);
    const fs = 10.5 * k;
    const lineas = cuerpo ? renglones(cuerpo, 30) : [];
    const anchoLetra = fs * 0.54;
    const ancho = Math.max(titulo.length * fs * 0.62, ...lineas.map((l) => l.length * anchoLetra)) + 22 * k;
    const alto = 14 * k + fs * 1.35 + lineas.length * fs * 1.35 + (lineas.length ? 4 * k : 0);
    const radio = (esObra ? 44 : 20 + Math.min(8, v.p.desc * 2.5)) * k * (esObra ? 1 : v.f);
    let x = v.sx - ancho / 2;
    let y = v.sy - radio - 10 * k - alto;
    if (y < -alcance + 4) y = v.sy + radio + 22 * k;
    x = Math.max(-alcance + 4, Math.min(alcance - 4 - ancho, x));
    y = Math.max(-alcance + 4, Math.min(alcance - 4 - alto, y));
    return (
      <g className="rotulo-huella" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} aria-hidden="true">
        <rect width={ancho} height={alto} rx={2 * k} />
        <line className="filete" x1={11 * k} x2={11 * k + 18 * k} y1={0} y2={0} />
        <text className="titulo" x={11 * k} y={7 * k + fs * 1.05} style={{ fontSize: fs * 1.12 }}>{titulo}</text>
        {lineas.map((l, i) => (
          <text key={i} className="frase" x={11 * k} y={7 * k + fs * 1.05 + 4 * k + (i + 1) * fs * 1.35} style={{ fontSize: fs }}>{l}</text>
        ))}
      </g>
    );
  })();

  return (
    <svg
      ref={svg}
      className={`mapa mapa-3d${agarrada ? " agarrada" : ""}${angosta ? " angosta" : ""}`}
      viewBox={`${-alcance} ${-alcance} ${alcance * 2} ${alcance * 2}`}
      role="group"
      aria-label="Hilo de huellas de la obra. Arrastralo o usá las flechas para girarlo. Con Tab entrás a las huellas y con las flechas pasás de una a otra."
      tabIndex={0}
      onFocus={alEnfocar}
      onBlur={alDesenfocar}
      onPointerDown={alApretar}
      onPointerMove={alMover}
      onPointerUp={alSoltar}
      onPointerCancel={alSoltar}
      onKeyDown={alTeclear}
    >
      <defs>
        <radialGradient id={`${uid}-brillo`}>
          <stop offset="0" stopColor="#314B49" stopOpacity="0.2" />
          <stop offset="0.45" stopColor="#9AA3A0" stopOpacity="0.16" />
          <stop offset="1" stopColor="#9AA3A0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="fondo" aria-hidden="true">
        {ondas.map((d, i) => <path key={i} className="onda" d={d} />)}
        {astrosVista.map(({ a, sx, sy, z, f }, i) => (
          <circle key={i} className="astro" cx={sx} cy={sy} r={a.r * f} opacity={a.o * (0.35 + 0.65 * cercania(z * (hondo / (alcance * 0.95))))} />
        ))}
        {rMax > 0 && <path className="meridiano" d={anillo(rMax, giro, distancia, true)} />}
        {anillos.map((r, i) => <path key={r} className="orbita" d={anillo(r, giro, distancia)} opacity={0.6 - i * 0.08} />)}
      </g>
      {vista.map(({ p, sx, sy, z }) => {
        const pa = p.padre ? enVista.get(p.padre) : null;
        if (!pa) return null;
        const c = cercania((z + pa.z) / 2);
        return <line key={`l${p.id}`} className="linea" x1={pa.sx} y1={pa.sy} x2={sx} y2={sy} opacity={0.25 + 0.7 * c} style={{ strokeWidth: 0.6 + 1.2 * c }} />;
      })}
      {/* Withdrawn stamps go at the back, so they never cover one that can be read and continued. */}
      {resto.filter((v) => porId.get(v.p.id)?.estado === "retirada").map((v) => dibujarPunto(v))}
      {resto.filter((v) => v.z < 0 && porId.get(v.p.id)?.estado !== "retirada").map((v) => dibujarPunto(v))}
      <circle className="brillo" r={92 * k} fill={`url(#${uid}-brillo)`} aria-hidden="true" />
      {dibujarPunto(centro)}
      {resto.filter((v) => v.z >= 0 && porId.get(v.p.id)?.estado !== "retirada").map((v) => dibujarPunto(v))}
      {rotulo}
      <text className="pista" x={0} y={alcance - 10 * k} style={{ fontSize: 9.5 * k }} aria-hidden="true">
        Arrastrá para girar
      </text>
    </svg>
  );
}
