// La portada muestra los UMBRAL ABIERTO, no obras sueltas: el cliente es la institución (museo, galería o la Bienal).
// Arriba, la vitrina con cada uno y su moneda. Abajo, cada UMBRAL ABIERTO con sus obras adentro, con su cartela.
// Tocar una ficha de la vitrina baja hasta su UMBRAL ABIERTO.
// Es lo primero que se ve, así que no espera a la red: los datos están escritos acá (son las obras de cada
// ficha en #/umbral-abierto al 28/11) y las fotos son las miniaturas livianas de app/public/muestra.
// Son ejemplos pensados para estos lugares, no exposiciones confirmadas, y la gente que fue a cada uno está
// simulada para mostrar cómo se vería con concurrencia real (lo dice la web). El Instituto de Cultura no va:
// no es un museo, acompaña a los museos, que tienen su nombre y su identidad.
import { identidad } from "./anfitriones";
import { srcsetNoche } from "./comun";
import { MonedaGiratoria as Moneda } from "./MonedaGiratoria";
import "./VitrinaAbierto.css";

type Obra = { id: string; titulo: string; de: string; sinFoto?: boolean };
/** Fotos reales de la noche: [archivo, pie]. Las lleva un UMBRAL ABIERTO que muestra la sala en vez de obras. */
type Foto = readonly [string, string];
type Abierto = { tema: string; lugar: string; titulo: string; trato: string; horario: string; fecha?: string; obras: Obra[]; fotos?: readonly Foto[]; fueron?: number; suenio?: boolean };

/** Cada UMBRAL ABIERTO con sus obras. La primera obra es la que va grande en la vitrina. */
export const ABIERTOS: Abierto[] = [
  {
    // La Noche de los Museos del 28/11/2026 en Resistencia. Las fotos son reales, de esa noche (uso público).
    tema: "cultura",
    horario: "Toda la noche, en varios museos de la ciudad a la vez",
    fecha: "Sábado 28 de noviembre de 2026",
    lugar: "Museos de Resistencia",
    titulo: "La Noche de los Museos",
    trato: "Los museos de la ciudad abrieron sus puertas toda la noche. Hubo salas llenas, familias y talleres. Así se vio ese UMBRAL ABIERTO, con una sola moneda para toda la ciudad.",
    obras: [],
    fotos: [
      ["/noche/noche-1.webp", "Familias y chicos frente a una impresora 3D"],
      ["/noche/noche-2.webp", "Una sala de ciencias naturales, llena"],
      ["/noche/noche-3.webp", "Un taller abierto, con las mesas completas"],
    ],
  },
  {
    tema: "camara",
    horario: "de 18 a 24 hs (6 horas)",
    fecha: "Sábado 21 de noviembre de 2026",
    fueron: 120,
    lugar: "Museo de Medios",
    titulo: "Cámaras y radio",
    trato: "Una noche entre cámaras antiguas y radios a válvula. La gente trajo fotos de familia y charló sobre cómo se guardaba la memoria.",
    obras: [
      { id: "8a17e13813e5605d81210217329ba4ec2df0d725adba22b4826db38b65541bad", titulo: "Quietos para la foto", de: "Hernán" },
      { id: "bbc4c0e86ca4c92640d8f391f4da4e8cec8d1f9faeeb93384d31bfd682dc72cd", titulo: "Los chicos y los tambores, 1908", de: "Marcela" },
      { id: "b613936c43920f627ca1ab8cc6fc632da475f6726f6005504222f545a5947e28", titulo: "Almuerzo al aire libre", de: "Estela" },
      { id: "2338f11428e071452678cb81425a97e0f1038677a6f59edf1ae7be59f74d69bb", titulo: "Las voces del Impenetrable", de: "Martín Ojeda" },
    ],
  },
  {
    tema: "vasija",
    horario: "de 17 a 23 hs (6 horas)",
    fecha: "Sábado 14 de noviembre de 2026",
    fueron: 86,
    lugar: "Museo del Hombre Chaqueño",
    titulo: "Manos del monte",
    trato: "Cestería, tejido y telar del Chaco. Las manos que trabajan la palma y el algodón contaron cómo aprendieron el oficio.",
    obras: [
      { id: "673b6d8c445b20ac939ce10ad44a54e4fdac619876cd9c73930c8f61ef79d371", titulo: "Cestería de palma", de: "Ana Galarza" },
      { id: "cdc454c10ad3be0d2568e4ec62ae8d11cfffa85354da1b6c9c97a605c01f9a89", titulo: "Guarda del mediodía", de: "Inés Cabrera" },
      { id: "b4c66b59ec56fbeba57eecd4d7af28e17cb23c85c77c3ac8112343c4ab25fcd8", titulo: "Trama de algodón", de: "Rosa Benítez" },
      { id: "728ede139ed0b4310bf1f80758422b25312be7c1ee99a4a33a87665918652024", titulo: "La sopa paraguaya de Mirta", de: "Lucía P." },
    ],
  },
  {
    tema: "pintura",
    horario: "de 18 a 24 hs (6 horas)",
    fecha: "Sábado 7 de noviembre de 2026",
    fueron: 143,
    lugar: "Museo de Bellas Artes René Brusau",
    titulo: "Pintura chaqueña",
    trato: "Pintura y obra sobre papel en la sala, con artistas mostrando su proceso frente al público.",
    obras: [
      { id: "18b0dd405826c5306e4e58c1dcaf49b4db361d885d4d79efcdec2e5223e8649e", titulo: "Siesta", de: "Pablo Gómez" },
      { id: "b7cc29fa73577c9674b0bcce8d086ac0f28e32b853c388b7bccab331ddc0626e", titulo: "Cianotipo del patio", de: "Nicolás Vera" },
      { id: "97b8a4626f1687acd8d9a065505bc6eb663498865228df4c93543f29d5512f64", titulo: "Atardecer en el estero", de: "Ramona" },
    ],
  },
  {
    tema: "historia",
    horario: "de 17 a 22 hs (5 horas)",
    fecha: "Sábado 31 de octubre de 2026",
    fueron: 97,
    lugar: "Museo Histórico Ichoalay",
    titulo: "Postales del Chaco",
    trato: "La historia del Chaco en grabados, del quebracho a las postales. Se imprimió a mano frente al público y cada estampa llevó la firma de su autor.",
    obras: [
      { id: "3abac9c4ea6dd175b70f64abbd220de05e11cf89448859e10e5125219dc67a3b", titulo: "El dorso de la postal", de: "Aldo" },
      { id: "64feb53715b24ceef5dd9b72b43e4653b783ddb02931cb924a6ce7551587dc11", titulo: "Quebracho al atardecer", de: "Graciela Ferreyra" },
      { id: "5f87ba7f0a4d2d43675ed60214cafd5afd4ded768abc605204f90d46e43f6acc", titulo: "Vereda de lapacho", de: "Sofía Ledesma" },
      { id: "d0ab2b7ffaabb1474ce4e75d7fda57abe54cecd3fc2516520f21f3fae9141b11", titulo: "La pava de la mañana", de: "Ernesto Duarte" },
      { id: "25209c8402b42e0fb4121663619d43ba69e55e1d31a0473142e1eeed767e6179", titulo: "El museo color ladrillo", de: "Tomás" },
    ],
  },
  {
    tema: "archivo",
    horario: "de 18 a 23 hs (5 horas)",
    fecha: "Sábado 24 de octubre de 2026",
    fueron: 72,
    lugar: "Archivo Histórico",
    titulo: "Cartas de puertas abiertas",
    trato: "Una noche de puertas abiertas en el Archivo Histórico. Cartas y documentos que vuelven a leerse en voz alta, y cartas nuevas a quienes todavía no llegaron.",
    obras: [
      { id: "0efbeadfaca0492159f11b7b7a877070fe3d0eb3a45cc1af212cff6a75b179cd", titulo: "Cuando las puertas quedaban abiertas", de: "Marta Ríos" },
      { id: "55e4a1423a6e61f967359d880b941ebe79031d054b85421fe07ca29124c68b0d", titulo: "Carta a quienes todavía no llegaron", de: "Victoria Acosta" },
      { id: "a4b90b637d00f19b1a7cfc4d74285cba9dc61b595c3d587aaad5efd80c3c7e95", titulo: "Frida", de: "Carla Méndez" },
      { id: "bd8d882f1fc3826cfdba82c3adc983be0bcd622085b5133adf6bd51acb591ce4", titulo: "Estuve en la puerta", de: "Lorena Acuña" },
    ],
  },
  {
    tema: "fosil",
    horario: "de 17 a 23 hs (6 horas)",
    fecha: "Sábado 17 de octubre de 2026",
    fueron: 64,
    lugar: "Museo de Ciencias Naturales",
    titulo: "El monte y sus sonidos",
    trato: "El paisaje del norte, el monte y sus sonidos, junto a la colección de ciencias naturales.",
    obras: [
      { id: "091c0f2605a9d491d9a24f5f1cb267db6d8d2f908b2e7bea6a26cd29873892d7", titulo: "Los cerros desde el pueblo", de: "Delia" },
      { id: "ebeaba2900afd9a6b772d87dd5810d43d2e08d98a19ef8d24af53a8e39a2bd14", titulo: "La costanera del Paraná", de: "Valentina Sosa" },
      { id: "15aa392532c75debc079c073fe4e0bae7d54079bf6b848e08e975a276555f300", titulo: "Noche de verano en el barrio", de: "Hugo Maidana" },
      { id: "18a0cb534fc26730a976616bbb2ab71ef1c96b25c88a8552bf9199d64160c972", titulo: "Lluvia en el techo de chapa", de: "Beatriz Leiva" },
      { id: "7bca60cefba3b9a5fb2a87411fcebd1108ca7fbe1cc830a94735d8b2c818ec11", titulo: "El hornero en el patio", de: "Chiqui", sinFoto: true },
    ],
  },
  {
    tema: "bienal",
    horario: "Todos los días de la Bienal · de 10 a 22",
    lugar: "Bienal",
    titulo: "Tallar en vivo",
    trato: "Así soñamos la Bienal con UMBRAL. Escultores tallando en vivo frente al público, y la gente dejándole a cada uno su huella y una donación.",
    suenio: true,
    obras: [
      { id: "f23f895aa98d356b2870ec370e2b17d47ef7558592d2d7bc7a1ba13d9958b420", titulo: "Entre raíces", de: "Julián Romero" },
      { id: "282c20d7ec9c9791f8b9dae715b68bbfa41dfa8adb3df23b5a6c78590e6635f9", titulo: "El río que se mueve", de: "Tomás Aguirre" },
      { id: "dc55359be40369bbbe5ef5f9acdb8760abce17a37d9465df7b4f5382f1f4fea8", titulo: "La escalinata del museo", de: "Graciela" },
    ],
  },
];

/** Las fotos de la ficha: las de la noche si las tiene, si no las de sus obras (las que tienen foto). */
export const fotosDe = (a: Abierto) => (a.fotos ? a.fotos.map(([src]) => src) : a.obras.filter((o) => !o.sinFoto).map((o) => `/muestra/${o.id}.webp`));

/** Las fotos de la Noche vienen en tres anchos. Las de las obras, en uno solo y liviano. */
const anchos = (src: string) => {
  const n = /\/noche\/noche-([123])\.webp$/.exec(src)?.[1];
  return n ? srcsetNoche(Number(n) as 1 | 2 | 3) : undefined;
};

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** "Sábado 21 de noviembre de 2026" → el día siguiente a ese, para saber si ya pasó. */
function terminaEl(fecha?: string) {
  const m = /(\d{1,2}) de ([a-z]+) de (\d{4})/i.exec(fecha ?? "");
  const mes = m ? MESES.indexOf(m[2].toLowerCase()) : -1;
  return m && mes >= 0 ? new Date(Number(m[3]), mes, Number(m[1]) + 1) : undefined;
}
const yaFue = (a: Abierto) => {
  const fin = terminaEl(a.fecha);
  return fin ? fin.getTime() <= Date.now() : false;
};
/** "21 nov" para la etiqueta de la tarjeta. */
const fechaCorta = (fecha?: string) => {
  const fin = terminaEl(fecha);
  if (!fin) return "";
  const dia = new Date(fin.getTime() - 86400000);
  return `${dia.getDate()} ${MESES[dia.getMonth()].slice(0, 3)}`;
};

/** "4 obras de 4 artistas", "3 obras de un artista". */
export function cuantas(obras: Obra[]) {
  const artistas = new Set(obras.map((o) => o.de)).size;
  return `${obras.length} ${obras.length === 1 ? "obra" : "obras"} de ${artistas === 1 ? "un artista" : `${artistas} artistas`}`;
}

/** "120 personas fueron". */
const fueronTexto = (n: number) => `${n.toLocaleString("es-AR")} ${n === 1 ? "persona fue" : "personas fueron"}`;

const anclaDe = (tema: string) => `abierto-${tema}`;

/** Una tarjeta de la grilla: la foto, la moneda apoyada en la esquina, la fecha y el museo. */
function Tarjeta({ a }: { a: Abierto }) {
  const foto = fotosDe(a)[0];
  const paso = yaFue(a);
  return (
    <li>
      <a className={`expo-tarjeta${a.suenio ? " expo-suenio" : ""}`} href={`/exposiciones?ver=${a.tema}`} draggable={false}>
        <span className="expo-foto">
          {foto && <img src={foto} srcSet={anchos(foto)} sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 400px" alt="" width="480" height="360" loading="lazy" />}
          <span className="expo-estado">{a.suenio ? "Lo que soñamos" : paso ? `Ya fue · ${fechaCorta(a.fecha)}` : fechaCorta(a.fecha)}</span>
          <span className="expo-moneda" aria-hidden="true">
            <Moneda tema={a.tema} {...identidad(a.tema)} chico />
          </span>
        </span>
        <span className="expo-lugar">{a.suenio ? "La Bienal" : a.lugar}</span>
        <span className="expo-titulo">{a.titulo}</span>
        <span className="expo-cuantas">
          {a.fueron ? `${fueronTexto(a.fueron)} · ` : ""}
          {a.fotos ? "Fotos reales de esa noche" : cuantas(a.obras)}
        </span>
      </a>
    </li>
  );
}

/** Una exposición abierta: su moneda grande, de qué se trató y sus obras, cada una con su cartela. */
function Sala({ a }: { a: Abierto }) {
  return (
    <article id={anclaDe(a.tema)} className={`sala${a.suenio ? " sala-suenio" : ""}`} aria-labelledby={`${anclaDe(a.tema)}-titulo`}>
      <div className="sala-datos">
        {/* Grande y sin el modo chico: al darla vuelta se lee ESTUVE AHÍ en el dorso. */}
        <span className="sala-moneda">
          <Moneda tema={a.tema} {...identidad(a.tema)} />
        </span>
        <p className="sala-lugar">{a.suenio ? "El sueño · UMBRAL × Bienal" : a.lugar}</p>
        <h1 id={`${anclaDe(a.tema)}-titulo`}>{a.titulo}</h1>
        <p className="sala-horario">{a.fecha ? `${a.fecha} · ` : ""}{a.horario}</p>
        <p className="sala-trato">{a.trato}</p>
        {a.fueron && (
          <p className="sala-fueron">
            <b>{a.fueron.toLocaleString("es-AR")}</b> personas fueron y cada una se llevó su moneda, la constancia de que estuvo ahí.
          </p>
        )}
        {!a.fotos && <p className="sala-cuantas">{cuantas(a.obras)}{a.fueron ? "" : " · una moneda para quien vaya"}</p>}
        {!a.fotos && (
          <a className="enlace-tocable" href="/umbral-abierto">
            Ver quiénes fueron y qué dejaron <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
      {a.fotos ? (
        <ul className="sala-obras sala-fotos" aria-label={`Fotos de ${a.titulo}`}>
          {a.fotos.map(([src, pie]) => (
            <li key={src}>
              <img src={src} srcSet={anchos(src)} sizes="(max-width: 560px) 46vw, 300px" alt={pie} width="480" height="480" loading="lazy" />
              <span className="sala-cartela">
                <span>{pie}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="sala-obras" aria-label={`Obras de ${a.titulo}`}>
          {a.obras.map((o) => (
            <li key={o.id}>
              <a href={`/obra/${o.id}`}>
                {o.sinFoto ? (
                  <span className="sala-sin-foto" aria-hidden="true">{o.titulo}</span>
                ) : (
                  <img src={`/muestra/${o.id}.webp`} alt="" width="480" height="480" loading="lazy" />
                )}
                <span className="sala-cartela">
                  <b>{o.titulo}</b>
                  <span>{o.de}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/** Lo que viene: la Bienal 2028 y el lugar para la próxima exposición. */
function LoQueViene() {
  return (
    <aside className="expo-viene" aria-labelledby="expo-viene-titulo">
      <p className="sala-lugar">Lo que viene</p>
      <h2 id="expo-viene-titulo">La próxima puede ser en tu museo.</h2>
      <p>Las de 2026 ya pasaron. En 2028 la Bienal cumple 40 años y la fecha todavía no se anunció.</p>
      <a className="btn lleno" href="/instituciones">
        Abrí tu exposición <span aria-hidden="true">→</span>
      </a>
    </aside>
  );
}

/** Todas las exposiciones en una grilla. Con ?ver=<tema>, esa exposición completa y las demás abajo. */
export function SalasAbiertas({ ver }: { ver?: string }) {
  const elegida = ABIERTOS.find((a) => a.tema === ver);
  if (elegida) {
    return (
      <section className="salas" aria-label={elegida.titulo}>
        <a className="volver" href="/exposiciones">
          ← Todas las exposiciones
        </a>
        <Sala a={elegida} />
        <h2 className="expo-otras">Otras exposiciones</h2>
        <ul className="expo-grilla">
          {ABIERTOS.filter((a) => a !== elegida).map((a) => (
            <Tarjeta key={a.tema} a={a} />
          ))}
        </ul>
      </section>
    );
  }
  return (
    <section className="salas" aria-labelledby="salas-titulo">
      <div className="salas-cabeza">
        <p className="rotulo">Los UMBRAL ABIERTO</p>
        <h1 id="salas-titulo" className="titulo">Exposiciones de 2026</h1>
        <p className="sub">Entrar es gratis. Mirá las obras, llevate la moneda si vas y dejá tu huella en la que te mueva.</p>
        <p className="salas-ejemplo">
          Son ejemplos. La gente que fue está simulada para mostrar cómo se vería.{" "}
          <a href="/umbral-abierto">Ver quiénes fueron y qué dejaron →</a>
        </p>
      </div>
      <ul className="expo-grilla">
        {ABIERTOS.map((a) => (
          <Tarjeta key={a.tema} a={a} />
        ))}
      </ul>
      <LoQueViene />
    </section>
  );
}

/** El UMBRAL ABIERTO en el que está una obra, para mostrarlo en su ficha. */
export function abiertoDe(id: string): Abierto | undefined {
  return ABIERTOS.find((a) => a.obras.some((o) => o.id === id));
}
