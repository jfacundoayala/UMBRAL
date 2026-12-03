// Portada (30/11, renovada): le habla a la institución con pocas palabras y fotos grandes.
// Un título, una línea y dos botones. Después, una idea por bloque. Quien va a mirar entra por Exposiciones.
// No espera a la red: todo lo de esta pantalla está escrito acá. Los estilos están en Renovada.css.
import { identidad } from "./anfitriones";
import { srcsetNoche } from "./comun";
import { LasMonedas } from "./LasMonedas";
import { MonedaGiratoria as Moneda } from "./MonedaGiratoria";
import { REPARTO_EJEMPLO as R } from "./reparto";

const GANA = [
  ["Cobra", "Una parte de cada huella, a su nombre al instante."],
  ["Convoca", "Gente nueva que vuelve por la próxima moneda."],
  ["Conoce", "Quién fue y qué sintió frente a cada obra."],
] as const;

const PASOS = [
  ["Entrada libre", "Nadie paga por mirar."],
  ["Un código en la sala", "Da la moneda de tu lugar."],
  ["Un código en cada obra", "La huella, unas palabras y 2 dólares."],
  ["Todos cobran", "Cada uno tiene su parte al instante."],
] as const;

const PRENSA = "https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/";
const FOTO_BIENAL = "https://commons.wikimedia.org/wiki/File:Bienal_2012_01.jpg";

/** Días que faltan para el 1 de enero de 2028. La Bienal de ese año todavía no tiene fecha. */
const diasHasta2028 = () => Math.max(0, Math.ceil((new Date(2028, 0, 1).getTime() - Date.now()) / 86400000)).toLocaleString("es-AR");

/** Una trama de puntos, como la imagen de la Bienal 2028. Cada punto es una huella y los llenos son las que ya se dejaron. */
function Puntos() {
  const filas = 6;
  const columnas = 22;
  return (
    <figure className="lp-puntos">
      <svg viewBox={`0 0 ${columnas * 12} ${filas * 12}`} aria-hidden="true">
        {Array.from({ length: filas * columnas }, (_, i) => {
          const x = i % columnas;
          const y = Math.floor(i / columnas);
          // Se llenan de izquierda a derecha, con un borde irregular, como una sala que se va llenando.
          const lleno = x + ((y * 7 + x * 3) % 5) < 13;
          return <circle key={i} cx={x * 12 + 6} cy={y * 12 + 6} r={lleno ? 4 : 2.2} className={lleno ? "lleno" : undefined} />;
        })}
      </svg>
      <figcaption>Cada punto es una huella.</figcaption>
    </figure>
  );
}

export default function Portada() {
  return (
    <div className="lp">
      <section className="lp-hero">
        <div className="lp-hero-texto">
          <p className="lp-ceja">Para museos, galerías y encuentros artísticos</p>
          <h1>
            Abrí una exposición con UMBRAL. <em>La gente vuelve, tus artistas cobran y tu institución también.</em>
          </h1>
          <p className="lp-bajada">La gente entra gratis y se lleva la moneda de tu lugar. Frente a cada obra deja su huella, unas palabras y 2 dólares, y tu institución se queda con una parte. Sumarse no cuesta nada.</p>
          <div className="lp-botones">
            <a className="btn lleno lp-btn" href="/instituciones">
              Quiero abrir mi exposición <span aria-hidden="true">→</span>
            </a>
            <a className="btn lp-btn" href="/exposiciones">
              Ver exposiciones
            </a>
          </div>
        </div>
        <div className="lp-hero-foto">
          <img
            src="/noche/noche-2.webp"
            srcSet={srcsetNoche(2)}
            sizes="(max-width: 900px) 92vw, 620px"
            alt="Una sala de museo llena de gente en la Noche de los Museos de Resistencia"
            width="1200"
            height="900"
            fetchPriority="high"
          />
          <span className="lp-hero-moneda" aria-hidden="true">
            <Moneda tema="cultura" {...identidad("cultura")} chico />
          </span>
          <p className="lp-ficha lp-ficha-a" aria-hidden="true">
            <b>Estuve ahí</b>
            <span>Moneda Nº 27 · Resistencia</span>
          </p>
          <p className="lp-ficha lp-ficha-b" aria-hidden="true">
            <b>+1 huella</b>
            <span>El artista ya tiene su parte</span>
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
        <img src="/noche/noche-1.webp" srcSet={srcsetNoche(1)} sizes="(max-width: 900px) 58vw, 58vw" alt="Familias y chicos frente a una impresora 3D" width="1200" height="900" loading="lazy" />
        <img src="/noche/noche-3.webp" srcSet={srcsetNoche(3)} sizes="42vw" alt="Un taller abierto, con las mesas completas" width="1200" height="900" loading="lazy" />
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
          Cada huella se reparte <em>sola, en el mismo pago.</em>
        </h2>
        <div className="lp-barra" role="img" aria-label={`Por ejemplo, ${R.artista}% para el artista, ${R.institucion}% para la institución y ${R.umbral}% para UMBRAL`}>
          <span style={{ flexGrow: R.artista }}><b>{R.artista}%</b> el artista</span>
          <span style={{ flexGrow: R.institucion }}><b>{R.institucion}%</b> tu institución</span>
          <span style={{ flexGrow: R.umbral }}><b>{R.umbral}%</b> UMBRAL</span>
        </div>
        <p className="lp-nota">Es un ejemplo. Tu parte la acordamos juntos en cada exposición.</p>
      </section>

      <LasMonedas />

      <section className="lp-bienal lp-sube" aria-labelledby="lp-bienal">
        <figure>
          <img src="/para-quien/artistas.webp" srcSet="/para-quien/artistas-480.webp 480w, /para-quien/artistas.webp 960w" sizes="(max-width: 900px) 100vw, 50vw" alt="Un escultor talla un bloque de piedra en la Bienal del Chaco" width="960" height="720" loading="lazy" />
          <figcaption>
            Bienal 2012. Foto{" "}
            <a href={FOTO_BIENAL} target="_blank" rel="noopener noreferrer">Sergio Andrés Segovia</a>, CC BY-SA 3.0
          </figcaption>
        </figure>
        <div>
          <p className="lp-ceja">El sueño · Bienal 2028</p>
          <h2 id="lp-bienal">
            <b>40 años</b> de la Bienal de las Esculturas.
          </h2>
          <p>Más de 1,6 millones de personas fueron en 2026.</p>
          <p className="lp-cuenta">
            <b>{diasHasta2028()}</b> días para 2028. Todavía sin fecha.
          </p>
          <Puntos />
          <a className="lp-enlace" href={PRENSA} target="_blank" rel="noopener noreferrer">
            Prensa de la Bienal <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      <section className="lp-cierre lp-sube" aria-labelledby="lp-cierre">
        <h2 id="lp-cierre">Sumarse no cuesta nada.</h2>
        <div className="lp-botones">
          <a className="btn lleno lp-btn" href="/instituciones">
            Quiero abrir mi exposición <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    </div>
  );
}
