// La moneda de cada encuentro: una medalla de grafito en relieve, como el sello "Estuve ahí",
// con el motivo del encuentro al centro en trazo fino. Cada tema tiene su dibujo, y uno que no
// se conoce lleva el isotipo de UMBRAL. Late al tocarla. Sin fotos ni dependencias.
import { useId, useState, type ReactNode } from "react";
import { CONTORNOS, ESTRELLA } from "./Isotipo";
import "./Moneda.css";

/** Las estrías del canto. */
const ESTRIAS = Array.from({ length: 96 }, (_, i) => {
  const a = (i / 96) * Math.PI * 2;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return `M${(c * 141).toFixed(1)} ${(s * 141).toFixed(1)} L${(c * 151).toFixed(1)} ${(s * 151).toFixed(1)}`;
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
};

/** `chico`: sin el texto del borde, para la figurita de la colección. */
export function Moneda({ tema, className = "", chico = false }: { tema: string; className?: string; chico?: boolean }) {
  const id = useId().replace(/:/g, "");
  const [latidos, setLatidos] = useState(0);
  const latir = () => setLatidos((n) => n + 1);
  const u = (n: string) => `url(#mo-${n}-${id})`;
  const motivo = MOTIVOS[tema];

  return (
    <svg
      className={`moneda ${chico ? "moneda-chica" : ""} ${className}`}
      viewBox="-160 -160 320 320"
      role="img"
      aria-label={`Moneda del encuentro${motivo ? `, con ${motivo.nombre}` : ""}, de UMBRAL ABIERTO`}
      onClick={latir}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && latir()}
      tabIndex={chico ? -1 : 0}
    >
      <defs>
        {/* Canto: grafito con un reflejo arriba a la izquierda. */}
        <linearGradient id={`mo-canto-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8A8A86" />
          <stop offset=".35" stopColor="#4A4A48" />
          <stop offset=".7" stopColor="#2A2A29" />
          <stop offset="1" stopColor="#141414" />
        </linearGradient>
        {/* Cara: grafito con la luz arriba a la izquierda. */}
        <radialGradient id={`mo-cara-${id}`} cx=".34" cy=".3" r=".85">
          <stop offset="0" stopColor="#4C4C4A" />
          <stop offset=".45" stopColor="#323231" />
          <stop offset=".8" stopColor="#232323" />
          <stop offset="1" stopColor="#1A1A1A" />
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
        <path id={`mo-giro-${id}`} d="M0 -114 A114 114 0 1 1 -0.1 -114" />
      </defs>

      {/* Canto con estrías. */}
      <circle r="152" fill={u("canto")} />
      <path d={ESTRIAS} stroke="#000" strokeOpacity=".5" strokeWidth={chico ? 3 : 1.6} />

      {/* Cara, levemente hundida, y la gráfila en relieve. */}
      <circle r="140" fill={u("cara")} />
      <circle r="140" fill="#000" filter={u("grano")} />
      <circle r="139" fill="none" stroke={u("borde")} strokeWidth="3" />
      <circle r="129" fill="none" stroke="#5A5A57" strokeWidth={chico ? 5 : 3.5} filter={u("relieve")} />
      {!chico && <circle r="98" fill="none" stroke="#3A3A3A" strokeWidth="1" strokeDasharray="2 5" />}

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
          <text className="mo-texto">
            <textPath href={`#mo-giro-${id}`} startOffset="0" textLength="712" lengthAdjust="spacing">
              UMBRAL ABIERTO · ESTUVE AHÍ · UMBRAL ABIERTO · ESTUVE AHÍ ·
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
