// El cierre de la portada: la pared de una sala, con las obras colgadas una al lado de la otra
// y su cartela abajo, como en un montaje de museo. Se toca una obra y se abre su ficha.
// El formato de cada cuadro sale de su id, así la pared no cambia entre visitas.
import { urlFoto, urlTarjeta, type Huella } from "./base";
import { ir } from "./comun";
import "./Pared.css";

type Obra = Pick<Huella, "id" | "titulo" | "nombre" | "respuestas_publicadas" | "foto_ruta">;

const FORMATOS = ["4 / 5", "1 / 1", "4 / 3", "3 / 4", "5 / 4"];

/** Un formato fijo para cada obra, que sale de su id. */
function formato(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return FORMATOS[h % FORMATOS.length];
}

const huellas = (n: number) => `${n} ${n === 1 ? "huella" : "huellas"}`;

export function Pared({ obras, nObras, nHuellas }: { obras: Obra[]; nObras: number; nHuellas: number }) {
  const colgadas = obras.filter((o) => o.foto_ruta).slice(0, 12);
  return (
    <section className="pared-sala" aria-labelledby="pared-titulo">
      <div className="pared-cabeza">
        <p className="rotulo">La muestra de hoy</p>
        <h2 id="pared-titulo">
          {nObras > 0 ? (
            <>
              {nObras} obras en la sala, <span className="gesto">{huellas(nHuellas)}</span>
            </>
          ) : (
            "Las obras de la sala"
          )}
        </h2>
        <p className="pared-bajada">Tocá una obra y entrá a verla.</p>
      </div>
      {colgadas.length > 0 && (
        <ul className="pared">
          {colgadas.map((o) => (
            <li key={o.id}>
              <a className="cuadro" href={`#/obra/${o.id}`}>
                <span className="cuadro-marco" style={{ aspectRatio: formato(o.id) }}>
                  <img
                    src={urlTarjeta(o.id, o.foto_ruta ?? "")}
                    alt=""
                    loading="lazy"
                    onError={(e) => {
                      const firmada = urlFoto(o.foto_ruta ?? "");
                      if (e.currentTarget.src !== firmada) e.currentTarget.src = firmada;
                    }}
                  />
                </span>
                <span className="cartela">
                  <b>{o.titulo}</b>
                  <span>
                    {o.nombre} · {huellas(o.respuestas_publicadas)}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="pared-pie">
        <button className="btn lleno" onClick={() => ir("/obras")}>
          Ver todas las obras <span aria-hidden="true">→</span>
        </button>
      </p>
    </section>
  );
}
