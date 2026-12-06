// La moneda de cada UMBRAL ABIERTO como un objeto: se inclina al pasar, se arrastra para darla vuelta
// y muestra su canto y su dorso. Quieta, se mece en el aire para que se lea su volumen.
// Envuelve la cara de Moneda.tsx sin tocarla. El dorso lleva el logo de UMBRAL en el mismo material.
import { useEffect, useId, useRef, type CSSProperties } from "react";
import { Moneda, tramaDe } from "./Moneda";
import { Movible } from "./Movible";
import { LOGO_ALTO, LOGO_ANCHO, LOGO_CLARO, LOGO_OSCURO } from "./logo";
import "./MonedaGiratoria.css";

/** El canto de cada material, de la luz a la sombra. Los mismos tonos que la cara de Moneda.tsx. */
const CANTOS: Record<string, string[]> = {
  camara: ["#B39770", "#7E6645", "#5C4A32", "#3F3223"],
  cultura: ["#EFE8D9", "#D2C7AF", "#B8AC92", "#9C9078"],
  pintura: ["#9A6A50", "#704A36", "#5A3C2B", "#422C20"],
  historia: ["#A08A5C", "#76683F", "#59522F", "#403C24"],
  archivo: ["#A0907A", "#7E6D55", "#6C5C45", "#4E4232"],
  vasija: ["#C47E5C", "#9A5837", "#7A432A", "#5C3220"],
  fosil: ["#948A6C", "#716954", "#5A5139", "#413B29"],
  bienal: ["#C2AE90", "#998367", "#7A6850", "#5A4C3A"],
  escultura: ["#B88A68", "#87603F", "#634530", "#463122"],
};
const GRAFITO = ["#8E8D87", "#5E5D59", "#41403D", "#2C2B29"];
const CLAROS = new Set(["cultura", "bienal"]);

// Una moneda fuera de la pantalla no se anima ni dibuja su canto: en un celular, nueve monedas girando a la vez traban la página.
let vigia: IntersectionObserver | undefined;
function mirar(el: HTMLElement) {
  if (typeof IntersectionObserver === "undefined") return () => {};
  vigia ??= new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) (e.target as HTMLElement).toggleAttribute("data-fuera", !e.isIntersecting);
    },
    { rootMargin: "80px" },
  );
  const v = vigia;
  v.observe(el);
  return () => v.unobserve(el);
}

type Props = { tema: string; className?: string; chico?: boolean; anfitrion?: string; tono?: string; numero?: number; grosor?: number };

function Dorso({ tema, chico, numero, tono, anfitrion }: { tema: string; chico: boolean; numero?: number; tono?: string; anfitrion?: string }) {
  const id = useId().replace(/:/g, "");
  const c = CANTOS[tema] ?? GRAFITO;
  const claro = CLAROS.has(tema);
  const tinta = claro ? "#4A4338" : "#F2EDE1";
  return (
    <svg viewBox="-160 -160 320 320" aria-hidden="true" className="moneda-dorso">
      <defs>
        <linearGradient id={`md-canto-${id}`} x1="0" y1="0" x2="1" y2="1">
          {c.map((x, i) => (
            <stop key={i} offset={[0, 0.35, 0.7, 1][i]} stopColor={x} />
          ))}
        </linearGradient>
        <radialGradient id={`md-cara-${id}`} cx=".64" cy=".32" r=".95">
          <stop offset="0" stopColor={c[0]} />
          <stop offset=".55" stopColor={c[1]} />
          <stop offset="1" stopColor={c[2]} />
        </radialGradient>
      </defs>
      <circle r="151" fill={`url(#md-canto-${id})`} />
      <circle r="140" fill={`url(#md-cara-${id})`} />
      <circle r="129" fill="none" stroke={tinta} strokeOpacity=".35" strokeWidth={chico ? 5 : 3} />
      {/* La trama propia de esta moneda, entre el borde y el texto. Sale de su número. */}
      {!chico && numero !== undefined && (
        <g fill="none" stroke={tinta} strokeOpacity=".5" strokeWidth=".9">
          {tramaDe(numero, anfitrion?.trim() || "UMBRAL ABIERTO", 119.5, 0.4).map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      )}
      {/* El logo de UMBRAL en relieve, del color del metal. */}
      <g transform={`translate(0 ${chico ? -2 : -14}) scale(${(chico ? 210 : 150) / LOGO_ANCHO}) translate(${-LOGO_ANCHO / 2} ${-LOGO_ALTO / 2})`}>
        <path d={LOGO_CLARO} fill={tinta} fillOpacity=".42" fillRule="evenodd" />
        <path d={LOGO_OSCURO} fill={tono ?? tinta} fillOpacity=".92" fillRule="evenodd" />
      </g>
      {!chico && (
        <g fill={tinta} textAnchor="middle" fontFamily="var(--sans)">
          <text y="64" fontSize="15" fontWeight="600" letterSpacing="3.5">ESTUVE AHÍ</text>
          <text y="82" fontSize="8.6" letterSpacing="1.6" fillOpacity=".8">CONSTANCIA DE PRESENCIA</text>
          {numero !== undefined && (
            <text y="104" fontSize="12" letterSpacing="2.5" fillOpacity=".75">
              Nº {numero}
            </text>
          )}
          <text y="-100" fontSize="11" letterSpacing="4" fillOpacity=".7">UMBRAL</text>
        </g>
      )}
    </svg>
  );
}

/** Mismas props que Moneda, más `grosor` del canto en píxeles. */
export function MonedaGiratoria({ tema, className = "", chico = false, anfitrion, tono, numero, grosor }: Props) {
  const c = CANTOS[tema] ?? GRAFITO;
  const g = grosor ?? (chico ? 7 : 16);
  const caja = useRef<HTMLSpanElement>(null);
  useEffect(() => (caja.current ? mirar(caja.current) : undefined), []);
  const estilo = { "--mo-canto-a": c[1], "--mo-canto-b": c[2], "--mo-canto-c": c[3] } as CSSProperties;
  return (
    <span ref={caja} className={`moneda-giro ${chico ? "moneda-giro-chica" : ""} ${className}`} style={estilo} title="Arrastrala para darle la vuelta">
      <span className="moneda-giro-vaiven">
        <Movible forma="moneda" grosor={g} capas={chico ? 6 : 14} className="moneda-giro-pieza" dorso={<Dorso tema={tema} chico={chico} numero={numero} tono={tono} anfitrion={anfitrion} />}>
          <Moneda tema={tema} chico={chico} anfitrion={anfitrion} tono={tono} numero={numero} />
          <span className="moneda-giro-brillo" aria-hidden="true" />
        </Movible>
      </span>
    </span>
  );
}
