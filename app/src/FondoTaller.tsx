// El fondo de la portada: la pared de un taller con las obras de quienes expusieron en los UMBRAL ABIERTO,
// pegadas con cinta y un poco torcidas. Es decoración: queda detrás de todo, sin foco ni lector de pantalla.
// Se toma una obra de cada UMBRAL ABIERTO por vuelta, así se mezclan los lugares.
import { ABIERTOS } from "./VitrinaAbierto";
import "./FondoTaller.css";

const CUANTAS = 18;

function obrasDelTaller() {
  const filas = ABIERTOS.map((a) => a.obras.filter((o) => !o.sinFoto));
  const salen: { id: string; titulo: string; de: string }[] = [];
  for (let vuelta = 0; salen.length < CUANTAS && filas.some((f) => f[vuelta]); vuelta++)
    for (const f of filas) if (f[vuelta] && salen.length < CUANTAS) salen.push(f[vuelta]);
  return salen;
}

const OBRAS = obrasDelTaller();

export function FondoTaller() {
  return (
    <div className="fondo-taller" aria-hidden="true">
      {OBRAS.map((o, i) => (
        <figure
          key={o.id}
          style={{
            "--c6": i % 6, "--f6": Math.floor(i / 6),
            "--c3": i % 3, "--f3": Math.floor(i / 3),
            "--dx": `${(i * 13) % 6}vw`, "--dy": `${(i * 7) % 10}vh`,
            "--r": `${((i * 37) % 17) - 8}deg`, "--w": `${13 + (i % 4) * 2}vw`,
          } as React.CSSProperties}
        >
          <img src={`/muestra/${o.id}.webp`} alt="" width="240" height="300" loading="lazy" decoding="async" />
          <figcaption>{o.titulo} · {o.de}</figcaption>
          <i />
        </figure>
      ))}
    </div>
  );
}
