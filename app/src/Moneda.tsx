// La moneda de cada UMBRAL ABIERTO: una medalla en relieve, con la forma y el color de su anfitrión,
// y su motivo al centro en trazo fino. Cada tema tiene su dibujo, y uno que no
// se conoce lleva el isotipo de UMBRAL. Late al tocarla. Sin fotos ni dependencias.
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { CONTORNOS, ESTRELLA } from "./Isotipo";
import "./Moneda.css";

/** Las estrías del canto. Son largas y se recortan con la forma de cada moneda. */
const ESTRIAS = Array.from({ length: 96 }, (_, i) => {
  const a = (i / 96) * Math.PI * 2;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return `M${(c * 128).toFixed(1)} ${(s * 128).toFixed(1)} L${(c * 172).toFixed(1)} ${(s * 172).toFixed(1)}`;
}).join(" ");

/** Espiral del fósil (un amonite), de afuera hacia el centro. */
const ESPIRAL = (() => {
  const puntos: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 5.2;
    const r = 58 * Math.exp(-0.16 * t);
    puntos.push(`${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`);
  }
  return `M${puntos.join(" L")}`;
})();

/** Costillas del amonite: rayas cortas sobre la primera vuelta. */
const COSTILLAS = Array.from({ length: 14 }, (_, i) => {
  const t = (i / 14) * Math.PI * 2;
  const r1 = 58 * Math.exp(-0.16 * t);
  const r2 = 58 * Math.exp(-0.16 * (t + Math.PI * 2));
  const c = Math.cos(t);
  const s = Math.sin(t);
  return `M${(c * r1).toFixed(1)} ${(s * r1).toFixed(1)} L${(c * (r2 + 3)).toFixed(1)} ${(s * (r2 + 3)).toFixed(1)}`;
}).join(" ");

/** Cada motivo se dibuja en un cuadro de unos 130 de lado, centrado en 0 0. */
const MOTIVOS: Record<string, { trazo: ReactNode; acento: ReactNode; nombre: string }> = {
  escultura: {
    nombre: "dos formas que se entrelazan",
    trazo: (
      <>
        <path d="M-14 56 C-46 22 34 4 8 -26 C-6 -42 -26 -46 -14 -66" />
        <path d="M14 56 C46 22 -34 4 -8 -26 C6 -42 26 -46 14 -66" />
        <path d="M-14 56 C-24 60 -34 60 -44 58 M14 56 C24 60 34 60 44 58 M-40 66 H40" />
      </>
    ),
    acento: <circle cx="0" cy="-4" r="3.4" />,
  },
  camara: {
    nombre: "una cámara de fotos antigua",
    trazo: (
      <>
        <rect x="-54" y="-24" width="108" height="64" rx="7" />
        <path d="M-24 -24 L-15 -40 H15 L24 -24" />
        <circle cx="0" cy="8" r="24" />
        <circle cx="0" cy="8" r="14" />
        <path d="M-54 -8 H-24 M24 -8 H54" />
        <rect x="-46" y="-34" width="12" height="10" rx="2" />
      </>
    ),
    acento: <circle cx="38" cy="-14" r="3.4" />,
  },
  radio: {
    nombre: "una radio antigua",
    trazo: (
      <>
        <rect x="-56" y="-20" width="112" height="66" rx="10" />
        <path d="M18 -20 L44 -64" />
        <circle cx="-22" cy="13" r="22" />
        <path d="M-38 3 H-6 M-41 13 H-3 M-38 23 H-6" />
        <circle cx="30" cy="4" r="11" />
        <path d="M30 4 L37 -3 M20 32 H42" />
      </>
    ),
    acento: <circle cx="44" cy="-64" r="3.6" />,
  },
  fosil: {
    nombre: "un fósil en espiral",
    trazo: (
      <>
        <path d={ESPIRAL} />
        <path d={COSTILLAS} strokeWidth="1.3" />
      </>
    ),
    acento: <circle cx="0" cy="0" r="3.2" />,
  },
  pintura: {
    nombre: "una paleta y un pincel",
    trazo: (
      <>
        <path d="M-6 -50 C30 -52 58 -30 56 0 C54 22 34 26 22 18 C12 12 2 18 8 30 C14 44 -6 54 -26 46 C-54 34 -62 -2 -48 -26 C-38 -42 -24 -49 -6 -50 Z" />
        <circle cx="-24" cy="28" r="7" />
        <circle cx="-30" cy="-6" r="6" />
        <circle cx="-12" cy="-30" r="6" />
        <circle cx="16" cy="-32" r="6" />
        <path d="M60 -64 L14 2 M14 2 C6 10 4 18 2 22 C10 20 18 16 22 8 Z" />
      </>
    ),
    acento: <circle cx="36" cy="-12" r="6" />,
  },
  // Dibujos propios, sin copiar logos, guardas ni diseños reales.
  bienal: {
    nombre: "un bloque a medio tallar y una gubia",
    trazo: (
      <>
        {/* El bloque de abajo, todavía sin tallar, con sus vetas. */}
        <path d="M-44 58 V14 H34 V58 Z" />
        <path d="M-36 28 H-8 M-30 40 H18 M-36 50 H2" strokeWidth="1.3" />
        {/* La forma que va saliendo de arriba del bloque. */}
        <path d="M-32 14 C-38 -10 -22 -26 -12 -40 C-2 -56 18 -54 16 -36 C14 -22 2 -10 14 14" />
        <path d="M-4 -30 C0 -24 0 -18 -4 -12" strokeWidth="1.3" />
        {/* La gubia, apoyada donde se está tallando. */}
        <g transform="translate(54 -50) rotate(45)">
          <path d="M-5 6 C-8 -6 -8 -16 -6 -24 C-3 -30 3 -30 6 -24 C8 -16 8 -6 5 6 Z" />
          <path d="M-5 6 H5 V10 H-5 Z M0 10 V28 M-4 28 C-4 34 4 34 4 28" />
        </g>
        <path d="M30 -18 l4 -3 M34 -12 l5 -1" strokeWidth="1.3" />
      </>
    ),
    acento: <circle cx="25" cy="-24" r="3.4" />,
  },
  vasija: {
    nombre: "una vasija de barro",
    trazo: (
      <>
        {/* Boca abierta con su labio, cuello corto, cuerpo ancho y base plana. */}
        <path d="M-24 -54 C-14 -47 14 -47 24 -54" />
        <path d="M-17 -49 C-12 -42 -12 -37 -18 -31 C-46 -15 -54 14 -37 36 C-29 46 -21 50 -14 52 H14 C21 50 29 46 37 36 C54 14 46 -15 18 -31 C12 -37 12 -42 17 -49" />
        {/* Una sola línea incisa en el hombro, simple. */}
        <path d="M-39 -8 C-14 0 14 0 39 -8" strokeWidth="1.5" />
        <path d="M-26 60 C-10 64 10 64 26 60" strokeWidth="1.3" />
      </>
    ),
    acento: <circle cx="0" cy="18" r="3.4" />,
  },
  grabado: {
    nombre: "un grabado en su marco y una gubia",
    trazo: (
      <>
        <rect x="-52" y="-60" width="104" height="88" rx="2" />
        <rect x="-42" y="-50" width="84" height="68" />
        {/* La imagen impresa: un paisaje en tallas paralelas. */}
        <path d="M-42 8 C-26 -12 -10 -6 2 -20 C12 -32 26 -22 42 -28" />
        <path d="M-34 14 C-20 2 -8 6 4 -6 M-18 18 C-4 10 10 10 26 2 M10 -12 C20 -18 30 -14 38 -18" strokeWidth="1.3" />
        {/* La gubia, abajo del marco. */}
        <rect x="-50" y="40" width="40" height="12" rx="6" />
        <path d="M-10 46 H32 M32 46 L40 42 M32 46 L40 50" />
      </>
    ),
    acento: <circle cx="22" cy="-34" r="4" />,
  },
  cultura: {
    nombre: "un escenario con su telón",
    trazo: (
      <>
        <path d="M-54 48 V-26 C-54 -56 54 -56 54 -26 V48" />
        <path d="M-46 -34 C-42 -6 -38 22 -28 44 M-46 -34 C-32 -26 -22 -16 -16 -2" />
        <path d="M46 -34 C42 -6 38 22 28 44 M46 -34 C32 -26 22 -16 16 -2" />
        <path d="M-64 48 H64 M-56 58 H56" />
      </>
    ),
    acento: <circle cx="0" cy="22" r="3.6" />,
  },
  historia: {
    nombre: "una llave antigua",
    trazo: (
      <>
        <circle cx="-34" cy="0" r="19" />
        <circle cx="-34" cy="0" r="7" />
        <path d="M-15 0 H54" />
        <path d="M40 0 V16 H48 V0 M26 0 V11 H33 V0" />
        <path d="M-6 -6 V6 M2 -6 V6" strokeWidth="1.3" />
      </>
    ),
    acento: <circle cx="54" cy="0" r="3.4" />,
  },
  archivo: {
    nombre: "un documento con su sello",
    trazo: (
      <>
        <path d="M-40 -58 H22 L42 -38 V54 H-40 Z" />
        <path d="M22 -58 V-38 H42" />
        <path d="M-28 -32 H10 M-28 -18 H30 M-28 -4 H30 M-28 10 H16" strokeWidth="1.3" />
        <circle cx="16" cy="34" r="13" />
        <path d="M10 46 L5 62 M22 46 L27 62" />
      </>
    ),
    acento: <circle cx="16" cy="34" r="4" />,
  },
};

// ---------------------------------------------------------------- Identidad de cada moneda

/** La forma del canto y cómo está trabajado el borde, distinta para cada anfitrión. */
type Forma = "circulo" | "octogono" | "decagono" | "hexagono" | "festoneada" | "heptagono" | "a-mano";
type Canto = "estrias" | "perlas" | "liso";
const ESTILOS: Record<string, { forma: Forma; canto: Canto }> = {
  escultura: { forma: "circulo", canto: "perlas" },
  camara: { forma: "octogono", canto: "estrias" },
  radio: { forma: "circulo", canto: "estrias" },
  fosil: { forma: "festoneada", canto: "liso" },
  pintura: { forma: "decagono", canto: "perlas" },
  bienal: { forma: "heptagono", canto: "estrias" },
  vasija: { forma: "a-mano", canto: "liso" },
  grabado: { forma: "hexagono", canto: "liso" },
};

const p = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Un polígono de `n` lados con las puntas redondeadas. `r` es la distancia del centro a cada lado. */
function poligono(n: number, r: number, giro = -Math.PI / 2) {
  const R = r / Math.cos(Math.PI / n);
  const v = Array.from({ length: n }, (_, i) => [Math.cos(giro + (i * 2 * Math.PI) / n) * R, Math.sin(giro + (i * 2 * Math.PI) / n) * R]);
  const k = 0.14;
  const tramos = v.map((a, i) => {
    const antes = v[(i + n - 1) % n];
    const despues = v[(i + 1) % n];
    const entra = [a[0] + (antes[0] - a[0]) * k, a[1] + (antes[1] - a[1]) * k];
    const sale = [a[0] + (despues[0] - a[0]) * k, a[1] + (despues[1] - a[1]) * k];
    return `${i === 0 ? "M" : "L"}${p(entra[0], entra[1])} Q${p(a[0], a[1])} ${p(sale[0], sale[1])}`;
  });
  return `${tramos.join(" ")} Z`;
}

/** Una curva cerrada a partir de un radio que cambia con el ángulo. */
function polar(radio: (a: number) => number) {
  const pts = Array.from({ length: 180 }, (_, i) => {
    const a = (i / 180) * Math.PI * 2;
    const r = radio(a);
    return p(Math.cos(a) * r, Math.sin(a) * r);
  });
  return `M${pts.join(" L")} Z`;
}

/** Siete lados curvos de ancho parejo, como algunas monedas de verdad. */
function heptagono(r: number) {
  const n = 7;
  const R = r * 1.04;
  const v = Array.from({ length: n }, (_, i) => [Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / n) * R, Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / n) * R]);
  const ancho = Math.hypot(v[0][0] - v[3][0], v[0][1] - v[3][1]);
  return `M${p(v[0][0], v[0][1])} ${v.map((_, i) => `A${ancho.toFixed(1)} ${ancho.toFixed(1)} 0 0 1 ${p(v[(i + 1) % n][0], v[(i + 1) % n][1])}`).join(" ")} Z`;
}

/** El contorno de la moneda a una distancia `r` del centro. */
function contorno(forma: Forma, r: number) {
  switch (forma) {
    case "octogono":
      return poligono(8, r, -Math.PI / 2 + Math.PI / 8);
    case "decagono":
      return poligono(10, r);
    case "hexagono":
      return poligono(6, r - 4, 0);
    case "festoneada":
      return polar((a) => r - 6 * (1 - Math.abs(Math.cos(a * 8))) ** 1.5);
    case "heptagono":
      return heptagono(r);
    case "a-mano":
      // Como una pieza de barro hecha a mano: casi redonda, nunca perfecta.
      return polar((a) => r - 3 + 2.4 * Math.sin(a * 3 + 0.6) + 1.6 * Math.sin(a * 5 + 2.1) + 1.1 * Math.cos(a * 7));
    default:
      return polar(() => r);
  }
}

/** Mezcla dos colores hex. `t` = 0 da el primero y 1 el segundo. */
function mezclar(a: string, b: string, t: number) {
  const ca = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const cb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${ca.map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

/** El metal de la moneda: grafito sin anfitrión, y teñido con su color si lo hay. */
function metal(tono?: string) {
  if (!tono || !/^#[0-9a-f]{6}$/i.test(tono)) {
    return { canto: ["#8A8A86", "#4A4A48", "#2A2A29", "#141414"], cara: ["#4C4C4A", "#323231", "#232323", "#1A1A1A"], grafila: "#5A5A57", texto: "#8C8C88", huella: "#6E6E6A" };
  }
  const n = "#000000";
  const b = "#ffffff";
  return {
    canto: [mezclar(tono, b, 0.2), mezclar(tono, n, 0.45), mezclar(tono, n, 0.7), mezclar(tono, n, 0.86)],
    cara: [mezclar(tono, n, 0.5), mezclar(tono, n, 0.66), mezclar(tono, n, 0.76), mezclar(tono, n, 0.83)],
    grafila: mezclar(tono, n, 0.3),
    texto: mezclar(tono, "#E4E4DF", 0.45),
    huella: mezclar(tono, n, 0.15),
  };
}

/** Un número al azar, siempre el mismo para la misma semilla. */
function azar(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * La huella de cada moneda: un guilloché, ondas entrelazadas como las de un billete o una medalla.
 * Cuántas ondas tiene, qué tan altas son y cómo se cruzan sale del número del NFT y del anfitrión. No hay dos iguales.
 */
function huellaDe(numero: number, anfitrion = "") {
  let semilla = Math.imul(numero, 2654435761);
  for (const c of anfitrion) semilla = Math.imul(semilla ^ c.charCodeAt(0), 16777619);
  const r = azar(semilla);
  const k1 = 6 + Math.floor(r() * 14);
  const k2 = k1 + 2 + Math.floor(r() * 9);
  const a1 = 3 + r() * 4;
  const a2 = 1 + r() * 3;
  const fase = r() * Math.PI * 2;
  return [-5, 0, 5].map((corrimiento, j) =>
    polar((a) => 94 + corrimiento + a1 * Math.sin(k1 * a + fase + j * 0.9) + a2 * Math.sin(k2 * a - fase * 1.7 + j * 1.3)),
  );
}

/** Lo que dice el borde, con el nombre del anfitrión y el número de la moneda si los hay. Un nombre corto se repite tres veces para que las letras no queden separadas. */
function textoDelBorde(anfitrion?: string, numero?: number) {
  const quien = anfitrion?.trim() || "UMBRAL ABIERTO";
  const vuelta = `${quien} · ESTUVE AHÍ · `;
  const veces = Math.max(2, Math.round(64 / vuelta.length));
  const partes = Array.from({ length: veces }, () => vuelta);
  if (numero !== undefined) partes[0] = `${vuelta}Nº ${numero} · `;
  return partes.join("").trim();
}

/**
 * `chico`: sin el texto del borde, para la figurita de la colección.
 * `anfitrion`: nombre corto en mayúsculas del museo, la Bienal o la galería. Va en el borde en lugar de UMBRAL ABIERTO.
 * `tono`: color del anfitrión. Tiñe el metal y pinta el punto del motivo y las ondas. Tiene que leerse sobre fondo oscuro.
 * `numero`: el número del NFT. Va en el borde y arma la huella propia de esa moneda.
 * La forma y el canto salen del tema, así cada anfitrión tiene su moneda.
 */
export function Moneda({ tema, className = "", chico = false, anfitrion, tono, numero }: { tema: string; className?: string; chico?: boolean; anfitrion?: string; tono?: string; numero?: number }) {
  const id = useId().replace(/:/g, "");
  const [latidos, setLatidos] = useState(0);
  const latir = () => setLatidos((n) => n + 1);
  const u = (n: string) => `url(#mo-${n}-${id})`;
  const motivo = MOTIVOS[tema];
  const { forma, canto } = ESTILOS[tema] ?? { forma: "circulo" as Forma, canto: "estrias" as Canto };
  const m = metal(tono);
  const borde = textoDelBorde(anfitrion, numero);
  // El texto da una vuelta de 712. Hasta 72 letras entra a 10,5 px. Si es más largo, se achica para que nunca se pise.
  const letra = borde.length > 72 ? Math.max(7, (10.5 * 72) / borde.length) : undefined;
  const estilo = tono ? ({ "--mo-acento": tono, "--mo-onda": tono } as CSSProperties) : undefined;
  const quien = anfitrion?.trim() || "UMBRAL ABIERTO";
  const exterior = contorno(forma, 151);

  return (
    <svg
      className={`moneda ${chico ? "moneda-chica" : ""} ${className}`}
      style={estilo}
      viewBox="-160 -160 320 320"
      role="img"
      aria-label={`Moneda del UMBRAL ABIERTO${motivo ? `, con ${motivo.nombre}` : ""}, de ${quien}${numero !== undefined ? `, número ${numero}` : ""}`}
      onClick={latir}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && latir()}
      tabIndex={chico ? -1 : 0}
    >
      <defs>
        {/* Canto: el metal con un reflejo arriba a la izquierda. */}
        <linearGradient id={`mo-canto-${id}`} x1="0" y1="0" x2="1" y2="1">
          {m.canto.map((c, i) => (
            <stop key={i} offset={[0, 0.35, 0.7, 1][i]} stopColor={c} />
          ))}
        </linearGradient>
        {/* Cara: el mismo metal, con la luz arriba a la izquierda. */}
        <radialGradient id={`mo-cara-${id}`} cx=".34" cy=".3" r=".85">
          {m.cara.map((c, i) => (
            <stop key={i} offset={[0, 0.45, 0.8, 1][i]} stopColor={c} />
          ))}
        </radialGradient>
        <linearGradient id={`mo-borde-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".7" />
          <stop offset=".5" stopColor="#000" stopOpacity="0" />
          <stop offset=".5" stopColor="#F2F2EE" stopOpacity="0" />
          <stop offset="1" stopColor="#F2F2EE" stopOpacity=".35" />
        </linearGradient>
        {/* Relieve: luz arriba a la izquierda y sombra abajo a la derecha. */}
        <filter id={`mo-relieve-${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feOffset in="SourceAlpha" dx="-1" dy="-1" result="a" />
          <feFlood floodColor="#F2F2EE" floodOpacity=".35" />
          <feComposite in2="a" operator="in" result="luz" />
          <feOffset in="SourceAlpha" dx="1.4" dy="1.6" result="b" />
          <feGaussianBlur in="b" stdDeviation=".6" result="bb" />
          <feFlood floodColor="#000" floodOpacity=".9" />
          <feComposite in2="bb" operator="in" result="sombra" />
          <feMerge>
            <feMergeNode in="sombra" />
            <feMergeNode in="luz" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/* Grano muy fino del metal. */}
        <filter id={`mo-grano-${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 .9  0 0 0 0 .9  0 0 0 0 .88  0 0 0 .07 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <clipPath id={`mo-forma-${id}`}>
          <path d={exterior} />
        </clipPath>
        <path id={`mo-giro-${id}`} d="M0 -114 A114 114 0 1 1 -0.1 -114" />
      </defs>

      {/* Canto, con la forma de esta moneda y su borde trabajado. */}
      <path d={exterior} fill={u("canto")} />
      {canto === "estrias" && <path d={ESTRIAS} stroke="#000" strokeOpacity=".5" strokeWidth={chico ? 3 : 1.6} clipPath={u("forma")} />}
      {canto === "liso" && <path d={contorno(forma, 146)} fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="1.2" />}

      {/* Cara, levemente hundida, y la gráfila en relieve. */}
      <path d={contorno(forma, 140)} fill={u("cara")} />
      <path d={contorno(forma, 140)} fill="#000" filter={u("grano")} />
      <path d={contorno(forma, 139)} fill="none" stroke={u("borde")} strokeWidth="3" />
      {canto === "perlas" && (
        <g fill={m.grafila} filter={u("relieve")}>
          {Array.from({ length: chico ? 28 : 48 }, (_, i) => {
            const a = (i / (chico ? 28 : 48)) * Math.PI * 2;
            return <circle key={i} cx={(Math.cos(a) * 131).toFixed(1)} cy={(Math.sin(a) * 131).toFixed(1)} r={chico ? 4 : 2.6} />;
          })}
        </g>
      )}
      {canto !== "perlas" && <path d={contorno(forma, 129)} fill="none" stroke={m.grafila} strokeWidth={chico ? 5 : 3.5} filter={u("relieve")} />}
      {/* La huella de esta moneda, que sale de su número. Sin número, un anillo punteado. */}
      {!chico &&
        (numero !== undefined ? (
          <g fill="none" stroke={m.huella} strokeWidth="1.1" opacity=".75">
            {huellaDe(numero, quien).map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        ) : (
          <circle r="98" fill="none" stroke="#3A3A3A" strokeWidth="1" strokeDasharray="2 5" />
        ))}

      {/* Onda que sale del centro, y el latido al tocarla. */}
      <circle r="40" className="mo-onda" fill="none" />
      {latidos > 0 && (
        <g key={latidos} fill="none">
          <circle r="40" className="mo-latido" />
          <circle r="40" className="mo-latido mo-latido-2" />
        </g>
      )}

      {!chico && (
        <g filter={u("relieve")}>
          <text className="mo-texto" style={{ fill: m.texto, ...(letra ? { fontSize: `${letra.toFixed(2)}px` } : {}) }}>
            <textPath href={`#mo-giro-${id}`} startOffset="0" textLength="712" lengthAdjust="spacing">
              {borde}
            </textPath>
          </text>
        </g>
      )}

      {/* El motivo al centro, en trazo fino, con un punto de acento. */}
      <g className="mo-motivo" filter={u("relieve")} transform={chico ? "scale(1.3)" : "scale(1.15)"}>
        {motivo ? (
          <>
            <g fill="none" stroke="#E4E4DF" strokeWidth={chico ? 3.2 : 2.2} strokeLinecap="round" strokeLinejoin="round">
              {motivo.trazo}
            </g>
            <g className="mo-acento">{motivo.acento}</g>
          </>
        ) : (
          <g transform="scale(.6) translate(17.5 -6.5)">
            {CONTORNOS.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="#E4E4DF" strokeWidth={chico ? 5 : 3.4} strokeLinecap="round" strokeLinejoin="round" />
            ))}
            <path d={ESTRELLA} className="mo-acento" />
          </g>
        )}
      </g>
    </svg>
  );
}
