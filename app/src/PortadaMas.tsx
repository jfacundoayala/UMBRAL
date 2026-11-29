// Lo que sigue a la portada: cómo funciona, la franja de la Bienal y la regla.
// La portada quedó en 5 bloques (28/11, noche). "Lo último que llegó", "Para quién es" y la pared salieron:
// las obras están en Obras y lo que le ofrecemos al museo, en Qué es.
// Solo lee la base con fetch: no baja billetera ni stellar-sdk.
import { ir } from "./comun";
import { type EnVivo } from "./portadaObras";
import { ABIERTOS } from "./VitrinaAbierto";
import { FranjaBienal } from "./FranjaBienal";
import type { PreciosVivos } from "./preciosVivos";

const pasos = (p: PreciosVivos) =>
  [
    ["El museo", "El museo arma su UMBRAL ABIERTO", "Un museo, una galería o una exposición elige obras de uno o de varios artistas y abre la sala al público al menos 5 o 6 horas. UMBRAL le da la puerta con QR, la moneda del lugar y la página de su UMBRAL ABIERTO."],
    ["La gente", "La gente va gratis y se lleva la moneda", "En la puerta muestra su código y recibe la moneda Estuve ahí, numerada. Frente a la obra deja su huella, unas palabras sobre lo que sintió, y la paga ella."],
    ["El artista", "El artista cobra", `El ${p.parte.toLocaleString("es-AR")}% de cada huella va a quien hizo la obra, en el momento. Quien no puede ir apoya desde el celular.`],
    ["La institución", "El museo gana público", "Gente nueva en la sala, la lista de quiénes fueron y qué dijeron frente a cada obra, y un motivo para volver. Sin pagar la huella de nadie."],
  ] as const;

/** Varias obras y el UMBRAL ABIERTO en el que estuvieron, con su fecha. */
function ObrasEnEncuentros() {
  const obras = ABIERTOS.filter((a) => a.fecha).flatMap((a) => a.obras.filter((o) => !o.sinFoto).slice(0, 1).map((o) => ({ o, a })));
  return (
    <ul className="como-obras" aria-label="Obras y el UMBRAL ABIERTO en el que estuvieron">
      {obras.map(({ o, a }) => (
        <li key={o.id}>
          <a href={`#/obra/${o.id}`}>
            <img src={`/muestra/${o.id}.webp`} alt="" width="240" height="240" loading="lazy" />
            <b>{o.titulo}</b>
            <span>{o.de}</span>
            <small>{a.lugar} · {a.fecha}</small>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** La Noche de los Museos del 28/11/2026 en Resistencia: la gente ya va. Fotos de ese día. */
const NOCHE = [
  ["/noche/noche-1.webp", "Familias y chicos frente a una impresora 3D"],
  ["/noche/noche-2.webp", "Una sala de ciencias naturales, llena"],
  ["/noche/noche-3.webp", "Un taller abierto, con las mesas completas"],
] as const;

function NocheDeLosMuseos() {
  return (
    <section className="noche" aria-labelledby="pmas-noche">
      <p className="rotulo">Resistencia, 28 de noviembre de 2026 · La Noche de los Museos</p>
      <h2 id="pmas-noche">La gente ya va a los museos. <span className="gesto">Con UMBRAL, cada visita sostiene a un artista.</span></h2>
      <p className="noche-texto">
        Estas fotos son de esta noche, en distintos museos de la ciudad. Salas llenas, familias y talleres. Si cada persona se llevara su moneda y
        dejara su huella, el museo sabría quién vino y qué sintió, el artista cobraría por cada una y la gente tendría un motivo para volver.
      </p>
      <ul className="noche-fotos">
        {NOCHE.map(([src, pie]) => (
          <li key={src}>
            <img src={src} alt={pie} width="1200" height="900" loading="lazy" />
            <span>{pie}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "La regla": una frase y tres compromisos que el contrato cumple. */
function Regla({ precios }: { precios: PreciosVivos }) {
  const parte = precios.parte;
  const compromisos = [
    ["Mirar, gratis y sin cuenta", "Recorrés todo el museo sin registrarte."],
    [`El ${parte.toLocaleString("es-AR")}% para quien hizo la obra`, "Cada huella que le dejan le paga al artista, en el momento."],
    ["Tu nombre queda junto a la obra", "Como al pie de una escultura, a la vista de todos y con su comprobante público."],
  ];
  return (
    <section className="regla" aria-labelledby="pmas-regla">
      <p className="rotulo">La regla</p>
      <h2 id="pmas-regla">Mirar es gratis. Lo que se paga es para quien lo hizo.</h2>
      <p className="regla-frase">
        Dejar una huella cuesta {precios.huella}, y el {parte.toLocaleString("es-AR")}% va a quien hizo la obra.
      </p>
      <ul className="regla-lista">
        {compromisos.map(([titulo, texto]) => (
          <li key={texto}>
            <span className="regla-tilde" aria-hidden="true">✓</span>
            <b>{titulo}</b>
            <span>{texto}</span>
          </li>
        ))}
      </ul>
      {/* El cierre de la portada: después de la regla, a mirar las obras. */}
      <p className="regla-pie">
        <button className="btn lleno" onClick={() => ir("/obras")}>
          Ver todas las obras <span aria-hidden="true">→</span>
        </button>
      </p>
    </section>
  );
}

export function PortadaMas({ precios }: { vivas: Map<string, EnVivo> | null; precios: PreciosVivos }) {
  return (
    <div className="pmas">
      <section className="como" aria-labelledby="pmas-como">
        <div>
          <p className="rotulo">Cómo funciona</p>
          <h2 id="pmas-como">El museo la arma. <span className="gesto">La gente la vive.</span></h2>
          <p className="como-que-es">Un UMBRAL ABIERTO es una exposición presencial y corta que arma un museo, una galería o la Bienal con UMBRAL. Tiene fecha, horario, sus obras y su moneda. Gana el artista, que cobra, y gana la institución, que suma público.</p>
          <ol className="como-pasos">
            {pasos(precios).map(([etiqueta, titulo, texto], i) => (
              <li key={titulo}>
                <span className="como-etiqueta" aria-hidden="true">
                  0{i + 1} / {etiqueta}
                </span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </div>
        <ObrasEnEncuentros />
      </section>

      <NocheDeLosMuseos />

      <FranjaBienal />

      <Regla precios={precios} />
    </div>
  );
}
