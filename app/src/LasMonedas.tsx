// En la portada: cada exposición con su moneda, y lo que hace distinta a cada moneda.
// Se elige una exposición de la lista y al lado se ve su moneda grande, con sus rasgos.
// La ficha cuenta lo de esa exposición: cuándo fue, cuántas monedas hay, qué se vio y qué muestra la moneda. Los estilos están en Renovada.css.
import { useState } from "react";
import { identidad } from "./anfitriones";
import { rasgosDe } from "./Moneda";
import { MonedaGiratoria as Moneda } from "./MonedaGiratoria";
import { ABIERTOS, cuantas } from "./VitrinaAbierto";

/** El número con el que arranca la moneda de ejemplo de cada exposición. */
const PRIMERO = [27, 12, 41, 8, 63, 19, 5, 34];

const REGLAS = [
  ["Numerada", "Cada una lleva su número."],
  ["A tu nombre", "No se vende ni se pasa."],
  ["Solo yendo", "Se consigue en la sala."],
] as const;

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** De "de 18 a 24 hs (6 horas)" saca a qué hora abre y cuántas horas dura. Sin horario fijo, de 18 a 24. */
function franja(horario: string) {
  const m = /de (\d+) a (\d+)/.exec(horario);
  const abre = m ? Number(m[1]) : 18;
  const cierra = m ? Number(m[2]) : 24;
  return { abre, horas: cierra - abre, fija: Boolean(m) };
}

export function LasMonedas() {
  const [cual, setCual] = useState(0);
  const [numero, setNumero] = useState(PRIMERO[0]);
  const a = ABIERTOS[cual];
  const quien = identidad(a.tema);
  const rasgos = rasgosDe(a.tema);
  const total = a.fueron;
  const dia = a.fecha?.replace(/ de \d{4}$/, "");
  const horas = franja(a.horario).fija ? a.horario.replace(/ \(.*\)$/, "") : "";
  const cuando = dia ? [dia, horas].filter(Boolean).join(", ") : a.horario.split(" · ")[0];

  const elegir = (i: number) => {
    setCual(i);
    setNumero(PRIMERO[i] ?? 1);
  };
  return (
    <section className="lp-bloque lp-sube lp-monedas" aria-labelledby="lp-monedas">
      <div className="lp-cabeza">
        <h2 id="lp-monedas" className="lp-h2">
          Cada exposición tiene <em>su moneda.</em>
        </h2>
        <a className="lp-enlace" href="/exposiciones">
          Ver todas <span aria-hidden="true">→</span>
        </a>
      </div>
      <p className="lp-mo-bajada">Quien va se la lleva gratis. No hay dos iguales.</p>

      <div className="lp-mo">
        <ul className="lp-mo-lista" aria-label="Exposiciones de 2026">
          {ABIERTOS.map((x, i) => (
            <li key={x.tema}>
              <button type="button" aria-pressed={i === cual} onClick={() => elegir(i)}>
                <span aria-hidden="true">
                  <Moneda tema={x.tema} {...identidad(x.tema)} chico />
                </span>
                <b>{x.titulo}</b>
                <small>{x.suenio ? "El sueño · la Bienal" : x.lugar}</small>
              </button>
            </li>
          ))}
        </ul>

        <div className="lp-mo-panel" aria-live="polite">
          <div className="lp-mo-pieza">
            <Moneda key={`${a.tema}-${numero}`} tema={a.tema} {...quien} numero={numero} />
            <button
              type="button"
              className="lp-mo-vuelta"
              onClick={(e) => e.currentTarget.parentElement?.querySelector(".movible")?.dispatchEvent(new Event("darvuelta"))}
            >
              Darla vuelta <span aria-hidden="true">↻</span>
            </button>
            <p className="lp-mo-pista">O arrástrala. Atrás lleva el Nº {numero}.</p>
          </div>

          <div className="lp-mo-ficha">
            <p className="lp-ceja">{a.suenio ? "El sueño · la Bienal" : a.lugar}</p>
            <h3>{a.titulo}</h3>
            <dl>
              <div>
                <dt>Cuándo</dt>
                <dd>{cuando}</dd>
              </div>
              <div>
                <dt>Cuántas hay</dt>
                <dd>{total ? `${total}, de ejemplo` : "Una por persona"}</dd>
              </div>
              <div>
                <dt>Qué se vio</dt>
                <dd>{a.fotos ? "Varios museos a la vez" : mayuscula(cuantas(a.obras))}</dd>
              </div>
              <div>
                <dt>Qué muestra</dt>
                <dd>{mayuscula(rasgos.dibujo)}</dd>
              </div>
            </dl>
            <a className="lp-enlace" href={`/exposiciones?ver=${a.tema}`}>
              Ver esta exposición <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>

      <ul className="lp-mo-reglas">
        {REGLAS.map(([t, x]) => (
          <li key={t}>
            <b>{t}</b>
            <span>{x}</span>
          </li>
        ))}
      </ul>
      <p className="lp-nota">Monedas de ejemplo, con gente simulada.</p>
    </section>
  );
}
