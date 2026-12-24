// Home page (7 Dec, museum-catalogue style): UMBRAL huge in bronze, works like stamps around the phrase,
// a manifesto, the visit in numbered rows, the demo, the seal in a dark room, three seals,
// the split on earth tones, the Biennial and the close. Nothing on this screen waits for the network. Styles in Portada.css.
import { HUELLAS_MUSEO, PERSONAS_MUSEO, parte, usd } from "./Ejemplos";
import { PRECIO_HUELLA_USD, REPARTO_EJEMPLO as R } from "./reparto";
import { StellarMarca } from "./StellarMarca";
import "./Portada.css";

/** The demo work: Trama de algodón, from the sample exhibition of the Museo del Hombre Chaqueño, opened on the
 *  test network with 35% for the institution (exhibition No. 1, until 6 Jun 2027). A stamp there splits 35/35/30. */
const OBRA_DEMO = "/obra/ce2ccaf6659922e2629a53f3c490a92ba564fef4b699db1f0b9ce8677e81437e";

const DEMO = [
  "Abrí la obra y tocá “Entrar y dejar mi huella”. Creá tu cuenta con tu dedo o tu cara, sin instalar nada. Si ya tenés billetera, también podés entrar con ella.",
  "Si tu cuenta es nueva, tocá “Cargar saldo gratis”. Con billetera, elegí además “Saldo de prueba (gratis)”. Después escribí lo que sentiste y confirmá.",
  "Tocá “Ver el comprobante público”: el pago quedó repartido en Stellar, 35% a quien hizo la obra, 35% al museo y 30% a UMBRAL.",
] as const;

/** Works from the sample exhibitions, like stamps around the phrase. Each work page says it is an example. */
const ESTAMPAS = [
  { id: "ce2ccaf6659922e2629a53f3c490a92ba564fef4b699db1f0b9ce8677e81437e", titulo: "Trama de algodón", de: "Rosa Benítez" },
  { id: "8d88e3bf3d9b0822168037ca71a25758595bc595cc9da5e0cc1c3d9766e53523", titulo: "Cestería de palma", de: "Ana Galarza" },
  { id: "8103edbbe7f73b20f70968a78ad61f9a25c8c49d1e283831167eea757bb6f401", titulo: "Siesta", de: "Pablo Gómez" },
  { id: "469a27f6b40f7e8b1d3f587cadf97b5c544077158074847724e9f2ad32965251", titulo: "Las voces del Impenetrable", de: "Martín Ojeda" },
] as const;

const PASOS = [
  ["Vas", "Entrás gratis a la exposición de un museo o una galería.", "Entrada libre"],
  ["Te llevás la moneda", "La sala la escanea en la puerta. Es única, numerada y prueba que estuviste.", "Gratis"],
  ["Dejás tu huella", `Frente a la obra que te movió: unas palabras y ${PRECIO_HUELLA_USD} USDC o más.`, `Desde ${PRECIO_HUELLA_USD} USDC`],
  ["Se reparte solo", "En el mismo pago: el artista, la institución y UMBRAL. Con comprobante público.", "Al instante"],
] as const;

const ROMANOS = ["I", "II", "III", "IV"];

const MONEDAS = [
  { tema: "camara", titulo: "Cámaras y radio", lugar: "Museo de Medios" },
  { tema: "vasija", titulo: "Manos del monte", lugar: "Museo del Hombre Chaqueño" },
  { tema: "historia", titulo: "Postales del Chaco", lugar: "Museo Histórico Ichoalay" },
] as const;

/** The 2026 Biennial: 1.6 million people. If 1 in 100 leaves a single stamp. */
const HUELLAS_BIENAL = 16_000;

/** An accented "a" for the headline: the text stays "á" and the mark is drawn centred over the letter. */
const Tilde = () => (
  <span className="cat-tilde">
    <span>á</span>
  </span>
);

export default function Portada() {
  return (
    <div className="cat">
      <p className="cat-marca" aria-hidden="true">UMBRAL</p>

      <section className="cat-portada">
        <div className="cat-centro">
          <p className="cat-punto">Entrada libre · moneda para quien fue</p>
          <h1>
            And<Tilde /> al museo. Dej<Tilde /> tu huella. <em>El artista cobra.</em>
          </h1>
          <p>Frente a la obra que te movió dejás unas palabras y {PRECIO_HUELLA_USD} USDC o más. Le llegan al artista y al museo en el mismo momento.</p>
          <div className="cat-botones">
            <a className="cat-btn oscuro" href="/exposiciones">Ver exposiciones</a>
            <a className="cat-btn terracota" href={OBRA_DEMO}>
              Probá la demo <span className="cat-flecha" aria-hidden="true">→</span>
            </a>
          </div>
          <a className="cat-mas cat-museo" href="/instituciones">¿Tenés un museo o una galería? Sumarse no cuesta nada <span aria-hidden="true">→</span></a>
        </div>
        <div className="cat-estampas">
          {ESTAMPAS.map((o, i) => (
            <a key={o.id} className={`cat-estampa e${i + 1}`} href={`/obra/${o.id}`} aria-label={`${o.titulo}, de ${o.de}`}>
              <span>
                <img src={`/muestra/chica/${o.id}.webp`} alt="" width="160" height="200" />
                <small>{o.titulo} · {o.de}</small>
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="cat-seccion cat-manifiesto" aria-label="Por qué">
        <p className="cat-punto">(01) Por qué</p>
        <p className="cat-grande">
          El arte se mira, se aplaude y se olvida. En Resistencia hay más de 700 esculturas en la calle y quien las hizo <span>cobró una sola vez.</span> Con
          UMBRAL cada visita deja algo: <b>una huella</b> que le paga a quien hizo la obra.
        </p>
      </section>

      <section className="cat-seccion" aria-labelledby="cat-como">
        <div className="cat-cabeza">
          <div>
            <p className="cat-punto">(02) Cómo funciona</p>
            <h2 id="cat-como">Una visita, cuatro pasos.</h2>
          </div>
          <p>No hace falta saber nada de pagos digitales. La sala pone dos QR y el resto pasa solo.</p>
        </div>
        <ol className="cat-filas">
          {PASOS.map(([t, x, tag], i) => (
            <li key={t}>
              <span className="n">{ROMANOS[i]}</span>
              <b>{t}</b>
              <span>{x}</span>
              <span className="tag">{tag}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="cat-seccion cat-demo" aria-labelledby="cat-demo">
        <div className="cat-cabeza">
          <div>
            <p className="cat-punto">(03) Red de pruebas · sin dinero real</p>
            <h2 id="cat-demo">Probá la demo en un minuto.</h2>
          </div>
          <a className="cat-btn terracota" href={OBRA_DEMO}>
            Probá la demo <span className="cat-flecha" aria-hidden="true">→</span>
          </a>
        </div>
        <ol className="cat-filas">
          {DEMO.map((x, i) => (
            <li key={i}>
              <span className="n">{ROMANOS[i]}</span>
              <span className="cat-demo-texto">{x}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="cat-guarda oliva" aria-hidden="true" />
      <section className="cat-sala" aria-labelledby="cat-moneda">
        <div className="cat-seccion">
          <p className="cat-punto">(04) La moneda</p>
          <h2 id="cat-moneda">Estuve ahí. Una por persona, por exposición.</h2>
          <div className="cat-datos izq">
            <div><b>Nº 0001</b><span>Numerada. Cada moneda lleva su número y no se repite.</span></div>
            <div><b>A tu nombre</b><span>No se vende ni se pasa. Es tuya porque fuiste.</span></div>
          </div>
          <img className="cat-moneda" src="/monedas/grande/pintura.webp" srcSet="/monedas/pintura.webp 400w, /monedas/grande/pintura.webp 1000w" sizes="(max-width: 640px) 70vw, 420px" alt="Moneda Estuve ahí de ejemplo, pensada para el Museo de Bellas Artes René Brusau, en bronce, con un rostro tallado" width="420" height="420" loading="lazy" />
          <div className="cat-datos der">
            <div><b>Diseño propio</b><span>Cada museo tiene la suya, diseñada por Lucía Paz.</span></div>
            <div><b>Solo yendo</b><span>Se consigue en la sala, no por internet.</span></div>
          </div>
          <small className="cat-pie">Moneda de ejemplo, pensada para el Museo de Bellas Artes René Brusau · Pintura chaqueña</small>
        </div>
      </section>
      <div className="cat-guarda oliva" aria-hidden="true" />

      <section className="cat-seccion" aria-labelledby="cat-monedas">
        <div className="cat-cabeza">
          <div>
            <p className="cat-punto">(05) Exposiciones de ejemplo</p>
            <h2 id="cat-monedas">Cada exposición, su moneda.</h2>
            <p className="cat-ejemplo">Son ejemplos pensados para museos de Resistencia, todavía sin confirmar.</p>
          </div>
          <a className="cat-mas" href="/exposiciones">Ver todas las exposiciones <span aria-hidden="true">→</span></a>
        </div>
        <ul className="cat-monedas">
          {MONEDAS.map((m, i) => (
            <li key={m.tema}>
              <img src={`/monedas/${m.tema}.webp`} alt={`Moneda de ejemplo pensada para el ${m.lugar}`} width="210" height="210" loading="lazy" />
              <span className="num">Nº 0{i + 1}</span>
              <b>{m.titulo}</b>
              <span>{m.lugar}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="cat-guarda tierra" aria-hidden="true" />
      <section className="cat-tierra" aria-labelledby="cat-huella">
        <div className="cat-seccion">
          <div>
            <p className="cat-punto">(06) La huella</p>
            <h2 id="cat-huella">{PRECIO_HUELLA_USD} USDC. Tres partes. Un solo pago.</h2>
            <p>Cada huella se reparte sola, en el mismo momento. Nadie la toca a mano y cada uno retira lo suyo cuando quiere.</p>
          </div>
          <ul className="cat-reparto">
            <li><b>{R.artista}%</b><span>para quien hizo la obra</span></li>
            <li><b>{R.institucion}%</b><span>para el museo o la galería</span></li>
            <li><b>{R.umbral}%</b><span>para sostener UMBRAL</span></li>
          </ul>
          <div className="cat-cifras">
            <div><small>Ejemplo · una exposición</small><b>{PERSONAS_MUSEO} personas</b></div>
            <div><small>Huellas</small><b>{HUELLAS_MUSEO}</b></div>
            <div><small>Para el museo</small><b>{usd(parte(HUELLAS_MUSEO, R.institucion))}</b></div>
            <div><small>Para los artistas</small><b>{usd(parte(HUELLAS_MUSEO, R.artista))}</b></div>
          </div>
        </div>
      </section>
      <div className="cat-guarda tierra" aria-hidden="true" />

      <section className="cat-seccion" aria-labelledby="cat-bienal">
        <div className="cat-bienal">
          <figure>
            <img src="/para-quien/bienal-800.webp" srcSet="/para-quien/bienal-480.webp 480w, /para-quien/bienal-800.webp 800w, /para-quien/bienal.webp 1200w" sizes="(max-width: 760px) 92vw, 560px" alt="Un escultor tallando un bloque de piedra al aire libre en la Bienal 2012, entre polvo y herramientas" width="1200" height="900" loading="lazy" />
            <figcaption>Tallado en la Bienal 2012 · Foto: <a href="https://commons.wikimedia.org/wiki/File:Bienal_2012_01.jpg">Sergio Andres Segovia</a>, CC BY-SA 3.0</figcaption>
          </figure>
          <div>
            <p className="cat-punto">(07) El sueño</p>
            <h2 id="cat-bienal">Una semana de Bienal. <em>Si 1 de cada 100 deja su huella.</em></h2>
            <div className="cat-grandes">
              <div><b>1,6 millones</b><span>de personas en la Bienal 2026</span></div>
              <div><b>{HUELLAS_BIENAL.toLocaleString("es-AR")}</b><span>huellas frente a las esculturas</span></div>
              <div><b>{usd(parte(HUELLAS_BIENAL, R.institucion))}</b><span>para la Bienal</span></div>
            </div>
            <p>
              Y otros {usd(parte(HUELLAS_BIENAL, R.artista))} para los escultores. Cálculo de ejemplo con el público real de 2026 (
              <a href="https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/" target="_blank" rel="noopener noreferrer">Prensa Bienal ↗</a>).
            </p>
          </div>
        </div>
      </section>

      <section className="cat-seccion cat-cierre" aria-labelledby="cat-cierre">
        <p className="cat-punto">(08) Para museos y galerías</p>
        <h2 id="cat-cierre">Sumarse no cuesta <em>nada.</em></h2>
        <p>Tu sala, tus artistas y tu público. UMBRAL pone la moneda, el cobro y las cuentas claras.</p>
        <div className="cat-botones">
          <a className="cat-btn oscuro" href="/instituciones">
            Quiero abrir mi exposición <span className="cat-flecha" aria-hidden="true">→</span>
          </a>
        </div>
        <a className="cat-mas" href="/que-es">Cómo se reparte cada huella <span aria-hidden="true">→</span></a>
        <StellarMarca className="grande lp-stellar" />
      </section>
    </div>
  );
}
