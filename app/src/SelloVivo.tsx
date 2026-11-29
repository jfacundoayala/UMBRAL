// El sello "Estuve ahí" como una medalla de piedra verde, del color de UMBRAL: canto con estrías, cara con luz arriba a la izquierda,
// el logo y los textos en relieve y una sombra debajo. Sigue vivo: anillos que giran, el logo que respira,
// ondas que salen del centro y un latido al tocarlo. Se puede arrastrar y girar; el brillo sigue el giro.
import { useId, useState } from "react";
import { Movible } from "./Movible";
// Los contornos y el centro salen del isotipo (Isotipo.tsx), así el sello sigue siempre al logo.
import { CONTORNOS as TRAZOS, ESTRELLA } from "./Isotipo";


/** Las estrías del canto, como en una moneda. */
const ESTRIAS = Array.from({ length: 96 }, (_, i) => {
  const a = (i / 96) * Math.PI * 2;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return `M${(c * 141).toFixed(1)} ${(s * 141).toFixed(1)} L${(c * 151).toFixed(1)} ${(s * 151).toFixed(1)}`;
}).join(" ");

/** Reverso: un cuadro colgado con su cartela debajo, como en la pared de una sala. */
const REVERSO_MARCO = "M-46 -58 H46 V30 H-46 Z M-36 -48 H36 V20 H-36 Z";
const REVERSO_CARTELA = "M-30 44 H30 M-30 56 H14";

/** `chico`: sin textos, para el costado de la ficha. */
export function SelloVivo({ chico = false, className = "" }: { chico?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  const [latidos, setLatidos] = useState(0);
  const latir = () => setLatidos((n) => n + 1);
  const u = (n: string) => `url(#${n}-${id})`;

  return (
    <Movible
      className={`sello-vivo sello-moneda ${chico ? "sello-vivo-chico" : ""} ${className}`}
      forma="moneda"
      grosor={chico ? 4 : 16}
      dorso={
        <svg viewBox="-160 -160 320 320" aria-hidden="true">
          <circle r="152" fill={u("canto")} />
          <path d={ESTRIAS} stroke="#0B1613" strokeOpacity=".55" strokeWidth={chico ? 3 : 1.6} />
          <circle r="140" fill={u("cara")} />
          <circle r="140" fill="#000" filter={u("grano")} />
          <circle r="129" fill="none" stroke="#5C7C77" strokeWidth="4" filter={u("relieve")} />
          {/* Reverso: el cuadro y su cartela. */}
          <g filter={u("relieve")} transform={chico ? "scale(1.3)" : "translate(0 -34) scale(.7)"}>
            <path d={REVERSO_MARCO} fill="#243A37" fillRule="evenodd" />
            <path d="M-28 10 C-14 -22 4 -2 12 -18 S28 -26 30 -14" fill="none" stroke="#638480" strokeWidth={chico ? 4 : 3} strokeLinecap="round" />
            <path d={REVERSO_CARTELA} fill="none" stroke="#5C7C77" strokeWidth={chico ? 4 : 3} strokeLinecap="round" />
          </g>
          {!chico && (
            <g filter={u("relieve")}>
              <text className="sv-texto" y="50" textAnchor="middle">UMBRAL</text>
              <text className="sv-modo" y="72" textAnchor="middle">MUSEO VIVO</text>
            </g>
          )}
        </svg>
      }
    >
      <svg
        viewBox="-160 -160 320 320"
        role="img"
        aria-label="Sello Estuve ahí, presencial, de UMBRAL ABIERTO"
        onClick={latir}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && latir()}
        tabIndex={chico ? -1 : 0}
      >
        <defs>
          {/* Canto: verde petróleo oscuro con un reflejo arriba a la izquierda. */}
          <linearGradient id={`canto-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#BFCDC8" />
            <stop offset=".35" stopColor="#4F6F6B" />
            <stop offset=".7" stopColor="#2A423F" />
            <stop offset="1" stopColor="#16282A" />
          </linearGradient>
          {/* Cara: verde petróleo y marfil, con la luz arriba a la izquierda. */}
          <radialGradient id={`cara-${id}`} cx=".34" cy=".3" r=".85">
            <stop offset="0" stopColor="#D5DFDB" />
            <stop offset=".35" stopColor="#86A19B" />
            <stop offset=".75" stopColor="#4B6A66" />
            <stop offset="1" stopColor="#2E4744" />
          </radialGradient>
          <linearGradient id={`borde-luz-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F2EDE3" stopOpacity=".95" />
            <stop offset=".5" stopColor="#F2EDE3" stopOpacity="0" />
            <stop offset=".5" stopColor="#0B1613" stopOpacity="0" />
            <stop offset="1" stopColor="#0B1613" stopOpacity=".8" />
          </linearGradient>
          <linearGradient id={`borde-sombra-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0B1613" stopOpacity=".7" />
            <stop offset=".5" stopColor="#0B1613" stopOpacity="0" />
            <stop offset=".5" stopColor="#F2EDE3" stopOpacity="0" />
            <stop offset="1" stopColor="#F2EDE3" stopOpacity=".8" />
          </linearGradient>
          {/* Relieve: una luz clara arriba a la izquierda y una sombra abajo a la derecha. */}
          <filter id={`relieve-${id}`} x="-10%" y="-10%" width="120%" height="120%">
            <feOffset in="SourceAlpha" dx="-1.1" dy="-1.1" result="a" />
            <feFlood floodColor="#F2EDE3" floodOpacity=".9" />
            <feComposite in2="a" operator="in" result="luz" />
            <feOffset in="SourceAlpha" dx="1.5" dy="1.7" result="b" />
            <feGaussianBlur in="b" stdDeviation=".5" result="bb" />
            <feFlood floodColor="#0B1613" floodOpacity=".85" />
            <feComposite in2="bb" operator="in" result="sombra" />
            <feMerge>
              <feMergeNode in="sombra" />
              <feMergeNode in="luz" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {/* Textura del metal: un grano muy fino. */}
          <filter id={`grano-${id}`}>
            <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" />
            <feColorMatrix values="0 0 0 0 .08  0 0 0 0 .16  0 0 0 0 .15  0 0 0 .22 0" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
          <path id={`giro-${id}`} d="M0 -114 A114 114 0 1 1 -0.1 -114" />
        </defs>

        {/* Canto con estrías. */}
        <circle r="152" fill={u("canto")} />
        <path d={ESTRIAS} stroke="#0B1613" strokeOpacity=".55" strokeWidth={chico ? 3 : 1.6} />
        <circle r="152" fill="none" stroke="#2E160A" strokeOpacity=".5" strokeWidth="1.5" />

        {/* Cara de la moneda, levemente hundida respecto del canto. */}
        <circle r="140" fill={u("cara")} />
        <circle r="140" fill="#000" filter={u("grano")} />
        <circle r="139" fill="none" stroke={u("borde-sombra")} strokeWidth="3" />
        {/* Gráfila: el anillo en relieve que rodea la cara. */}
        <circle r="129" fill="none" stroke="#5C7C77" strokeWidth="4" filter={u("relieve")} />
        <circle r="129" fill="none" stroke={u("borde-luz")} strokeWidth="1.2" />

        {/* Ondas de resonancia grabadas en la cara: salen del centro y se apagan. */}
        <g className="sv-ondas" fill="none">
          {[0, 1, 2].map((i) => (
            <circle key={i} r="36" className="sv-onda" style={{ animationDelay: `${i * 1.4}s` }} />
          ))}
        </g>
        {latidos > 0 && (
          <g key={latidos} fill="none">
            <circle r="36" className="sv-latido" />
            <circle r="36" className="sv-latido sv-latido-2" />
          </g>
        )}

        <g transform={chico ? "scale(.82)" : "scale(.66)"} filter={u("relieve")}>
          <g className="sv-arcos-a" fill="none" stroke="#5C7C77" strokeWidth={chico ? 4 : 2.6} strokeLinecap="round">
            <path d="M-129 -28 C-145 -85 -94 -133 -33 -141 M40 -135 C107 -123 148 -77 140 -16 M138 55 C119 113 61 142 4 140 M-63 132 C-112 113 -139 80 -139 47" />
          </g>
          {!chico && (
            <g className="sv-arcos-b" fill="none" stroke="#5C7C77" strokeWidth="1.8" strokeLinecap="round" opacity=".8">
              <path d="M-138 -65 C-111 -116 -75 -124 -48 -127 M61 -118 C100 -105 123 -69 127 -45 M124 83 C92 124 50 129 25 129 M-76 119 C-109 100 -125 74 -128 65" />
            </g>
          )}
        </g>

        {!chico && (
          <g filter={u("relieve")}>
            <text className="sv-giro-texto">
              <textPath href={`#giro-${id}`} startOffset="0" textLength="712" lengthAdjust="spacing">
                UMBRAL ABIERTO · ESTUVE AHÍ · PRESENCIAL · MUSEO VIVO ·
              </textPath>
            </text>
          </g>
        )}

        <g filter={u("relieve")}>
          <g className="sv-iso" transform={chico ? "scale(.8) translate(17.5 -6.5)" : "translate(0 -22) scale(.54) translate(17.5 -6.5)"}>
            {TRAZOS.map((d, i) => (
              <path key={i} d={d} className={`sv-trazo sv-trazo-${i}`} fill="none" stroke="#638480" strokeWidth={chico ? 4.5 : 3} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            ))}
            <path d={ESTRELLA} className="sv-punto" />
          </g>
          {!chico && (
            <>
              <text className="sv-texto" y="50" textAnchor="middle">Estuve ahí</text>
              <text className="sv-modo" y="71" textAnchor="middle">PRESENCIAL</text>
            </>
          )}
        </g>
      </svg>
    </Movible>
  );
}
