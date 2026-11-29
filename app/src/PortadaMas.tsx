// Lo que sigue a la portada: cómo funciona, la franja de la Bienal y la regla.
// La portada quedó en 5 bloques (28/11, noche). "Lo último que llegó", "Para quién es" y la pared salieron:
// las obras están en Obras y lo que le ofrecemos al museo, en Qué es.
// Solo lee la base con fetch: no baja billetera ni stellar-sdk.
import { urlTarjeta } from "./base";
import { ir } from "./comun";
import { citables, OBRA_DE_EJEMPLO, OBRAS_DE_PORTADA, type EnVivo } from "./portadaObras";
import { FranjaBienal } from "./FranjaBienal";
import type { PreciosVivos } from "./preciosVivos";

const pasos = (p: PreciosVivos) =>
  [
    ["El museo", "El museo arma su UMBRAL ABIERTO", "Una exposición presencial y abierta con las obras de sus artistas, en la sala y en el celular."],
    ["La gente", "La gente va y deja su huella", "Unas palabras sobre la obra. El museo paga su participación, y quien fue se lleva la moneda del UMBRAL ABIERTO y su nombre junto a la obra."],
    ["El artista", "El artista cobra", `El ${p.parte.toLocaleString("es-AR")}% de cada huella va a quien hizo la obra, en el momento. Quien no puede ir apoya desde el celular. Exponer una obra suelta cuesta ${p.exponer}.`],
  ] as const;

/** El ejemplo de "Cómo funciona": una obra real con las primeras huellas que le dejaron. */
function Ejemplo({ vivo }: { vivo: EnVivo | undefined }) {
  if (!vivo) return <div className="hilo hilo-vacio" aria-hidden="true" />;
  const { obra } = vivo;
  const local = OBRAS_DE_PORTADA.find((o) => o.titulo === OBRA_DE_EJEMPLO)?.imagen;
  const foto = local ?? (obra.foto_ruta ? urlTarjeta(obra.id, obra.foto_ruta) : undefined);
  return (
    <div className="hilo">
      <div className="hilo-cab">
        {foto && <img src={foto} alt="" width="232" height="232" loading="lazy" />}
        <div>
          <h3>{obra.titulo}</h3>
          <p>Subida por {obra.nombre}</p>
        </div>
      </div>
      {citables(vivo).slice(0, 3).map((h) => (
        <p className="rec-resp" key={h.id}>
          “{h.texto}”<small>{h.nombre}</small>
        </p>
      ))}
      <div className="hilo-pie">
        <span>
          {obra.respuestas_publicadas} {obra.respuestas_publicadas === 1 ? "huella" : "huellas"} · el 80% para quien la hizo
        </span>
        <a className="hilo-boton" href={`#/obra/${obra.id}?dejar`}>Dejar mi huella</a>
      </div>
    </div>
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

export function PortadaMas({ vivas, precios }: { vivas: Map<string, EnVivo> | null; precios: PreciosVivos }) {
  return (
    <div className="pmas">
      <section className="como" aria-labelledby="pmas-como">
        <div>
          <p className="rotulo">Cómo funciona</p>
          <h2 id="pmas-como">El museo la arma. <span className="gesto">La gente la vive.</span></h2>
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
        <Ejemplo vivo={vivas?.get(OBRA_DE_EJEMPLO)} />
      </section>

      <FranjaBienal />

      <Regla precios={precios} />
    </div>
  );
}
