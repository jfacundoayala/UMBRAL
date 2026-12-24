// /instituciones: what UMBRAL offers a museum, a gallery or an art event.
// What it earns, how it works in the room, the sample split, a panel with simulated data and the request.
// No technical words. The institution's share is agreed with each one: only an example goes here.
import { identidad } from "./anfitriones";
import { Contacto } from "./Contacto";
import { CORREO_UMBRAL } from "./contactos";
import { MonedaGiratoria as Moneda } from "./MonedaGiratoria";
import { PRECIO_HUELLA_USD, REPARTO_EJEMPLO as R } from "./reparto";
import { ModeloHuellas } from "./ModeloHuellas";
import { EjemploBienal, EjemploMuseo, HUELLAS_MUSEO, PERSONAS_MUSEO, POR_OBRA, parte, usd } from "./Ejemplos";
import { ABIERTOS } from "./VitrinaAbierto";
import "./Instituciones.css";
import { CartelaEnSala } from "./Cartela";
import { SITIO } from "./titulos";
import { codigoCorto } from "./placa-firma";

const GANA = [
  ["Cobra su parte de cada huella", "Cada vez que alguien deja su huella frente a una obra, una parte queda a nombre de la institución en el mismo pago. La retira cuando quiere."],
  ["Gente nueva que vuelve", "Quien va se lleva la moneda de tu museo o galería y quiere juntar la próxima. La comunidad crece con cada exposición."],
  ["Sabe quién fue y qué sintió", "La lista de quiénes fueron y lo que dijeron frente a cada obra. Para mostrarle a quien te apoya y para armar la próxima."],
] as const;

const CLIENTES = [
  { tema: "camara", titulo: "Museos", texto: "Un día o pocos días con sus colecciones y artistas invitados." },
  { tema: "pintura", titulo: "Galerías de arte", texto: "Cada exposición con su moneda y sus artistas cobrando desde el primer día." },
  { tema: "archivo", titulo: "Encuentros artísticos", texto: "Ferias, festivales y encuentros con muchas obras y mucho público." },
  { tema: "bienal", titulo: "La Bienal de las Esculturas", texto: "El sueño. Primero sumamos varios museos y después vamos por ella." },
] as const;

const PASOS = [
  ["La entrada es libre", "La gente entra gratis, como siempre. Nadie paga por mirar."],
  ["La moneda en la puerta", "Quien llega muestra su código en el celular, la sala lo escanea y se lleva la moneda Estuve ahí, única y numerada, con el diseño de tu institución."],
  ["Un QR en la etiqueta de cada obra", "Si una obra le mueve algo, deja su huella, unas palabras y 5 USDC o más. Puede dejar una en cada obra."],
  ["Cada uno tiene su parte al instante", "El pago se reparte solo entre el artista, la institución y UMBRAL. Cada uno retira lo suyo cuando quiere y queda un comprobante público."],
] as const;

const EQUIPO = [
  ["Facundo Ayala", "Arma UMBRAL y acompaña a cada institución a abrir su exposición."],
  ["Lucía Paz", "Diseña las monedas, la identidad y cómo se ve cada exposición."],
] as const;

/** The work on the sample label: Trama de algodón, from the Museo del Hombre Chaqueño. */
const CARTELA_EJEMPLO = { id: "ce2ccaf6659922e2629a53f3c490a92ba564fef4b699db1f0b9ce8677e81437e", titulo: "Trama de algodón", de: "Rosa Benítez" };

const bajarA = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

/** A sample UMBRAL ABIERTO with EjemploMuseo's simulated numbers. */
function PanelEjemplo() {
  const a = ABIERTOS.find((x) => x.tema === "camara");
  const obras = (a?.obras ?? []).slice(0, 4);
  const porObra = POR_OBRA;
  const huellas = HUELLAS_MUSEO;
  const dichos = [
    ["Lucía", "Me acordé de las fotos de mi abuelo. Gracias por guardarlas."],
    ["Ramiro", "No sabía que en Resistencia había un museo así."],
    ["Alguien que fue", "Volví con mis hijos el domingo."],
  ];
  return (
    <div className="inst-panel" aria-label="Panel de ejemplo de una institución">
      <p className="inst-panel-aviso">Datos de ejemplo. Así vería tu institución una exposición de UMBRAL ABIERTO.</p>
      <div className="inst-panel-cabeza">
        <Moneda tema="camara" {...identidad("camara")} chico />
        <div>
          <p className="rotulo">{a?.lugar}{a?.fecha ? ` · ${a.fecha}` : ""}</p>
          <h3>{a?.titulo}</h3>
        </div>
      </div>
      <ul className="inst-cifras">
        <li><b>{PERSONAS_MUSEO.toLocaleString("es-AR")}</b><span>personas fueron y se llevaron su moneda</span></li>
        <li><b>{huellas.toLocaleString("es-AR")}</b><span>huellas dejadas frente a las obras</span></li>
        <li><b>{usd(parte(huellas, R.artista))}</b><span>para los artistas</span></li>
        <li className="inst-cifra-fuerte"><b>{usd(parte(huellas, R.institucion))}</b><span>para tu institución</span></li>
      </ul>
      <div className="inst-panel-cols">
        <div>
          <p className="inst-panel-titulo">Las obras que más movieron</p>
          <ol className="inst-ranking">
            {obras.map((o, i) => (
              <li key={o.id}>
                <img src={`/muestra/${o.id}.webp`} alt="" width="56" height="56" loading="lazy" />
                <span><b>{o.titulo}</b> {o.de}</span>
                <span className="inst-ranking-n">{porObra[i]} huellas</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="inst-panel-titulo">Lo que dijo la gente</p>
          <ul className="inst-dichos">
            {dichos.map(([quien, texto]) => (
              <li key={texto}><q>{texto}</q><span>{quien}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function Instituciones() {
  return (
    <article className="inst">
      <EjemploMuseo principal>
        <p className="inst-botones">
          <button className="btn lleno" onClick={bajarA("contacto")}>Quiero abrir mi exposición</button>
          <button className="btn" onClick={bajarA("inst-panel")}>Ver el panel completo</button>
        </p>
      </EjemploMuseo>
      <EjemploBienal />

      <section className="inst-bloque" aria-labelledby="inst-gana">
        <p className="rotulo">Qué gana tu institución</p>
        <h2 id="inst-gana">Más público, más comunidad y una parte de cada huella.</h2>
        <ul className="inst-gana">
          {GANA.map(([t, x]) => (
            <li key={t}><b>{t}</b><span>{x}</span></li>
          ))}
        </ul>
      </section>

      <section className="inst-bloque" aria-labelledby="inst-para">
        <p className="rotulo">Para quién es</p>
        <h2 id="inst-para">Lugares con muchas obras, muchos artistas y mucha gente.</h2>
        <ul className="inst-clientes">
          {CLIENTES.map((c) => (
            <li key={c.titulo} className={c.tema === "bienal" ? "inst-suenio" : undefined}>
              <Moneda tema={c.tema} {...identidad(c.tema)} chico />
              <b>{c.titulo}</b>
              <span>{c.texto}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="inst-bloque" aria-labelledby="inst-como">
        <p className="rotulo">Cómo funciona</p>
        <h2 id="inst-como">En la sala, dos QR. Nada más.</h2>
        <ol className="inst-pasos">
          {PASOS.map(([t, x], i) => (
            <li key={t}>
              <span className="inst-num">0{i + 1}</span>
              <b>{t}</b>
              <span>{x}</span>
            </li>
          ))}
        </ol>
        <div className="inst-cartela">
          <CartelaEnSala
            foto={`/muestra/${CARTELA_EJEMPLO.id}.webp`}
            titulo={CARTELA_EJEMPLO.titulo}
            autor={CARTELA_EJEMPLO.de}
            detalle="Ejemplo · Museo del Hombre Chaqueño"
            enlace={`${SITIO}/obra/${CARTELA_EJEMPLO.id}?dejar`}
            codigo={codigoCorto(CARTELA_EJEMPLO.id)}
            pie={SITIO.replace(/^https?:[/][/]/, "")}
          />
        </div>
      </section>

      <section className="inst-bloque" aria-labelledby="inst-reparto">
        <p className="rotulo">El reparto de cada huella</p>
        <h2 id="inst-reparto">Un ejemplo con una huella de {PRECIO_HUELLA_USD} USDC.</h2>
        <div className="inst-barra" role="img" aria-label={`${R.institucion}% para la institución, ${R.artista}% para el artista y ${R.umbral}% para UMBRAL`}>
          <span style={{ flexGrow: R.institucion }}><b>{R.institucion}%</b> tu institución</span>
          <span style={{ flexGrow: R.artista }}><b>{R.artista}%</b> el artista</span>
          <span style={{ flexGrow: R.umbral }}><b>{R.umbral}%</b> UMBRAL</span>
        </div>
        <p className="inst-nota">Tu institución y el artista se llevan lo mismo, el {R.institucion}% cada uno. UMBRAL se queda con el {R.umbral}%.</p>
        <ModeloHuellas />
      </section>

      <section className="inst-bloque" aria-labelledby="inst-panel">
        <p className="rotulo">Tu panel</p>
        <h2 id="inst-panel">Cuánta gente fue, qué obras movieron y cuánto cobraste.</h2>
        <PanelEjemplo />
      </section>

      <section className="inst-bloque" aria-labelledby="inst-somos">
        <p className="rotulo">Quiénes somos</p>
        <h2 id="inst-somos">Somos de Resistencia y queremos empezar con los museos de acá.</h2>
        <ul className="inst-somos">
          {EQUIPO.map(([nombre, hace]) => (
            <li key={nombre}>
              <span className="inst-inicial" aria-hidden="true">{nombre[0]}</span>
              <b>{nombre}</b>
              <span>{hace}</span>
            </li>
          ))}
        </ul>
        <p className="inst-nota">
          Resistencia, Chaco, Argentina.
          {CORREO_UMBRAL && (
            <>
              {" "}Escribinos a <a href={`mailto:${CORREO_UMBRAL}`}>{CORREO_UMBRAL}</a>.
            </>
          )}
        </p>
      </section>

      <section className="inst-bloque inst-contacto" id="contacto" aria-labelledby="inst-contacto-t">
        <p className="rotulo">Abrí tu exposición</p>
        <h2 id="inst-contacto-t">Contanos de tu museo o galería y te escribimos.</h2>
        <Contacto />
        <p className="inst-nota">
          ¿Querés saber más? <a href="/que-es">Por qué UMBRAL, con datos</a>.
        </p>
      </section>
    </article>
  );
}
