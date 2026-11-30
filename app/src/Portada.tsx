// Portada (30/11, renovada): le habla a la institución con pocas palabras y fotos grandes.
// Un título, una línea y dos botones. Después, una idea por bloque. Quien va a mirar entra por Exposiciones.
// No espera a la red: todo lo de esta pantalla está escrito acá. Los estilos están en Renovada.css.
import { identidad } from "./anfitriones";
import { ir } from "./comun";
import { MonedaGiratoria as Moneda } from "./MonedaGiratoria";
import { REPARTO_EJEMPLO as R } from "./reparto";
import { ABIERTOS, fotosDe } from "./VitrinaAbierto";

const GANA = [
  ["Cobra", "Una parte de cada huella, en el momento."],
  ["Convoca", "Gente nueva que vuelve por la próxima moneda."],
  ["Conoce", "Quién fue y qué sintió frente a cada obra."],
] as const;

const PASOS = [
  ["Entrada libre", "Nadie paga por mirar."],
  ["Un código en la sala", "Da la moneda de tu lugar."],
  ["Un código en cada obra", "Para dejar la huella, 1 dólar."],
  ["Todos cobran", "En el mismo pago."],
] as const;

const PRENSA = "https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/";
const FOTO_BIENAL = "https://commons.wikimedia.org/wiki/File:Bienal_2012_01.jpg";

export default function Portada() {
  return (
    <div className="lp">
      <section className="lp-hero">
        <div className="lp-hero-texto">
          <p className="lp-ceja">Para museos, galerías y encuentros artísticos</p>
          <h1>
            Abrí tu exposición. <em>La gente vuelve, tus artistas cobran y tu institución también.</em>
          </h1>
          <p className="lp-bajada">Entrada gratis, una moneda de tu lugar y una huella en cada obra. Sumarse no cuesta nada.</p>
          <div className="lp-botones">
            <button className="btn lleno lp-btn" onClick={() => ir("/instituciones")}>
              Quiero abrir mi exposición <span aria-hidden="true">→</span>
            </button>
            <button className="btn lp-btn" onClick={() => ir("/exposiciones")}>
              Ver exposiciones
            </button>
          </div>
        </div>
        <div className="lp-hero-foto">
          <img src="/noche/noche-2.webp" alt="Una sala de museo llena de gente en la Noche de los Museos de Resistencia" width="1200" height="900" />
          <span className="lp-hero-moneda" aria-hidden="true">
            <Moneda tema="cultura" {...identidad("cultura")} chico />
          </span>
          <p className="lp-ficha lp-ficha-a" aria-hidden="true">
            <b>Estuve ahí</b>
            <span>Moneda Nº 27 · Resistencia</span>
          </p>
          <p className="lp-ficha lp-ficha-b" aria-hidden="true">
            <b>+1 huella</b>
            <span>El artista ya cobró</span>
          </p>
          <p className="lp-pie-foto">La Noche de los Museos · Resistencia, 28 de noviembre de 2026</p>
        </div>
      </section>

      <section className="lp-bloque lp-sube" aria-labelledby="lp-gana">
        <h2 id="lp-gana" className="lp-h2">
          Tu institución <em>gana tres veces.</em>
        </h2>
        <ul className="lp-gana">
          {GANA.map(([t, x], i) => (
            <li key={t}>
              <span className="lp-n">0{i + 1}</span>
              <b>{t}</b>
              <span>{x}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="lp-fotos lp-sube" aria-label="Fotos de la Noche de los Museos">
        <img src="/noche/noche-1.webp" alt="Familias y chicos frente a una impresora 3D" width="1200" height="900" loading="lazy" />
        <img src="/noche/noche-3.webp" alt="Un taller abierto, con las mesas completas" width="1200" height="900" loading="lazy" />
        <p>
          La gente ya va. <em>Con UMBRAL, vuelve.</em>
        </p>
      </section>

      <section className="lp-bloque lp-sube" aria-labelledby="lp-como">
        <h2 id="lp-como" className="lp-h2">
          En la sala, dos códigos. <em>Nada más.</em>
        </h2>
        <ol className="lp-pasos">
          {PASOS.map(([t, x], i) => (
            <li key={t}>
              <span className="lp-n">0{i + 1}</span>
              <b>{t}</b>
              <span>{x}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="lp-bloque lp-sube" aria-labelledby="lp-reparto">
        <h2 id="lp-reparto" className="lp-h2">
          Cada huella se reparte <em>en el momento.</em>
        </h2>
        <div className="lp-barra" role="img" aria-label={`Por ejemplo, ${R.artista}% para el artista, ${R.institucion}% para la institución y ${R.umbral}% para UMBRAL`}>
          <span style={{ flexGrow: R.artista }}><b>{R.artista}%</b> el artista</span>
          <span style={{ flexGrow: R.institucion }}><b>{R.institucion}%</b> tu institución</span>
          <span style={{ flexGrow: R.umbral }}><b>{R.umbral}%</b> UMBRAL</span>
        </div>
        <p className="lp-nota">Es un ejemplo. Tu parte la acordamos juntos en cada exposición.</p>
      </section>

      <section className="lp-bloque lp-sube" aria-labelledby="lp-expos">
        <div className="lp-cabeza">
          <h2 id="lp-expos" className="lp-h2">
            Exposiciones <em>de 2026.</em>
          </h2>
          <a className="lp-enlace" href="#/exposiciones">
            Ver todas <span aria-hidden="true">→</span>
          </a>
        </div>
        <ul className="lp-carrusel">
          {ABIERTOS.map((a) => (
            <li key={a.tema}>
              <a href={`#/exposiciones?ver=${a.tema}`}>
                <span className="lp-carta-foto">
                  <img src={fotosDe(a)[0]} alt="" width="480" height="360" loading="lazy" />
                  <span className="lp-carta-moneda" aria-hidden="true">
                    <Moneda tema={a.tema} {...identidad(a.tema)} chico />
                  </span>
                </span>
                <b>{a.titulo}</b>
                <span>{a.suenio ? "El sueño · la Bienal" : a.lugar}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="lp-bienal lp-sube" aria-labelledby="lp-bienal">
        <figure>
          <img src="/para-quien/artistas.webp" alt="Un escultor talla un bloque de piedra en la Bienal del Chaco" width="960" height="720" loading="lazy" />
          <figcaption>
            Bienal 2012. Foto{" "}
            <a href={FOTO_BIENAL} target="_blank" rel="noopener noreferrer">Sergio Andrés Segovia</a>, CC BY-SA 3.0
          </figcaption>
        </figure>
        <div>
          <p className="lp-ceja">El sueño</p>
          <h2 id="lp-bienal">
            <b>+1,6 millones</b> de personas en la Bienal 2026.
          </h2>
          <p>Primero los museos de Resistencia. Después, La Bienal de las Esculturas.</p>
          <a className="lp-enlace" href={PRENSA} target="_blank" rel="noopener noreferrer">
            Prensa de la Bienal <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      <section className="lp-cierre lp-sube" aria-labelledby="lp-cierre">
        <h2 id="lp-cierre">Sumarse no cuesta nada.</h2>
        <div className="lp-botones">
          <button className="btn lleno lp-btn" onClick={() => ir("/instituciones")}>
            Quiero abrir mi exposición <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>
    </div>
  );
}
