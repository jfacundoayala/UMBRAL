// #/que-es: lo que UMBRAL le ofrece a los museos y a la Bienal, contado para convencer.
// Orden: qué somos, el problema, UMBRAL ABIERTO en los museos, cómo funciona, el sueño con la Bienal, por qué confiar,
// qué hay de nuevo, cómo se sostiene y qué escuchamos. Sin palabras técnicas: la tecnología no se nota.
import { identidad } from "./anfitriones";
import { ir } from "./comun";
import { urlTarjeta } from "./base";
import { MonedaGiratoria as Moneda } from "./MonedaGiratoria";
import "./profundidad.css";
import { usePreciosVivos } from "./preciosVivos";
import { REPARTO_EJEMPLO as R } from "./reparto";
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
    texto: "de los artistas visuales de Argentina dice que lo que gana con su arte no le alcanza para vivir.",
    fuente: "AVAA, 2021",
    url: "https://artishockrevista.com/2021/01/11/avaa-avances-y-proyectos-para-el-2021",
  },
  {
    cifra: "+600",
    texto: "esculturas en las calles de Resistencia. Sus autores cobraron una sola vez.",
    fuente: "Bienal del Chaco",
    url: "https://bienaldelchaco.org/2026/en-el-dia-del-escultor-chaqueno-presentaron-museo-a-cielo-abierto-la-nueva-plataforma-digital-del-patrimonio-escultorico-de-resistencia/",
  },
  {
    cifra: "+1,6 millones",
    texto: "de personas fueron a la Bienal 2026. Lo que sintieron frente a cada obra se fue con ellas.",
    fuente: "Prensa Bienal",
    url: PRENSA_BIENAL,
  },
];

const PASOS = [
  ["01", "El museo arma su UMBRAL ABIERTO", "Sube las obras de sus artistas y abre la sala al público al menos 5 o 6 horas, una noche o pocos días."],
  ["02", "La gente va y deja su huella", "Unas palabras sobre la obra. Se lleva la moneda del lugar y su nombre queda junto a la obra."],
  ["03", "El artista y el museo cobran en el momento", "Cada huella se reparte en el mismo pago entre el artista, el museo y UMBRAL. Quien no puede ir apoya desde el celular."],
] as const;

// Los museos de Resistencia de la colección inicial. Son ideas pensadas para cada uno, no acuerdos firmados.
const ENCUENTROS_MUSEOS: { tema: string; numero?: number; lugar: string; idea: string }[] = [
  { tema: "camara", numero: 6, lugar: "el Museo de Medios", idea: "Cámaras antiguas, radios a válvula y las fotos de familia de la gente." },
  { tema: "pintura", numero: 13, lugar: "el Museo de Bellas Artes René Brusau", idea: "Pintura chaqueña, con artistas mostrando su proceso." },
  { tema: "historia", numero: 26, lugar: "el Museo Histórico Ichoalay", idea: "Postales, quebracho y lapacho, la historia del Chaco en grabados." },
  { tema: "archivo", numero: 1, lugar: "el Archivo Histórico Monseñor José Alumni", idea: "Cartas y documentos que vuelven a leerse en voz alta." },
  { tema: "vasija", numero: 22, lugar: "el Museo del Hombre Chaqueño Ertivio Acosta", idea: "Cestería, tejido y telar, con las manos que los hacen." },
  { tema: "fosil", numero: 10, lugar: "el Museo de Ciencias Naturales Augusto Schulz", idea: "El monte, el río y sus sonidos junto a la colección." },
];

export function QueEs() {
  const precios = usePreciosVivos();
  // Una cuenta de ejemplo con el público real de la Bienal 2026: si el 1% deja una sola donación.
  const porHuella = Number.parseFloat(precios.huella) || 1;
  const unidad = precios.huella.replace(/^[0-9.,\s]+/, "") || "USD";
  const donaciones = 16_000;
  const juntado = donaciones * porHuella;
  const n = (x: number) => x.toLocaleString("es-AR", { maximumFractionDigits: 0 });
  const bajar = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <article className="que-es">
      <header className="qe-portada">
        <p className="rotulo">Para los museos de Resistencia y la Bienal</p>
        <h1 className="titulo">Que cada visita deje una huella, y que esa huella le pague al artista.</h1>
        <p className="qe-bajada">
          UMBRAL convierte una visita al museo en algo que se vive. La gente va, dice algo sobre la obra, se lleva una moneda única y su huella le paga al artista y al museo.
          Más allá de lo tangible.
        </p>
        <div className="qe-monedas" aria-hidden="true">
          {["camara", "pintura", "vasija"].map((t) => (
            <Moneda key={t} tema={t} {...identidad(t)} chico />
          ))}
        </div>
        <p className="qe-botones qe-botones-arriba">
          <button className="btn lleno" onClick={() => bajar("qe-museos")}>Qué es UMBRAL ABIERTO</button>
          <button className="btn" onClick={() => ir("/umbral-abierto")}>Ver los UMBRAL ABIERTO</button>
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

      <section className="qe-bloque" aria-labelledby="qe-museos">
        <p className="rotulo">UMBRAL ABIERTO</p>
        <h2 id="qe-museos">Una noche en el museo, una moneda, gente nueva.</h2>
        <p className="qe-texto">
          UMBRAL ABIERTO es una colaboración de UMBRAL con un museo de Resistencia. Una exposición presencial y corta, de al menos 5 o 6 horas, en una noche o en pocos días. El
          museo pone la sala y la gente entra gratis. Cada uno paga su huella, que se reparte entre el artista, el museo y UMBRAL. El museo cobra su parte, recibe gente nueva, sabe cuántos fueron y qué sintieron, y le deja a cada visitante un recuerdo
          que no se compra.
        </p>
        <ul className="qe-museos">
          {ENCUENTROS_MUSEOS.map((x) => (
            <li key={x.tema}>
              <Moneda tema={x.tema} {...identidad(x.tema)} numero={x.numero} chico />
              <b>Pensado para {x.lugar}</b>
              <span>{x.idea}</span>
            </li>
          ))}
        </ul>
        <p className="qe-botones">
          <button className="btn lleno" onClick={() => ir("/umbral-abierto")}>Ver los UMBRAL ABIERTO de ejemplo</button>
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

      <section className="qe-bloque qe-bienal" id="qe-bienal" aria-labelledby="qe-bienal-t">
        <div className="qe-bienal-cabeza">
          <div>
            <p className="rotulo">El sueño · UMBRAL × Bienal</p>
            <h2 id="qe-bienal-t">La Bienal Internacional de Escultura del Chaco</h2>
            <p className="qe-texto">
              Cada dos años el Parque 2 de Febrero se vuelve un taller a cielo abierto. Escultores de todo el mundo tallan frente al público y la ciudad entera va a
              verlos. Soñamos con que, en esos días, cada persona pueda dejarle a cada escultor su huella y una donación.
            </p>
          </div>
          <figure className="qe-bienal-foto">
            <img src={foto(ENTRE_RAICES)} alt="Entre raíces, una talla en algarrobo" loading="lazy" />
            <figcaption>Entre raíces, del ejemplo que soñamos para la Bienal</figcaption>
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
        <p className="qe-gancho">Hoy todas esas personas miran, aplauden y se van. Con UMBRAL, cada una puede dejar su huella y apoyar a quien talla.</p>

        <h3 className="qe-sub">Lo que le ofrecemos</h3>
        <ol className="qe-oferta">
          <li>
            <b>Cada escultor recibe donaciones.</b> Desde el primer golpe de cincel la obra está en UMBRAL. La gente le deja su huella y una donación, y la mayor parte le
            llega en el momento, también después de que la obra queda en la calle.
          </li>
          <li>
            <b>Una moneda por cada día.</b> Cada jornada tiene su moneda propia, con el nombre de la Bienal en el borde. Quien va todos los días junta la colección
            completa.
          </li>
          <li>
            <b>El mundo dona desde el celular.</b> Los 147 países que la siguen por redes pueden apoyar a cada escultor sin viajar.
          </li>
          <li>
            <b>La Bienal ve todo en vivo.</b> Cuántas personas fueron, qué sintieron frente a cada obra y cuánto recibió cada escultor.
          </li>
          <li>
            <b>Un voto del público que nadie discute.</b> Uno por persona que estuvo, con comprobante público.
          </li>
        </ol>
        <div className="qe-cuenta">
          <p className="rotulo">Una cuenta de ejemplo</p>
          <p>
            Si solo el 1% de quienes fueron en 2026 donara {precios.huella}, serían <b>{n(donaciones)} donaciones</b>. Juntarían{" "}
            <b>
              {n(juntado)} {unidad}
            </b>{" "}
            y <b>{n((juntado * R.artista) / 100)} {unidad}</b> llegarían directo a los escultores.
          </p>
        </div>
        <p className="qe-botones">
          <button className="btn lleno" onClick={() => ir("/umbral-abierto")}>Ver el ejemplo de la Bienal</button>
        </p>
      </section>

      <section className="qe-bloque qe-cadena" aria-labelledby="qe-cadena">
        <p className="rotulo">Por qué confiar</p>
        <h2 id="qe-cadena">Lo que pasa en UMBRAL, nadie lo puede borrar.</h2>
        <ul className="qe-funciones">
          <li>
            <div className="qe-func-moneda">
              <Moneda tema="camara" {...identidad("camara")} numero={6} />
              <Moneda tema="camara" {...identidad("camara")} numero={7} />
            </div>
            <small className="qe-func-pie">Dos monedas del mismo UMBRAL ABIERTO. Mismo diseño del lugar, cada una con su número.</small>
            <b>Una moneda única por lugar</b>
            <span>Solo la da el museo y solo a quien estuvo. No se vende ni se pasa a otro, por eso prueba que fuiste.</span>
          </li>
          <li>
            <span className="qe-icono" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 24c4-1 6-8 9-8s1 7 4 7 4-5 6-5 2 3 5 3" />
                <path d="M21 4l5 5-9 9-6 1 1-6z" />
              </svg>
            </span>
            <b>Tu nombre queda para siempre</b>
            <span>Cada obra queda a nombre de quien la hizo y cada huella a nombre de quien la dejó, como al pie de una escultura.</span>
          </li>
          <li>
            <span className="qe-icono" aria-hidden="true">{R.umbral}%</span>
            <b>El reparto es automático</b>
            <span>El artista y el museo cobran su parte en el mismo pago. UMBRAL se queda con el {R.umbral}%. Nadie retiene ni liquida a mano.</span>
          </li>
          <li>
            <span className="qe-icono" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 16s5-8 13-8 13 8 13 8-5 8-13 8S3 16 3 16z" />
                <circle cx="16" cy="16" r="4" />
              </svg>
            </span>
            <b>Cuentas a la vista</b>
            <span>
              Cualquiera ve cuánto juntó cada lugar y a dónde fue. <a href="#/cuentas">Ver las cuentas claras</a>
            </span>
          </li>
        </ul>
        <p className="qe-nota">Todo pasa en segundos y casi sin costo. Quien deja su huella no tiene que entender cómo funciona por dentro.</p>
      </section>

      <section className="qe-bloque" aria-labelledby="qe-nuevo">
        <p className="rotulo">Qué hay de nuevo</p>
        <h2 id="qe-nuevo">No vendemos obras. Vendemos participación.</h2>
        <ul className="qe-lista">
          <li>
            <b>El arte de la calle empieza a cobrar.</b> Una escultura en la plaza lleva una placa con QR de su autor. Si alguien pega una falsa, la ficha avisa.
          </li>
          <li>
            <b>Cada moneda tiene la identidad de su anfitrión.</b> Su nombre en el borde y el tema de la noche al centro.
          </li>
          <li>
            <b>La obra muestra lo que hizo sentir.</b> Las huellas forman un hilo alrededor de cada obra, no un número de me gusta.
          </li>
        </ul>
      </section>

      <section className="qe-bloque" aria-labelledby="qe-modelo">
        <p className="rotulo">Cómo se sostiene</p>
        <h2 id="qe-modelo">El público entra gratis. Su huella le paga al artista.</h2>
        <ul className="qe-cifras qe-cifras-chicas qe-cifras-4">
          <li>
            <b>{precios.huella}</b>
            <span>cada huella. Por ejemplo, {R.artista}% al artista, {R.institucion}% al museo y {R.umbral}% a UMBRAL</span>
          </li>
          <li>
            <b>El museo</b>
            <span>no paga nada por sumarse. Pone la sala, trae la gente y cobra su parte de cada huella</span>
          </li>
          <li>
            <b>En la Bienal</b>
            <span>la gente dona a cada escultor. La mayor parte es para quien talla</span>
          </li>
          <li>
            <b>{R.umbral}%</b>
            <span>de cada huella para UMBRAL, siempre igual. Así nos sostenemos</span>
          </li>
        </ul>
        <p className="qe-camino">Resistencia → sus museos → la Bienal → los museos de todo el país → afuera</p>
      </section>

      <section className="qe-bloque" aria-labelledby="qe-validacion">
        <p className="rotulo">Lo que escuchamos</p>
        <h2 id="qe-validacion">Validación</h2>
        <ul className="qe-lista">
          <li>
            <b>El jurado de BAF</b> nos recomendó ofrecerlo a los museos y a la Bienal, no a cada persona, y que la tecnología no se note. Cambiamos el modelo por
            eso.
          </li>
          <li>
            <b>Un trabajador de la cultura del Chaco</b> que acompaña la Noche de los Museos respondió muy bien y nos pasó el contacto de dos museos para
            seguir. En el celular se veían pocas imágenes, y agrandamos las fotos.
          </li>
          <li>
            <b>Un escultor premiado en concursos</b> nos contó que muchos escultores ganadores la están pasando mal, él también. Para él, UMBRAL ayudaría a
            juntar recursos y a ganar visibilidad.
          </li>
          <li>
            <b>El 82,5% de las visitas digitales de la Bienal 2026 fue desde un celular.</b> Por eso UMBRAL se piensa primero para el teléfono.
          </li>
        </ul>
      </section>

      <p className="qe-botones">
        <button className="btn lleno" onClick={() => ir("/umbral-abierto")}>Ver los UMBRAL ABIERTO</button>
        <button className="btn" onClick={() => ir("/obras")}>Ver las obras</button>
      </p>
      <p className="qe-pie">Empezamos en Resistencia, Chaco, la ciudad de las esculturas. Los ejemplos son una demostración, pensada para estos lugares.</p>
    </article>
  );
}
