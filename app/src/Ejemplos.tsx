// Two examples of what UMBRAL leaves, with simulated numbers: an exhibition in a museum and the Biennial.
// They go on the home page (after the seals) and on /instituciones. The styles are those of .inst-portada (Renovada.css).
import type { ReactNode } from "react";
import { PRECIO_HUELLA_USD, REPARTO_EJEMPLO as R } from "./reparto";

/** The sample exhibition: one month in a museum (simulated). */
export const PERSONAS_MUSEO = 200;
/** Stamps per work in the sample exhibition, from the one that moved people most to the one that moved them least (simulated). */
export const POR_OBRA = [105, 85, 65, 45];
export const HUELLAS_MUSEO = POR_OBRA.reduce((s, n) => s + n, 0);

/** The 2026 Biennial: 1.6 million people. If 1 in 100 leaves a single stamp. */
const PUBLICO_BIENAL = 1_600_000;
const HUELLAS_BIENAL = PUBLICO_BIENAL / 100;
const PRENSA_BIENAL = "https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/";

/** What n stamps add up to for one share of the split (in %). */
export const parte = (n: number, porciento: number) => (n * PRECIO_HUELLA_USD * porciento) / 100;
const num = (x: number) => x.toLocaleString("es-AR", { maximumFractionDigits: 0 });
export const usd = (x: number) => `${num(x)} USDC`;

type Foto = { src: string; srcSet: string; alt: string; pie: ReactNode };

function Ejemplo(p: {
  id: string;
  rotulo: string;
  titulo: ReactNode;
  cifras: [ReactNode, string][];
  bajada: ReactNode;
  foto: Foto;
  principal?: boolean;
  children?: ReactNode;
}) {
  const T = p.principal ? "h1" : "h2";
  return (
    <section className="inst-portada ej-bloque" aria-labelledby={p.id}>
      <div>
        <p className="rotulo">{p.rotulo}</p>
        <T id={p.id} className="titulo">{p.titulo}</T>
        <ul className="inst-hero-cifras">
          {p.cifras.map(([b, s]) => (
            <li key={s}><b>{b}</b><span>{s}</span></li>
          ))}
        </ul>
        <p className="inst-bajada">{p.bajada}</p>
        {p.children}
      </div>
      <figure className="inst-portada-foto">
        <img src={p.foto.src} srcSet={p.foto.srcSet} sizes="(max-width: 900px) 92vw, 620px" alt={p.foto.alt} width="1200" height="900"
          loading={p.principal ? undefined : "lazy"} fetchPriority={p.principal ? "high" : undefined} />
        <figcaption>{p.foto.pie}</figcaption>
      </figure>
    </section>
  );
}

/** One month of exhibition in a museum: what is left for the institution. */
export function EjemploMuseo({ principal, children }: { principal?: boolean; children?: ReactNode }) {
  return (
    <Ejemplo
      id="ej-museo"
      principal={principal}
      rotulo="Ejemplo · un mes de exposición en un museo"
      titulo={<>Una exposición abierta en tu museo. <em>Esto es lo que queda.</em></>}
      cifras={[
        [num(PERSONAS_MUSEO), "personas se llevaron la moneda de tu museo"],
        [num(HUELLAS_MUSEO), "huellas frente a las obras"],
        [usd(parte(HUELLAS_MUSEO, R.institucion)), "para tu institución"],
      ]}
      bajada={<>Y otros {usd(parte(HUELLAS_MUSEO, R.artista))} para los artistas. Datos simulados. Sumarse no cuesta nada y UMBRAL gana solo cuando la gente deja su huella.</>}
      foto={{
        src: "/para-quien/salas.webp",
        srcSet: "/para-quien/salas-480.webp 480w, /para-quien/salas-800.webp 800w, /para-quien/salas.webp 1200w",
        alt: "Gente recorriendo una sala de museo, frente a las pinturas",
        pie: <>Una sala de museo · Foto: <a href="https://commons.wikimedia.org/wiki/File:%22Mir%C3%B3_La_experiencia_de_mirar_%22_en_el_MNBA_(26131420309).jpg">Secretaría de Cultura de la Nación</a>, CC BY-SA 2.0</>,
      }}
    >
      {children}
    </Ejemplo>
  );
}

/** The Bienal de las Esculturas with its real 2026 public, if 1 in 100 leaves a stamp. */
export function EjemploBienal({ children }: { children?: ReactNode }) {
  return (
    <Ejemplo
      id="ej-bienal"
      rotulo="Ejemplo · la Bienal de las Esculturas del Chaco"
      titulo={<>Una semana de Bienal. <em>Si 1 de cada 100 deja su huella.</em></>}
      cifras={[
        ["1,6 millones", "de personas fueron a la Bienal 2026"],
        [num(HUELLAS_BIENAL), "huellas frente a las esculturas"],
        [usd(parte(HUELLAS_BIENAL, R.institucion)), "para la Bienal"],
      ]}
      bajada={<>Y otros {usd(parte(HUELLAS_BIENAL, R.artista))} para los escultores, en una sola semana. Cálculo de ejemplo con el público real de 2026 (<a href={PRENSA_BIENAL} target="_blank" rel="noopener noreferrer">Prensa Bienal ↗</a>).</>}
      foto={{
        src: "/para-quien/bienal.webp",
        srcSet: "/para-quien/bienal-480.webp 480w, /para-quien/bienal-800.webp 800w, /para-quien/bienal.webp 1200w",
        alt: "Un escultor tallando un bloque de piedra al aire libre en la Bienal 2012, entre polvo y herramientas",
        pie: <>Tallado en la Bienal 2012 · Foto: <a href="https://commons.wikimedia.org/wiki/File:Bienal_2012_01.jpg">Sergio Andres Segovia</a>, CC BY-SA 3.0</>,
      }}
    >
      {children}
    </Ejemplo>
  );
}
