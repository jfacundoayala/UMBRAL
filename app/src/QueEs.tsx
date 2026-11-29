// #/que-es: lo que UMBRAL le ofrece a la Bienal, a los museos y a las galerías, contado para convencer.
// Orden: qué somos, el problema, la Bienal y su magnitud, qué le ofrecemos, cómo funciona, por qué blockchain,
// las exposiciones en museos, qué hay de nuevo, cómo se sostiene y qué escuchamos. Pocas palabras y muchas imágenes.
import { identidad } from "./anfitriones";
import { ir } from "./comun";
import { urlTarjeta } from "./base";
import { Moneda } from "./Moneda";
import { usePreciosVivos } from "./preciosVivos";
import "./QueEs.css";

const foto = (id: string, ext = "webp") => urlTarjeta(id, `${id}/foto.${ext}`);
const ENTRE_RAICES = "f23f895aa98d356b2870ec370e2b17d47ef7558592d2d7bc7a1ba13d9958b420";

const PRENSA_BIENAL = "https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/";
const ESCULTORES_2026 = "https://prensa.bienaldelchaco.org/bienal-del-chaco-2026-los-escultores-seleccionados-y-la-agenda-completa";
const DIGITAL_2026 = "https://prensa.bienaldelchaco.org/el-otro-predio/";
const PATRIMONIO_2026 =
  "https://chaco.gob.ar/noticia-bienal-2026-17-escultores-de-todo-el-mundo-crearan-nuevas-obras-que-se-sumaran-al-patrimonio-de-resistencia-2026-07-17-18-22";

const MAGNITUD = [
  { cifra: "+1,6 millones", texto: "de personas en ocho días, en la edición 2026", fuente: "Prensa Bienal", url: PRENSA_BIENAL },
  { cifra: "439", texto: "postulaciones de 70 países para tallar en el certamen", fuente: "Prensa Bienal", url: ESCULTORES_2026 },
  { cifra: "147 países", texto: "la siguieron por sus canales, y el 82,5% desde el celular", fuente: "Prensa Bienal", url: DIGITAL_2026 },
  { cifra: "Desde 1988", texto: "y cada obra nueva queda en las calles de Resistencia", fuente: "Gobierno del Chaco", url: PATRIMONIO_2026 },
];

const PROBLEMA = [
  {
    cifra: "58%",
    texto: "de los artistas visuales de Argentina no vive de lo que gana con su arte.",
    fuente: "AVAA",
    url: "https://artishockrevista.com/2021/01/11/avaa-avances-y-proyectos-para-el-2021",
  },
  {
    cifra: "+600",
    texto: "esculturas en las calles de Resistencia. Sus autores cobraron una sola vez.",
    fuente: "Bienal del Chaco",
    url: "https://bienaldelchaco.org/2026/en-el-dia-del-escultor-chaqueno-presentaron-museo-a-cielo-abierto-la-nueva-plataforma-digital-del-patrimonio-escultorico-de-resistencia/",
  },
  {
    cifra: "0",
    texto: "rastros quedan de lo que cada persona sintió frente a una obra cuando se va.",
  },
];

const PASOS = [
  ["01", "El anfitrión arma la exposición", "Sube las obras de sus artistas y la abre al público en la sala o en el predio."],
  ["02", "La gente va y deja su huella", "Unas palabras sobre la obra. Se lleva la moneda de la exposición y su nombre queda junto a la obra."],
  ["03", "El artista cobra en el momento", "El 80% de cada huella es suyo. Quien no puede ir apoya desde el celular."],
] as const;

const ENCUENTROS_MUSEOS = [
  { tema: "pintura", lugar: "MUBA", idea: "Una noche de pintura chaqueña con artistas mostrando su proceso." },
  { tema: "camara", lugar: "Museo de Medios", idea: "Cámaras antiguas, radios a válvula y las fotos de familia de la gente." },
  { tema: "vasija", lugar: "Museo del Hombre Chaqueño", idea: "Cestería, tejido y telar, con las manos que los hacen." },
  { tema: "fosil", lugar: "Ciencias Naturales", idea: "El monte, el río y sus sonidos junto a la colección." },
  { tema: "grabado", lugar: "Galerías de arte", idea: "Una tarde de grabado impreso a mano frente al público." },
];

export function QueEs() {
  const precios = usePreciosVivos();
  const parte = precios.parte;
  const p = parte.toLocaleString("es-AR");
  // Una cuenta de ejemplo con el público real de la Bienal 2026: si el 1% deja una sola huella.
  const porHuella = Number.parseFloat(precios.huella) || 1;
  const unidad = precios.huella.replace(/^[0-9.,\s]+/, "") || "USDC";
  const huellas = 16_000;
  const juntado = huellas * porHuella;
  const n = (x: number) => x.toLocaleString("es-AR", { maximumFractionDigits: 0 });

  return (
    <article className="que-es">
      <header className="qe-portada">
        <p className="rotulo">Para la Bienal, los museos y las galerías</p>
        <h1 className="titulo">Que cada visita deje una huella, y que esa huella le pague al artista.</h1>
        <p className="qe-bajada">
          UMBRAL convierte una exposición en algo que se vive. La gente va, dice algo sobre la obra, se lleva una moneda única y el {p}% va a quien la hizo. Más allá
          de lo tangible.
        </p>
        <div className="qe-monedas" aria-hidden="true">
          {["escultura", "bienal", "vasija"].map((t) => (
            <Moneda key={t} tema={t} {...identidad(t)} chico />
          ))}
        </div>
        <p className="qe-botones qe-botones-arriba">
          <button className="btn lleno" onClick={() => document.getElementById("qe-bienal")?.scrollIntoView({ behavior: "smooth" })}>
            Lo que le ofrecemos a la Bienal
          </button>
          <button className="btn" onClick={() => ir("/exposiciones")}>Ver las exposiciones</button>
        </p>
      </header>

      <section className="qe-bloque" aria-labelledby="qe-problema">
        <p className="rotulo">El problema</p>
        <h2 id="qe-problema">El arte se mira, se aplaude y se olvida. Quien lo hizo no vuelve a cobrar.</h2>
        <ul className="qe-cifras">
          {PROBLEMA.map((x) => (
            <li key={x.cifra}>
              <b>{x.cifra}</b>
              <span>{x.texto}</span>
              {x.url && (
                <a href={x.url} target="_blank" rel="noopener noreferrer">
                  {x.fuente} ↗
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="qe-bloque qe-bienal" id="qe-bienal" aria-labelledby="qe-bienal-t">
        <div className="qe-bienal-cabeza">
          <div>
            <p className="rotulo">Nuestro primer cliente ideal</p>
            <h2 id="qe-bienal-t">La Bienal Internacional de Escultura del Chaco</h2>
            <p className="qe-texto">
              Cada dos años el Parque 2 de Febrero se vuelve un taller a cielo abierto. Escultores de todo el mundo tallan frente al público y la ciudad entera
              va a verlos. Es uno de los eventos de arte más grandes del país.
            </p>
          </div>
          <figure className="qe-bienal-foto">
            <img src={foto(ENTRE_RAICES)} alt="Entre raíces, una talla en algarrobo" loading="lazy" />
            <figcaption>Entre raíces, de la exposición de ejemplo pensada para la Bienal</figcaption>
          </figure>
        </div>
        <ul className="qe-cifras qe-cifras-4">
          {MAGNITUD.map((x) => (
            <li key={x.cifra}>
              <b>{x.cifra}</b>
              <span>{x.texto}</span>
              <a href={x.url} target="_blank" rel="noopener noreferrer">
                {x.fuente} ↗
              </a>
            </li>
          ))}
        </ul>
        <p className="qe-gancho">Hoy ese millón y medio de personas mira, aplaude y se va. Con UMBRAL, cada una puede dejar su huella.</p>

        <h3 className="qe-sub">Lo que le ofrecemos</h3>
        <ol className="qe-oferta">
          <li>
            <b>Una moneda por cada día.</b> Cada jornada tiene su moneda propia, con el nombre de la Bienal en el borde. Quien va todos los días
            junta la colección completa.
          </li>
          <li>
            <b>Cada escultor cobra por su obra.</b> Desde el primer golpe de cincel la obra está en UMBRAL. La gente le deja su huella y el {p}% le llega en el
            momento, también después de que la obra queda en la calle.
          </li>
          <li>
            <b>El mundo participa desde el celular.</b> Los 147 países que la siguen por redes pueden apoyar a cada escultor sin viajar.
          </li>
          <li>
            <b>La Bienal ve todo en vivo.</b> Cuántas personas fueron, qué sintieron frente a cada obra y cuánto juntó cada escultor.
          </li>
          <li>
            <b>Propuesta.</b> Que el voto del público quede firmado en Stellar, uno por persona que estuvo, y que nadie lo pueda discutir.
          </li>
        </ol>
        <div className="qe-cuenta">
          <p className="rotulo">Una cuenta de ejemplo</p>
          <p>
            Si solo el 1% de quienes fueron en 2026 dejara una huella de {precios.huella}, serían <b>{n(huellas)} huellas</b> y{" "}
            <b>
              {n(juntado)} {unidad}
            </b>
            . De eso, <b>{n((juntado * parte) / 100)} {unidad}</b> irían directo a los escultores.
          </p>
        </div>
        <p className="qe-botones">
          <button className="btn lleno" onClick={() => ir("/exposiciones")}>Ver la exposición de ejemplo de la Bienal</button>
        </p>
      </section>

      <section className="qe-bloque" aria-labelledby="qe-como">
        <p className="rotulo">Cómo funciona</p>
        <h2 id="qe-como">Lo presencial es el centro. El celular es la vidriera.</h2>
        <ol className="qe-pasos">
          {PASOS.map(([num, t, d]) => (
            <li key={num}>
              <span className="qe-num">{num}</span>
              <b>{t}</b>
              <span>{d}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="qe-bloque qe-cadena" aria-labelledby="qe-cadena">
        <p className="rotulo">Por qué blockchain</p>
        <h2 id="qe-cadena">Necesaria, no decorativa.</h2>
        <ul className="qe-funciones">
          <li>
            <div className="qe-func-moneda">
              <Moneda tema="bienal" {...identidad("bienal")} />
            </div>
            <b>Una moneda única por exposición</b>
            <span>Un NFT que solo emite el anfitrión y solo a quien estuvo. No se vende ni se transfiere, por eso prueba que fuiste.</span>
          </li>
          <li>
            <span className="qe-icono" aria-hidden="true">✍</span>
            <b>Atribución que nadie borra</b>
            <span>Cada obra queda firmada por quien la hizo y cada huella por quien la dejó. Tu nombre queda junto a la obra, con comprobante público.</span>
          </li>
          <li>
            <span className="qe-icono" aria-hidden="true">{p}%</span>
            <b>El reparto lo hace el contrato</b>
            <span>El {p}% llega al artista en el mismo pago. Nadie retiene ni liquida a mano.</span>
          </li>
          <li>
            <span className="qe-icono" aria-hidden="true">◎</span>
            <b>Cuentas a la vista</b>
            <span>
              Cualquiera ve cuánto juntó cada exposición y a dónde fue. <a href="#/cuentas">Ver las cuentas claras</a>
            </span>
          </li>
        </ul>
        <p className="qe-nota">En Stellar cada acción cuesta centavos y llega en segundos. Por eso un pago de {precios.huella} tiene sentido.</p>
      </section>

      <section className="qe-bloque" aria-labelledby="qe-museos">
        <p className="rotulo">Exposiciones en los museos</p>
        <h2 id="qe-museos">Una noche, una exposición, una moneda.</h2>
        <p className="qe-texto">
          Entre Bienal y Bienal, cada museo de Resistencia puede armar su propia exposición de una noche. Pone la sala y paga la huella de quien va. A cambio recibe gente nueva,
          la puede medir y le deja a cada visitante un recuerdo que no se compra.
        </p>
        <ul className="qe-museos">
          {ENCUENTROS_MUSEOS.map((x) => (
            <li key={x.tema}>
              <Moneda tema={x.tema} {...identidad(x.tema)} chico />
              <b>Pensado para {x.lugar}</b>
              <span>{x.idea}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="qe-bloque" aria-labelledby="qe-nuevo">
        <p className="rotulo">Qué hay de nuevo</p>
        <h2 id="qe-nuevo">No vendemos obras. Vendemos participación.</h2>
        <ul className="qe-lista">
          <li>
            <b>El arte de la calle empieza a cobrar.</b> Una escultura en la plaza lleva una placa con QR firmada por su autor. Una trucha se nota.
          </li>
          <li>
            <b>Cada moneda tiene la identidad de su anfitrión.</b> Su nombre en el borde y el tema de la exposición al centro.
          </li>
          <li>
            <b>La obra muestra lo que hizo sentir.</b> Las huellas forman un hilo alrededor de cada obra, no un número de me gusta.
          </li>
        </ul>
      </section>

      <section className="qe-bloque" aria-labelledby="qe-modelo">
        <p className="rotulo">Cómo se sostiene</p>
        <h2 id="qe-modelo">Paga la institución. El público entra gratis. El artista cobra.</h2>
        <ul className="qe-cifras qe-cifras-chicas">
          <li>
            <b>{precios.huella}</b>
            <span>cada huella. El {p}% al artista y el resto a UMBRAL</span>
          </li>
          <li>
            <b>El anfitrión</b>
            <span>paga la huella de quien va a su exposición. Invierte en su propia concurrencia</span>
          </li>
          <li>
            <b>{precios.exponer}</b>
            <span>exponer una obra suelta</span>
          </li>
        </ul>
        <p className="qe-camino">Resistencia → la Bienal y el MUSEUM → los museos → las galerías → todo el país → afuera</p>
      </section>

      <section className="qe-bloque" aria-labelledby="qe-validacion">
        <p className="rotulo">Lo que escuchamos</p>
        <h2 id="qe-validacion">Validación</h2>
        <ul className="qe-lista">
          <li>
            <b>El jurado de BAF</b> nos recomendó ofrecerlo a museos, la Bienal y galerías, no a cada persona. Cambiamos el modelo por eso.
          </li>
          <li>
            <b>Una entrevista del 28/11</b> tuvo muy buena respuesta, pero en el celular se veían pocas imágenes. Agrandamos las fotos y acortamos el texto.
          </li>
          <li>
            <b>El 82,5% de las visitas digitales de la Bienal 2026 fue desde un celular.</b> Por eso UMBRAL se piensa primero para el teléfono.
          </li>
        </ul>
      </section>

      <p className="qe-botones">
        <button className="btn lleno" onClick={() => ir("/exposiciones")}>Ver las exposiciones</button>
        <button className="btn" onClick={() => ir("/obras")}>Ver las obras</button>
      </p>
      <p className="qe-pie">Empezamos en Resistencia, Chaco, la ciudad de las esculturas. Los ejemplos son de la red de pruebas, pensados para estos lugares.</p>
    </article>
  );
}
