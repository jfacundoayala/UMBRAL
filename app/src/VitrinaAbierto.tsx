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
    trato: "Los museos de la ciudad abrieron sus puertas toda la noche. Hubo salas llenas, familias y talleres. Con UMBRAL, toda la ciudad tendría una sola moneda para esa noche.",
    obras: [],
    fotos: [
      ["/noche/noche-1.webp", "Familias y niños frente a una impresora 3D"],
      ["/noche/noche-2.webp", "Una sala de ciencias naturales, llena"],
      ["/noche/noche-3.webp", "Un taller abierto, con las mesas completas"],
    ],
  },
  {
    tema: "camara",
    horario: "de 18 a 24 hs (6 horas)",
    fueron: 120,
    lugar: "Museo de Medios",
    titulo: "Cámaras y radio",
    trato: "Cámaras antiguas y radios a válvula. La gente trae fotos de familia y charla sobre cómo se guardaba la memoria.",
    obras: [
      { id: "de947d6af4501326487877d9caca952e4e78e97128f32e8dee4f71be18f42f4f", titulo: "Quietos para la foto", de: "Hernán" },
      { id: "d14d9696219c0f0b8b99c7843da9377e1cc24fc634d6fc44eca26153aead4c67", titulo: "Los chicos y los tambores, 1908", de: "Marcela" },
      { id: "913a8d34b99808ebc24b432a183c56df5506f7ea5304d11ffc5f4c924b7ec0a8", titulo: "Almuerzo al aire libre", de: "Estela" },
      { id: "de1536b3c1b48f18d81c6da1608716dc4c6daf2d9b9d3753581fe78f57c60b4a", titulo: "Las voces del Impenetrable", de: "Martín Ojeda" },
    ],
  },
  {
    tema: "vasija",
    horario: "de 17 a 23 hs (6 horas)",
    fueron: 86,
    lugar: "Museo del Hombre Chaqueño",
    titulo: "Manos del monte",
    trato: "Cestería, tejido y telar del Chaco. Las manos que trabajan la palma y el algodón cuentan cómo aprendieron el oficio.",
    obras: [
      { id: "6881f4648edd60f8586d79e39841001844f2a2c55877039e976bcafd641a8874", titulo: "Cestería de palma", de: "Ana Galarza" },
      { id: "e30f0d2a22269b026bcaf366838de88ea4a09c496fcb3fcbece903adf42ebcad", titulo: "Guarda del mediodía", de: "Inés Cabrera" },
      { id: "52f62f696d21c40d049e991d72ff470c54982f781e2bf33d627bb1cff62bd470", titulo: "Trama de algodón", de: "Rosa Benítez" },
      { id: "073c6bf4a076b93a4391b69b717608b52a508a25684c3164432b7da92422e9ea", titulo: "La sopa paraguaya de Mirta", de: "Lucía P." },
    ],
  },
  {
    tema: "pintura",
    horario: "de 18 a 24 hs (6 horas)",
    fueron: 143,
    lugar: "Museo de Bellas Artes René Brusau",
    titulo: "Pintura chaqueña",
    trato: "Pintura y obra sobre papel en la sala, con artistas mostrando su proceso frente al público.",
    obras: [
      { id: "b442c9c47a742876b4e08b7833a53120dd51e30569840cd95726199a161ff5ca", titulo: "Siesta", de: "Pablo Gómez" },
      { id: "a1ced9254950e9714d4ecd14e2f75880ede66cb52654c5d13d1cfbb552e1bed8", titulo: "Cianotipo del patio", de: "Nicolás Vera" },
      { id: "a94b9a32091c5ec70aa52cb2e8b4aed801c7472c41a268a34222fb152371025d", titulo: "Atardecer en el estero", de: "Ramona" },
    ],
  },
  {
    tema: "historia",
    horario: "de 17 a 22 hs (5 horas)",
    fueron: 97,
    lugar: "Museo Histórico Ichoalay",
    titulo: "Postales del Chaco",
    trato: "La historia del Chaco en grabados, del quebracho a las postales. Se imprime a mano frente al público y cada estampa lleva la firma de su autor.",
    obras: [
      { id: "dfa25fbcff0b4d973a9441b1a5227e7c511672bc2c5192346c77f01e5e40a9b2", titulo: "El dorso de la postal", de: "Aldo" },
      { id: "86f0de350f26c97a06ffe93bb688f6ad8fab4822c997926030186bcdfe381823", titulo: "Quebracho al atardecer", de: "Graciela Ferreyra" },
      { id: "b5727d466c015e8c1b98827dfa0a68dda8c02f460572163a0d4544bf17a4c197", titulo: "Vereda de lapacho", de: "Sofía Ledesma" },
      { id: "fcd207119b3a11c36082bd20d13506657500ec9276a7731f79e31f60b97f6401", titulo: "La pava de la mañana", de: "Ernesto Duarte" },
      { id: "139c1f11aa0ee2f44ab3e06b78e0e25984ee66acbf773ccb084deefeb6d7b185", titulo: "El museo color ladrillo", de: "Tomás" },
    ],
  },
  {
    tema: "archivo",
    horario: "de 18 a 23 hs (5 horas)",
    fueron: 72,
    lugar: "Archivo Histórico",
    titulo: "Cartas de puertas abiertas",
    trato: "Puertas abiertas en el Archivo Histórico. Cartas y documentos que vuelven a leerse en voz alta, y cartas nuevas a quienes todavía no llegaron.",
    obras: [
      { id: "5dcf5e80c5e006fa24dfa1217cfdf709db49792157180bf0a7f85421da153bbf", titulo: "Cuando las puertas quedaban abiertas", de: "Marta Ríos" },
      { id: "8631f39d7b5ceb3e78238d694689c73a3949e13e5d52106b59db52bcdb0be7ee", titulo: "Carta a quienes todavía no llegaron", de: "Victoria Acosta" },
      { id: "99ac8e482359eaa363c85abc69785989fdb939caf7c42465fedf3d8bcf2b0625", titulo: "Frida", de: "Carla Méndez" },
      { id: "0a84f7abfd03e007ebd0894c405bf29720439225c4b895710d94c81f431764b3", titulo: "Estuve en la puerta", de: "Lorena Acuña" },
    ],
  },
  {
    tema: "fosil",
    horario: "de 17 a 23 hs (6 horas)",
    fueron: 64,
    lugar: "Museo de Ciencias Naturales",
    titulo: "El monte y sus sonidos",
    trato: "El paisaje del norte, el monte y sus sonidos, junto a la colección de ciencias naturales.",
    obras: [
      { id: "c9784b9e801d0556f83314777bb4295badedec4231cd11f1ef0b1636ef3019b3", titulo: "Los cerros desde el pueblo", de: "Delia" },
      { id: "8d59fc447fc464b3d83b2e40c033a9e57259bed49bcc76a00d1af2a8b129acf6", titulo: "La costanera del Paraná", de: "Valentina Sosa" },
      { id: "04f1b66289364637a936641eccb7d5bfdd7d6dec94f8c4ef25b005be19e4850d", titulo: "Noche de verano en el barrio", de: "Hugo Maidana" },
      { id: "268d3deff8f5da8a5bd3f340a61ca5b3d6e951d1b1685422024afeb3426bd005", titulo: "Lluvia en el techo de chapa", de: "Beatriz Leiva" },
      { id: "5072b41aa167523a2cd4f078194eae293ecc74ad2a96621c6800c12ffa90fd85", titulo: "El hornero en el patio", de: "Chiqui", sinFoto: true },
    ],
  },
  {
    tema: "bienal",
    horario: "Todos los días de la Bienal · de 10 a 22",
    lugar: "Bienal",
    titulo: "Tallar en vivo",
    trato: "Así soñamos la Bienal con UMBRAL. Escultores tallando en vivo frente al público, y la gente dejándole a cada uno su huella.",
    suenio: true,
    obras: [
      { id: "41139d61d747d90d945a8b56f9ccd30ba3d5d6c56c61bcdf00c799a655fe2346", titulo: "Entre raíces", de: "Julián Romero" },
      { id: "1c5ffc0e1942ef6d932c9f0ec8c17ba4ca470bfd98dd72bd42da7b7b8e2ad61f", titulo: "El río que se mueve", de: "Tomás Aguirre" },
      { id: "29bb531d7a214d99b63d9970c2de4cdc6039e3801d1e11661f30d1a7cdc6e78f", titulo: "La escalinata del museo", de: "Graciela" },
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


const anclaDe = (tema: string) => `abierto-${tema}`;

/** Una tarjeta de la grilla: la foto, la moneda apoyada en la esquina, la fecha y el museo. */
function Tarjeta({ a }: { a: Abierto }) {
  const foto = fotosDe(a)[0];
  return (
    <li>
      <a className={`expo-tarjeta${a.suenio ? " expo-suenio" : ""}`} href={`/exposiciones?ver=${a.tema}`} draggable={false}>
        <span className="expo-foto">
          {foto && <img src={foto} srcSet={anchos(foto)} sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 400px" alt="" width="480" height="360" loading="lazy" />}
          <span className="expo-estado">{a.suenio ? "Lo que soñamos" : a.fotos ? `Fotos reales · ${fechaCorta(a.fecha)}` : "Ejemplo"}</span>
          <span className="expo-moneda" aria-hidden="true">
            <Moneda tema={a.tema} {...identidad(a.tema)} chico />
          </span>
        </span>
        <span className="expo-lugar">{a.suenio ? "La Bienal" : a.lugar}</span>
        <span className="expo-titulo">{a.titulo}</span>
        <span className="expo-cuantas">
          {a.fueron ? `Así se vería con ${a.fueron.toLocaleString("es-AR")} personas · ` : ""}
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
        <p className="sala-lugar">{a.suenio ? "El sueño · UMBRAL × Bienal" : a.fotos ? a.lugar : `Ejemplo pensado para el ${a.lugar}`}</p>
        <h1 id={`${anclaDe(a.tema)}-titulo`}>{a.titulo}</h1>
        <p className="sala-horario">{a.fecha ? `${a.fecha} · ` : ""}{a.horario}</p>
        <p className="sala-trato">{a.trato}</p>
        {a.fueron && (
          <p className="sala-fueron">
            Si van <b>{a.fueron.toLocaleString("es-AR")}</b> personas, cada una se lleva su moneda, la constancia de que estuvo ahí.
          </p>
        )}
        {!a.fotos && <p className="sala-cuantas">{cuantas(a.obras)}{a.fueron ? "" : " · una moneda para quien vaya"}</p>}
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
      <p>En 2028 la Bienal cumple 40 años. La fecha todavía no se anunció.</p>
      <a className="btn lleno" href="/instituciones">
        Abre tu exposición <span aria-hidden="true">→</span>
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
        <h1 id="salas-titulo" className="titulo">Así se ve una exposición con UMBRAL</h1>
        <p className="sub">Entrar es gratis. Mira las obras, llévate la moneda si vas y deja tu huella en la que te mueva.</p>
        <p className="salas-ejemplo">
          Son ejemplos pensados para museos de Resistencia, todavía sin confirmar. La Noche de los Museos sí pasó y sus fotos son reales.{" "}
          <a href="/umbral-abierto">Ver las pruebas que hicimos →</a>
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
