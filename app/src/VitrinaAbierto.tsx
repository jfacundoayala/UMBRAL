// The home page shows the UMBRAL ABIERTO events, not loose works: the client is the institution (museum, gallery or the Biennial).
// At the top, the vitrine with each one and its seal. Below, each UMBRAL ABIERTO with its works inside, with its label.
// Tapping a vitrine card scrolls down to its UMBRAL ABIERTO.
// It is the first thing seen, so it does not wait for the network: the data is written here (they are the works of each
// card in #/umbral-abierto as of 28 Nov) and the photos are the light thumbnails in app/public/muestra.
// They are examples thought for these places, not confirmed exhibitions, and the people who went to each one are
// simulated to show how it would look with real attendance (the site says so). The Instituto de Cultura is not included:
// it is not a museum, it accompanies the museums, which have their name and their identity.
import { identidad } from "./anfitriones";
import { MonedaGiratoria as Moneda } from "./MonedaGiratoria";
import "./VitrinaAbierto.css";
import { PortadaFoto } from "./PortadaFoto";

type Obra = { id: string; titulo: string; de: string; sinFoto?: boolean };
/** Real photos of an event: [file, caption]. A UMBRAL ABIERTO that shows the room instead of works carries them. */
type Foto = readonly [string, string];
type Abierto = { tema: string; lugar: string; titulo: string; trato: string; horario: string; fecha?: string; obras: Obra[]; fotos?: readonly Foto[]; fueron?: number; suenio?: boolean };

/** Each UMBRAL ABIERTO with its works. The first work is the one that goes large in the vitrine. */
export const ABIERTOS: Abierto[] = [
  {
    tema: "camara",
    horario: "de 18 a 24 hs (6 horas)",
    fueron: 200,
    lugar: "Museo de Medios",
    titulo: "Cámaras y radio",
    trato: "Cámaras antiguas y radios a válvula. La gente trae fotos de familia y charla sobre cómo se guardaba la memoria.",
    obras: [
      { id: "e383fbc62b9aa8c53edf9c5117de77c056b1a7abf8de945f958255e50ad546b4", titulo: "Quietos para la foto", de: "Hernán" },
      { id: "8edfe50fb912729e388d05f12e38259c421b033eeecea0a62310134c8beffdec", titulo: "Los chicos y los tambores, 1908", de: "Marcela" },
      { id: "ec53a1f181917e21e815d60f154d522ab8d998a418aa641547ecf711074b0c7a", titulo: "Almuerzo al aire libre", de: "Estela" },
      { id: "469a27f6b40f7e8b1d3f587cadf97b5c544077158074847724e9f2ad32965251", titulo: "Las voces del Impenetrable", de: "Martín Ojeda" },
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
      { id: "8d88e3bf3d9b0822168037ca71a25758595bc595cc9da5e0cc1c3d9766e53523", titulo: "Cestería de palma", de: "Ana Galarza" },
      { id: "adf35225b79192c9a117390223ec71ab7f70dcc4bf797f4f2b5618748815f8aa", titulo: "Guarda del mediodía", de: "Inés Cabrera" },
      { id: "ce2ccaf6659922e2629a53f3c490a92ba564fef4b699db1f0b9ce8677e81437e", titulo: "Trama de algodón", de: "Rosa Benítez" },
      { id: "ea9840f6b690f1aa6a63b87104e2f7aa03a4c6755a1f3d8fc8fca12e66421731", titulo: "La sopa paraguaya de Mirta", de: "Lucía P." },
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
      { id: "0462813ae4871b857aaf3516dcb0dcc6280d13626d501f89701257b2c3420c19", titulo: "Atardecer en el estero", de: "Ramona" },
      { id: "8103edbbe7f73b20f70968a78ad61f9a25c8c49d1e283831167eea757bb6f401", titulo: "Siesta", de: "Pablo Gómez" },
      { id: "11abf74bba28f1603d5ced6a8d500a562f3a0bdc6641f156162318c6fb66f260", titulo: "Cianotipo del patio", de: "Nicolás Vera" },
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
      { id: "aaf51b88e337026d9938b23e010950e17ac22882cc66799462517edb4bf6cbfa", titulo: "El dorso de la postal", de: "Aldo" },
      { id: "8dfd4d135dc4193edfa96d9da37beb41ec06f7b72dac16b275903daf2cb35bfc", titulo: "Quebracho al atardecer", de: "Graciela Ferreyra" },
      { id: "fff1ace5e8ddb5d557093fad8df5efafadc6c7c1020bcdad1441b89c16c2da3a", titulo: "Vereda de lapacho", de: "Sofía Ledesma" },
      { id: "26f86b5afed31f2c262a0ec9257cdb4885eec337fcbc797616034ef3e4eb1ad3", titulo: "La pava de la mañana", de: "Ernesto Duarte" },
      { id: "d94ea462905b9b8b9cbc5cd88262e78584e21cfa95529fb38718e5bb41ab3908", titulo: "El museo color ladrillo", de: "Tomás" },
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
      { id: "5aadc2c28e465bdf5cdaf5a70899313121d5e25df1fb05da0bca695b79e6bf4a", titulo: "Cuando las puertas quedaban abiertas", de: "Marta Ríos" },
      { id: "58d8663b04a42a0f6664142be8514461223c5666812868ad2432408b3996ba8d", titulo: "Carta a quienes todavía no llegaron", de: "Victoria Acosta" },
      { id: "a5af7730e5d39e92e2ee2d10a284b8e9c50acf1183b4bf099988eb046c2cfd0a", titulo: "Frida", de: "Carla Méndez" },
      { id: "1f71fdb6e3be05d64670894d3a817ff4009f6379d72a30cc66d25ccdd51344ae", titulo: "Estuve en la puerta", de: "Lorena Acuña" },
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
      { id: "9c4c3754eee515314d55ca84f49b5f6c822ec4715d45971c44e51656b3cdeed7", titulo: "Los cerros desde el pueblo", de: "Delia" },
      { id: "b1e264a4e5ef0ceb879c0235974af4b1fc6035517058bb8ef238783194aaf45e", titulo: "La costanera del Paraná", de: "Valentina Sosa" },
      { id: "2e845dcee29e769780362e68d38454190c037fd153aab732c0fea1ba594e14b8", titulo: "Noche de verano en el barrio", de: "Hugo Maidana" },
      { id: "1abffc0842e173a77c6f9360a16be2f72e543a32ea609321e767077e79182c28", titulo: "Lluvia en el techo de chapa", de: "Beatriz Leiva" },
      { id: "9665255cd4c5e912a2c22c2fa7ce9d29d8b8f9aa37a37f9871955138360eed03", titulo: "El hornero en el patio", de: "Chiqui", sinFoto: true },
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
      { id: "1f98566acab64e325a9c649e54ff45503651396b42230a2855cd76c6485de493", titulo: "Entre raíces", de: "Julián Romero" },
      { id: "23a7993e870bed6cfda535ecd5e0714be5ef37355be7c970d3b5b67efefa25c6", titulo: "El río que se mueve", de: "Tomás Aguirre" },
      { id: "e52f7fee3cff2864003b3da4df9dead6ea789129e93cad9bffd4eb800d43d930", titulo: "La escalinata del museo", de: "Graciela" },
    ],
  },
];

/** The card's photos: the event's if it has them, otherwise its works' (the ones that have a photo). */
export const fotosDe = (a: Abierto) => (a.fotos ? a.fotos.map(([src]) => src) : a.obras.filter((o) => !o.sinFoto).map((o) => `/muestra/${o.id}.webp`));


const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** "Sábado 21 de noviembre de 2026" → the day after that, to know whether it has already passed. */
function terminaEl(fecha?: string) {
  const m = /(\d{1,2}) de ([a-z]+) de (\d{4})/i.exec(fecha ?? "");
  const mes = m ? MESES.indexOf(m[2].toLowerCase()) : -1;
  return m && mes >= 0 ? new Date(Number(m[3]), mes, Number(m[1]) + 1) : undefined;
}
/** "21 nov" for the card's label. */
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
const lugarDe = (a: Abierto) => (a.suenio ? "El sueño · UMBRAL × Bienal" : a.fotos ? a.lugar : `Ejemplo pensado para el ${a.lugar}`);

/** A grid card: the photo, the seal resting in the corner, the date and the museum. */
function Tarjeta({ a }: { a: Abierto }) {
  const foto = fotosDe(a)[0];
  return (
    <li>
      <a className={`expo-tarjeta${a.suenio ? " expo-suenio" : ""}`} href={`/exposiciones?ver=${a.tema}`} draggable={false}>
        <span className="expo-foto">
          {foto && <img src={foto} sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 400px" alt="" width="480" height="360" loading="lazy" />}
          <span className="expo-estado">{a.suenio ? "Lo que soñamos" : a.fotos ? `Fotos reales · ${fechaCorta(a.fecha)}` : "Ejemplo"}</span>
          <span className="expo-moneda" aria-hidden="true">
            <Moneda tema={a.tema} {...identidad(a.tema)} chico />
          </span>
        </span>
        <span className="expo-lugar">{a.suenio ? "La Bienal" : a.lugar}</span>
        <span className="expo-titulo">{a.titulo}</span>
        <span className="expo-cuantas">
          {a.fueron ? `Así se vería con ${a.fueron.toLocaleString("es-AR")} personas · ` : ""}
          {a.fotos ? "Fotos reales de la exposición" : cuantas(a.obras)}
        </span>
      </a>
    </li>
  );
}

/** An open exhibition: its large seal, what it was about and its works, each with its label. */
function Sala({ a, conPortada }: { a: Abierto; conPortada?: boolean }) {
  return (
    <article id={anclaDe(a.tema)} className={`sala${a.suenio ? " sala-suenio" : ""}`} aria-labelledby={`${anclaDe(a.tema)}-titulo`}>
      <div className="sala-datos">
        {/* Large and without the small mode: when flipped, ESTUVE AHÍ can be read on the back. */}
        <span className="sala-moneda">
          <Moneda tema={a.tema} {...identidad(a.tema)} />
        </span>
        {!conPortada && (
          <>
            <p className="sala-lugar">{lugarDe(a)}</p>
            <h1 id={`${anclaDe(a.tema)}-titulo`}>{a.titulo}</h1>
            <p className="sala-horario">{a.fecha ? `${a.fecha} · ` : ""}{a.horario}</p>
          </>
        )}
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
              <img src={src} sizes="(max-width: 560px) 46vw, 300px" alt={pie} width="480" height="480" loading="lazy" />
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

/** What is coming: the 2028 Biennial and the place for the next exhibition. */
function LoQueViene() {
  return (
    <aside className="expo-viene" aria-labelledby="expo-viene-titulo">
      <p className="sala-lugar">Lo que viene</p>
      <h2 id="expo-viene-titulo">La próxima puede ser en tu museo.</h2>
      <p>En 2028 la Bienal cumple 40 años. La fecha todavía no se anunció.</p>
      <a className="btn lleno" href="/instituciones">
        Abrí tu exposición <span aria-hidden="true">→</span>
      </a>
    </aside>
  );
}

/** All the exhibitions in a grid. With ?ver=<theme>, that exhibition in full and the others below. */
export function SalasAbiertas({ ver }: { ver?: string }) {
  const elegida = ABIERTOS.find((a) => a.tema === ver);
  if (elegida) {
    const foto = fotosDe(elegida)[0];
    return (
      <>
        {foto && (
          <PortadaFoto
            foto={foto}
            volver={{ texto: "← Todas las exposiciones", href: "/exposiciones" }}
            rotulo={lugarDe(elegida)}
            titulo={elegida.titulo}
            idTitulo={`${anclaDe(elegida.tema)}-titulo`}
            bajada={`${elegida.fecha ? `${elegida.fecha} · ` : ""}${elegida.horario}`}
          >
            <span className="pf-dato">{elegida.fotos ? "Fotos reales de la exposición" : cuantas(elegida.obras)}</span>
          </PortadaFoto>
        )}
      <section className="salas" aria-label={elegida.titulo}>
        {!foto && (
          <a className="volver" href="/exposiciones">
            ← Todas las exposiciones
          </a>
        )}
        <Sala a={elegida} conPortada={!!foto} />
        <h2 className="expo-otras">Otras exposiciones</h2>
        <ul className="expo-grilla">
          {ABIERTOS.filter((a) => a !== elegida).map((a) => (
            <Tarjeta key={a.tema} a={a} />
          ))}
        </ul>
      </section>
      </>
    );
  }
  return (
    <section className="salas" aria-labelledby="salas-titulo">
      <div className="salas-cabeza">
        <p className="rotulo">UMBRAL ABIERTO</p>
        <h1 id="salas-titulo" className="titulo">Así se ve una exposición con UMBRAL</h1>
        <p className="sub">Entrar es gratis. Mirá las obras, llevate la moneda si vas y dejá tu huella en la que te mueva.</p>
        <p className="salas-ejemplo">
          Son ejemplos pensados para museos de Resistencia, todavía sin confirmar.{" "}
          <a href="/umbral-abierto">Ver las exposiciones de ejemplo →</a>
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

/** The UMBRAL ABIERTO a work is in, to show it on its page. */
export function abiertoDe(id: string): Abierto | undefined {
  return ABIERTOS.find((a) => a.obras.some((o) => o.id === id));
}

/** The place as a work's page and its label write it: a sample exhibition says it is an example. */
export const lugarEnFicha = (a: Abierto) => (a.fotos ? a.lugar : `Ejemplo · ${a.lugar}`);
