// On the home page: each exhibition with its seal, and what makes each seal different.
// An exhibition is chosen from the list and its large seal appears beside it, with its traits.
// The card tells that exhibition's story: when it was, how many seals there are, what was seen and what the seal shows. The styles are in Renovada.css.
import { useState } from "react";
import { identidad } from "./anfitriones";
import { rasgosDe } from "./Moneda";
import { MonedaGiratoria as Moneda } from "./MonedaGiratoria";
import { ABIERTOS, cuantas } from "./VitrinaAbierto";

const REGLAS = [
  ["Una por persona", "Gratis para quien fue."],
  ["A tu nombre", "No se vende ni se pasa."],
  ["Solo yendo", "Se consigue en la sala."],
] as const;

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** From "de 18 a 24 hs (6 horas)" it takes the opening hour and how many hours it lasts. With no fixed hours, from 18 to 24. */
function franja(horario: string) {
  const m = /de (\d+) a (\d+)/.exec(horario);
  const abre = m ? Number(m[1]) : 18;
  const cierra = m ? Number(m[2]) : 24;
  return { abre, horas: cierra - abre, fija: Boolean(m) };
}

export function LasMonedas() {
  const [cual, setCual] = useState(0);
  const a = ABIERTOS[cual];
  const quien = identidad(a.tema);
  const rasgos = rasgosDe(a.tema);
  const total = a.fueron;
  const dia = a.fecha?.replace(/ de \d{4}$/, "");
  const horas = franja(a.horario).fija ? a.horario.replace(/ \(.*\)$/, "") : "";
  const cuando = dia ? [dia, horas].filter(Boolean).join(", ") : a.horario.split(" · ")[0];

  const elegir = (i: number) => {
    setCual(i);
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
      <p className="lp-mo-bajada">Quien va se la lleva gratis.</p>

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
            <Moneda key={a.tema} tema={a.tema} {...quien} />
            <button
              type="button"
              className="lp-mo-vuelta"
              onClick={(e) => e.currentTarget.parentElement?.querySelector(".movible")?.dispatchEvent(new Event("darvuelta"))}
            >
              Darla vuelta <span aria-hidden="true">↻</span>
            </button>
            <p className="lp-mo-pista">O arrastrala para verla de los dos lados.</p>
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
