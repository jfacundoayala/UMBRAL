// The seal of each UMBRAL ABIERTO: a round medal in relief, in its host's material,
// with its motif in the center in a fine line. Each theme has its drawing, and one that is not
// known carries the UMBRAL isotype. It pulses when tapped. The ones Lucía already drew use her image (IMAGENES).
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { LOGO_ALTO, LOGO_ANCHO, LOGO_CLARO, LOGO_OSCURO } from "./logo";
import "./Moneda.css";

/** The ridges of the edge. They are long and are clipped by the seal's circle. */
const ESTRIAS = Array.from({ length: 96 }, (_, i) => {
  const a = (i / 96) * Math.PI * 2;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return `M${(c * 128).toFixed(1)} ${(s * 128).toFixed(1)} L${(c * 172).toFixed(1)} ${(s * 172).toFixed(1)}`;
}).join(" ");

/** Spiral of the fossil (an ammonite), from the outside toward the center. */
const ESPIRAL = (() => {
  const puntos: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 5.2;
    const r = 58 * Math.exp(-0.16 * t);
    puntos.push(`${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`);
  }
  return `M${puntos.join(" L")}`;
})();

/** Ribs of the ammonite: short lines on the first turn. */
const COSTILLAS = Array.from({ length: 14 }, (_, i) => {
  const t = (i / 14) * Math.PI * 2;
  const r1 = 58 * Math.exp(-0.16 * t);
  const r2 = 58 * Math.exp(-0.16 * (t + Math.PI * 2));
  const c = Math.cos(t);
  const s = Math.sin(t);
  return `M${(c * r1).toFixed(1)} ${(s * r1).toFixed(1)} L${(c * (r2 + 3)).toFixed(1)} ${(s * (r2 + 3)).toFixed(1)}`;
}).join(" ");

/** Each motif is drawn in a box of about 130 on a side, centered on 0 0. */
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
  // Our own drawings, without copying logos, borders or real designs.
  bienal: {
    nombre: "un bloque a medio tallar y una gubia",
    trazo: (
      <>
        {/* The block below, still uncarved, with its grain. */}
        <path d="M-44 58 V14 H34 V58 Z" />
        <path d="M-36 28 H-8 M-30 40 H18 M-36 50 H2" strokeWidth="1.3" />
        {/* The shape emerging from the top of the block. */}
        <path d="M-32 14 C-38 -10 -22 -26 -12 -40 C-2 -56 18 -54 16 -36 C14 -22 2 -10 14 14" />
        <path d="M-4 -30 C0 -24 0 -18 -4 -12" strokeWidth="1.3" />
        {/* The gouge, resting where it is being carved. */}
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
        {/* Open mouth with its lip, short neck, wide body and flat base. */}
        <path d="M-24 -54 C-14 -47 14 -47 24 -54" />
        <path d="M-17 -49 C-12 -42 -12 -37 -18 -31 C-46 -15 -54 14 -37 36 C-29 46 -21 50 -14 52 H14 C21 50 29 46 37 36 C54 14 46 -15 18 -31 C12 -37 12 -42 17 -49" />
        {/* A single incised line on the shoulder, simple. */}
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
        {/* The gouge, below the frame. */}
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
        <path d="M-54 48 V-30 C-54 -58 54 -58 54 -30 V48" />
        <path d="M-46 -40 C-32 -32 -16 -32 0 -38 C16 -32 32 -32 46 -40" />
        <path d="M-46 -40 V48 M-46 -36 C-28 -30 -24 -16 -36 0 C-40 14 -42 32 -46 48 M-42 -2 L-34 4" />
        <path d="M46 -40 V48 M46 -36 C28 -30 24 -16 36 0 C40 14 42 32 46 48 M42 -2 L34 4" />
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

// ---------------------------------------------------------------- Identity of each seal

/**
 * The whole collection is round (Lucía's identity, 28 Nov). Each institution is distinguished by its material:
 * colors, texture, edge and relief. Matte finishes, natural patinas and soft light, as in a museum catalogue.
 */
type Textura = "grano" | "piedra" | "papel" | "textil" | "organico" | "patina";
type Canto = "estrias" | "perlas" | "liso";
type Material = {
  nombre: string;
  /** From the outer rim to the inner: light, middle, shadow, ground. */
  canto: string[];
  /** The face, from light to shadow. */
  cara: string[];
  grafila: string;
  /** The motif's stroke and the rim text. On light stone they go dark. */
  motivo: string;
  texto: string;
  huella: string;
  textura: Textura;
  bordeTrabajado: Canto;
  /** A second color, for the patina or the grain. */
  segundo?: string;
  /** Light materials: the relief is marked with shadow and not with light. */
  claro?: boolean;
};

const MATERIALES: Record<string, Material> = {
  camara: {
    nombre: "bronce envejecido",
    canto: ["#B39770", "#7E6645", "#5C4A32", "#3F3223"],
    cara: ["#8F7350", "#76603F", "#5F4C33", "#4A3B28"],
    grafila: "#A48863",
    motivo: "#E9DCC0",
    texto: "#DCCAA6",
    huella: "#A88E66",
    textura: "grano",
    bordeTrabajado: "estrias",
  },
  cultura: {
    nombre: "piedra caliza",
    canto: ["#EFE8D9", "#D2C7AF", "#B8AC92", "#9C9078"],
    cara: ["#E6DECD", "#D7CDB7", "#C6BBA2", "#B5AA8F"],
    grafila: "#A89C81",
    motivo: "#4F493B",
    texto: "#5E5747",
    huella: "#9B8F76",
    textura: "piedra",
    bordeTrabajado: "liso",
    segundo: "#8C8270",
    claro: true,
  },
  pintura: {
    nombre: "cobre oscuro y bordó",
    canto: ["#A9674C", "#7C4130", "#5E2C25", "#45201D"],
    cara: ["#7E4433", "#6A3529", "#592A26", "#4A2023"],
    grafila: "#9C5C45",
    motivo: "#F1DCCB",
    texto: "#E2BCA6",
    huella: "#8A3440",
    textura: "grano",
    bordeTrabajado: "perlas",
  },
  historia: {
    nombre: "bronce con pátina oliva",
    canto: ["#A08A5C", "#76683F", "#59522F", "#403C24"],
    cara: ["#7D6B45", "#685A3B", "#555032", "#44432A"],
    grafila: "#918A5E",
    motivo: "#EAE1C6",
    texto: "#D5CCA7",
    huella: "#717D50",
    textura: "patina",
    bordeTrabajado: "perlas",
    segundo: "#6E7C4C",
  },
  archivo: {
    nombre: "metal envejecido y papel",
    canto: ["#A29D90", "#7A756B", "#5D5950", "#45423B"],
    cara: ["#7D786D", "#6A655B", "#59554B", "#49463E"],
    grafila: "#8F8A7E",
    motivo: "#F0E9D8",
    texto: "#DAD3C1",
    huella: "#918A7A",
    textura: "papel",
    bordeTrabajado: "liso",
  },
  vasija: {
    nombre: "terracota",
    canto: ["#C47E5C", "#9A5837", "#7A432A", "#5C3220"],
    cara: ["#A9603F", "#934F33", "#7D422B", "#693724"],
    grafila: "#B8704E",
    motivo: "#F6E5D4",
    texto: "#EFD0B9",
    huella: "#C78967",
    textura: "textil",
    bordeTrabajado: "liso",
  },
  fosil: {
    nombre: "verde mineral",
    canto: ["#86997D", "#5B7054", "#465942", "#334231"],
    cara: ["#5F7459", "#4F624A", "#41523E", "#354433"],
    grafila: "#768C6E",
    motivo: "#E5EBD8",
    texto: "#CBD7BD",
    huella: "#819779",
    textura: "organico",
    bordeTrabajado: "liso",
  },
  bienal: {
    nombre: "piedra tallada y metal patinado",
    canto: ["#7F8F7F", "#5F6F61", "#4B594D", "#39453B"],
    cara: ["#ABA493", "#999281", "#878070", "#766F60"],
    grafila: "#66766A",
    motivo: "#2E2B24",
    texto: "#36332B",
    huella: "#6F6959",
    textura: "piedra",
    bordeTrabajado: "estrias",
    segundo: "#5B5546",
    claro: true,
  },
  // The MUSEUM and the gallery stay outside the initial collection, but their sample seals can still be seen.
  escultura: {
    nombre: "bronce",
    canto: ["#B88A68", "#87603F", "#634530", "#463122"],
    cara: ["#94694A", "#7C573C", "#664731", "#523927"],
    grafila: "#A97E5D",
    motivo: "#EDDCC8",
    texto: "#DEC4AA",
    huella: "#AD8564",
    textura: "grano",
    bordeTrabajado: "perlas",
  },
  grabado: {
    nombre: "grafito",
    canto: ["#8E8D87", "#5E5D59", "#41403D", "#2C2B29"],
    cara: ["#5A5955", "#494845", "#3B3A38", "#302F2D"],
    grafila: "#6E6D68",
    motivo: "#E6E4DC",
    texto: "#C9C7BE",
    huella: "#7A7973",
    textura: "grano",
    bordeTrabajado: "liso",
  },
};

/**
 * The seals Lucía drew (plate of 28 Nov), cropped round in public/monedas.
 * If the theme has its own, the face is that image. If not, it is drawn as before.
 */
const IMAGENES: Record<string, string> = {
  camara: "una cámara de fotos y ondas de sonido",
  pintura: "un rostro tallado bajo un manto",
  historia: "una rama con hojas y brotes",
  archivo: "documentos escritos a mano",
  vasija: "una vasija de barro y un tejido con rombos",
  fosil: "una hoja con sus nervaduras",
  bienal: "arcos de piedra que se cruzan",
};

/** With no known theme: graphite, like the usual seal. */
const GRAFITO: Material = MATERIALES.grabado;

/** A circle as a closed path (for clips and strokes). */
const circulo = (r: number) => `M${r} 0 A${r} ${r} 0 1 1 ${-r} 0 A${r} ${r} 0 1 1 ${r} 0 Z`;

/** A closed curve from a radius that changes with the angle. */
function polar(radio: (a: number) => number) {
  const pts = Array.from({ length: 180 }, (_, i) => {
    const a = (i / 180) * Math.PI * 2;
    const r = radio(a);
    return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  });
  return `M${pts.join(" L")} Z`;
}

/** A random number, always the same for the same seed. */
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
 * Each seal's own pattern: a guilloche, interwoven waves like those of a banknote or a medal.
 * How many waves it has, how high they are and how they cross comes from the seal's number and the host. No two are alike.
 */
export function tramaDe(numero: number, anfitrion = "", base = 94, escala = 1) {
  let semilla = Math.imul(numero, 2654435761);
  for (const c of anfitrion) semilla = Math.imul(semilla ^ c.charCodeAt(0), 16777619);
  const r = azar(semilla);
  const k1 = 6 + Math.floor(r() * 14);
  const k2 = k1 + 2 + Math.floor(r() * 9);
  const a1 = 3 + r() * 4;
  const a2 = 1 + r() * 3;
  const fase = r() * Math.PI * 2;
  return [-5, 0, 5].map((corrimiento, j) =>
    polar((a) => base + escala * (corrimiento + a1 * Math.sin(k1 * a + fase + j * 0.9) + a2 * Math.sin(k2 * a - fase * 1.7 + j * 1.3))),
  );
}

/** What distinguishes each place's seal, in words: what it is made of and what it has drawn on it. */
export function rasgosDe(tema: string) {
  return { material: (MATERIALES[tema] ?? GRAFITO).nombre, dibujo: IMAGENES[tema] ?? MOTIVOS[tema]?.nombre ?? "el isotipo de UMBRAL" };
}

/** What the rim says, with the host's name and the seal's number if there are any. A short name is repeated so the letters are not left apart. */
function textoDelBorde(anfitrion?: string, numero?: number) {
  const quien = anfitrion?.trim() || "UMBRAL ABIERTO";
  const vuelta = `${quien} · ESTUVE AHÍ · `;
  const veces = Math.max(2, Math.round(64 / vuelta.length));
  const partes = Array.from({ length: veces }, () => vuelta);
  if (numero !== undefined) partes[0] = `${vuelta}Nº ${numero} · `;
  return partes.join("").trim();
}

/** The material's texture, like a filter clipped to the face. Very subtle: it should be felt, not seen. */
function Textura({ id, m }: { id: string; m: Material }) {
  const f = `mo-textura-${id}`;
  switch (m.textura) {
    case "piedra":
      // Pores and specks of the stone: fine noise with dark spots.
      return (
        <filter id={f}>
          <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="11" />
          <feColorMatrix values={`0 0 0 0 ${hex(m.segundo ?? "#000", 0)}  0 0 0 0 ${hex(m.segundo ?? "#000", 1)}  0 0 0 0 ${hex(m.segundo ?? "#000", 2)}  1.6 0 0 0 -.62`} />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      );
    case "papel":
      // Long horizontal fibers, like old paper.
      return (
        <filter id={f}>
          <feTurbulence type="fractalNoise" baseFrequency=".02 .35" numOctaves="2" seed="3" />
          <feColorMatrix values="0 0 0 0 .95  0 0 0 0 .93  0 0 0 0 .88  .55 0 0 0 -.24" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      );
    case "organico":
      // Organic relief: large, soft veins, like a rock with its fossil.
      return (
        <filter id={f}>
          <feTurbulence type="turbulence" baseFrequency=".03" numOctaves="3" seed="5" />
          <feColorMatrix values="0 0 0 0 .1  0 0 0 0 .14  0 0 0 0 .09  1.4 0 0 0 -.45" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      );
    case "patina":
      // Spots of olive patina on the bronze.
      return (
        <filter id={f}>
          <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="17" />
          <feColorMatrix values={`0 0 0 0 ${hex(m.segundo ?? "#6E7C4C", 0)}  0 0 0 0 ${hex(m.segundo ?? "#6E7C4C", 1)}  0 0 0 0 ${hex(m.segundo ?? "#6E7C4C", 2)}  1.3 0 0 0 -.62`} />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      );
    default:
      // Very fine grain of the metal (it also serves as the base for the terracotta).
      return (
        <filter id={f}>
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 .9  0 0 0 0 .9  0 0 0 0 .88  0 0 0 .08 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      );
  }
}

/** One channel of a hex color, from 0 to 1, for the color matrices. */
function hex(c: string, canal: number) {
  return (parseInt(c.slice(1 + canal * 2, 3 + canal * 2), 16) / 255).toFixed(3);
}

/**
 * `chico`: without the rim text, for the collection's small figure.
 * `anfitrion`: the institution's short name in capitals. It goes on the rim instead of UMBRAL ABIERTO.
 * `tono`: the host's accent color. It paints the motif's dot and the waves.
 * `numero`: the seal's number. It goes on the rim, quietly, and builds that seal's own pattern.
 * The material comes from the theme, so each institution has its seal inside the same family.
 */
export function Moneda({ tema, className = "", chico = false, anfitrion, tono, numero }: { tema: string; className?: string; chico?: boolean; anfitrion?: string; tono?: string; numero?: number }) {
  const id = useId().replace(/:/g, "");
  const [latidos, setLatidos] = useState(0);
  const latir = () => setLatidos((n) => n + 1);
  const u = (n: string) => `url(#mo-${n}-${id})`;
  const motivo = MOTIVOS[tema];
  const m = MATERIALES[tema] ?? GRAFITO;
  const borde = textoDelBorde(anfitrion, numero);
  // The text goes around a circle of 712. Up to 72 letters fit at 10.5 px. If it is longer, it shrinks so it never overlaps.
  const letra = borde.length > 72 ? Math.max(7, (10.5 * 72) / borde.length) : undefined;
  const estilo = { "--mo-luz": m.motivo, ...(tono ? { "--mo-acento": tono, "--mo-onda": tono } : {}) } as CSSProperties;
  const quien = anfitrion?.trim() || "UMBRAL ABIERTO";
  // On the light stone the relief shows more with shadow; on the metal, with a matte light.
  const luz = m.claro ? 0.5 : 0.22;
  const sombra = m.claro ? 0.45 : 0.6;
  const imagen = IMAGENES[tema];

  if (imagen) {
    return (
      <svg
        className={`moneda moneda-imagen ${chico ? "moneda-chica" : ""} ${className}`}
        style={estilo}
        viewBox="-160 -160 320 320"
        role="img"
        aria-label={`Moneda del UMBRAL ABIERTO, con ${imagen}, de ${quien}${numero !== undefined ? `, número ${numero}` : ""}`}
        onClick={latir}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && latir()}
        tabIndex={chico ? -1 : 0}
      >
        <defs>
          <clipPath id={`mo-forma-${id}`}>
            <circle r="151" />
          </clipPath>
        </defs>
        <image href={`${import.meta.env.BASE_URL}monedas/${chico ? "" : "grande/"}${tema}.webp`} x="-151" y="-151" width="302" height="302" preserveAspectRatio="xMidYMid slice" clipPath={u("forma")} />
        {/* The pulse when it is tapped, as on the others. */}
        {latidos > 0 && (
          <g key={latidos} fill="none">
            <circle r="40" className="mo-latido" />
            <circle r="40" className="mo-latido mo-latido-2" />
          </g>
        )}
        {/* This seal's number, small, at the bottom, between the name and the edge. */}
        {!chico && numero !== undefined && (
          <g>
            <rect x="-21" y="135" width="42" height="14" rx="7" fill="#1E1B18" fillOpacity=".6" />
            <text y="145.3" textAnchor="middle" fontFamily="var(--sans)" fontSize="9.5" fontWeight="600" letterSpacing="1.2" fill="#F2EDE1">
              Nº {numero}
            </text>
          </g>
        )}
      </svg>
    );
  }

  return (
    <svg
      className={`moneda ${chico ? "moneda-chica" : ""} ${className}`}
      style={estilo}
      viewBox="-160 -160 320 320"
      role="img"
      aria-label={`Moneda del UMBRAL ABIERTO, de ${m.nombre}${motivo ? `, con ${motivo.nombre}` : ""}, de ${quien}${numero !== undefined ? `, número ${numero}` : ""}`}
      onClick={latir}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && latir()}
      tabIndex={chico ? -1 : 0}
    >
      <defs>
        {/* Edge: the material with a soft light at the top left. */}
        <linearGradient id={`mo-canto-${id}`} x1="0" y1="0" x2="1" y2="1">
          {m.canto.map((c, i) => (
            <stop key={i} offset={[0, 0.35, 0.7, 1][i]} stopColor={c} />
          ))}
        </linearGradient>
        {/* Face: matte, with the light spread wide. */}
        <radialGradient id={`mo-cara-${id}`} cx=".36" cy=".32" r=".9">
          {m.cara.map((c, i) => (
            <stop key={i} offset={[0, 0.45, 0.8, 1][i]} stopColor={c} />
          ))}
        </radialGradient>
        <linearGradient id={`mo-borde-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".45" />
          <stop offset=".5" stopColor="#000" stopOpacity="0" />
          <stop offset=".5" stopColor="#F2EDE1" stopOpacity="0" />
          <stop offset="1" stopColor="#F2EDE1" stopOpacity=".25" />
        </linearGradient>
        {/* Relieve: luz mate arriba a la izquierda y sombra blanda abajo a la derecha. */}
        <filter id={`mo-relieve-${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feOffset in="SourceAlpha" dx="-1" dy="-1" result="a" />
          <feFlood floodColor="#F2EDE1" floodOpacity={luz} />
          <feComposite in2="a" operator="in" result="luz" />
          <feOffset in="SourceAlpha" dx="1.2" dy="1.4" result="b" />
          <feGaussianBlur in="b" stdDeviation=".8" result="bb" />
          <feFlood floodColor="#000" floodOpacity={sombra} />
          <feComposite in2="bb" operator="in" result="sombra" />
          <feMerge>
            <feMergeNode in="sombra" />
            <feMergeNode in="luz" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <Textura id={id} m={m} />
        {m.textura === "textil" && (
          // The weave of a textile, very soft on the terracotta.
          <pattern id={`mo-trama-${id}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 1.75 H7 M0 5.25 H7" stroke="#3A1E12" strokeOpacity=".16" strokeWidth="1.4" />
            <path d="M1.75 0 V3.5 M5.25 3.5 V7" stroke="#F6E5D4" strokeOpacity=".1" strokeWidth="1.4" />
          </pattern>
        )}
        <clipPath id={`mo-forma-${id}`}>
          <circle r="151" />
        </clipPath>
        <path id={`mo-giro-${id}`} d="M0 -114 A114 114 0 1 1 -0.1 -114" />
      </defs>

      {/* Round edge, with its worked rim. */}
      <circle r="151" fill={u("canto")} />
      {m.bordeTrabajado === "estrias" && <path d={ESTRIAS} stroke="#000" strokeOpacity=".32" strokeWidth={chico ? 3 : 1.5} clipPath={u("forma")} />}
      {m.bordeTrabajado === "liso" && <circle r="146" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="1.2" />}

      {/* Face, slightly recessed, with its material's texture and the beading in relief. */}
      <circle r="140" fill={u("cara")} />
      <circle r="140" fill="#000" filter={u("textura")} />
      {m.textura === "textil" && <circle r="140" fill={u("trama")} />}
      <path d={circulo(139)} fill="none" stroke={u("borde")} strokeWidth="3" />
      {m.bordeTrabajado === "perlas" && (
        <g fill={m.grafila} filter={u("relieve")}>
          {Array.from({ length: chico ? 28 : 48 }, (_, i) => {
            const a = (i / (chico ? 28 : 48)) * Math.PI * 2;
            return <circle key={i} cx={(Math.cos(a) * 131).toFixed(1)} cy={(Math.sin(a) * 131).toFixed(1)} r={chico ? 4 : 2.6} />;
          })}
        </g>
      )}
      {m.bordeTrabajado !== "perlas" && <circle r="129" fill="none" stroke={m.grafila} strokeWidth={chico ? 5 : 3.5} filter={u("relieve")} />}
      {/* This seal's own pattern, which comes from its number. With no number, a dotted ring. */}
      {!chico &&
        (numero !== undefined ? (
          <g fill="none" stroke={m.huella} strokeWidth="1.1" opacity=".7">
            {tramaDe(numero, quien).map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        ) : (
          <circle r="98" fill="none" stroke={m.huella} strokeOpacity=".6" strokeWidth="1" strokeDasharray="2 5" />
        ))}

      {/* A wave that comes out of the center, and the pulse when it is tapped. */}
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

      {/* The motif in the center, in a fine line, with an accent dot. */}
      <g className="mo-motivo" filter={u("relieve")} transform={chico ? "scale(1.3)" : "scale(1.15)"}>
        {motivo ? (
          <>
            <g fill="none" stroke={m.motivo} strokeWidth={chico ? 3.2 : 2.2} strokeLinecap="round" strokeLinejoin="round">
              {motivo.trazo}
            </g>
            <g className="mo-acento">{motivo.acento}</g>
          </>
        ) : (
          <g transform={`scale(${(chico ? 150 : 120) / LOGO_ANCHO}) translate(${-LOGO_ANCHO / 2} ${-LOGO_ALTO / 2})`}>
            <path d={LOGO_CLARO} fill={m.motivo} fillOpacity=".4" fillRule="evenodd" />
            <path d={LOGO_OSCURO} fill={m.motivo} fillRule="evenodd" />
          </g>
        )}
      </g>
    </svg>
  );
}
