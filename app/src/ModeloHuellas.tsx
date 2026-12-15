// What a UMBRAL ABIERTO leaves depending on how many marks are left: the same model on the home page and on the
// institutions page, so the numbers can be read at a glance.
import { MODELO_HUELLAS, PRECIO_HUELLA_USD, REPARTO_EJEMPLO as R } from "./reparto";
import "./ModeloHuellas.css";

const usd = (x: number) => `${x.toLocaleString("es-AR", { maximumFractionDigits: 2 })} dólares`;

/** `corto`: only the institution's share, for the home page, which has to be read quickly. */
export function ModeloHuellas({ corto = false }: { corto?: boolean }) {
  return (
    <div className="modelo-huellas">
      <table>
        <caption>{corto ? `Lo que gana tu institución` : `Lo que deja un UMBRAL ABIERTO, con huellas de ${PRECIO_HUELLA_USD} dólares`}</caption>
        <thead>
          <tr>
            <th scope="col">Huellas</th>
            <th scope="col" className="mh-fuerte">{corto ? "Tu parte" : `Tu institución (${R.institucion}%)`}</th>
            {!corto && (
              <>
                <th scope="col">Los artistas ({R.artista}%)</th>
                <th scope="col">UMBRAL ({R.umbral}%)</th>
                <th scope="col">Total</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {MODELO_HUELLAS.map((n) => {
            const total = n * PRECIO_HUELLA_USD;
            return (
              <tr key={n}>
                <th scope="row">{n}</th>
                <td className="mh-fuerte">{usd((total * R.institucion) / 100)}</td>
                {!corto && (
                  <>
                    <td>{usd((total * R.artista) / 100)}</td>
                    <td>{usd((total * R.umbral) / 100)}</td>
                    <td>{usd(total)}</td>
                  </>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      {!corto && <p className="mh-nota">Una persona puede dejar varias huellas, una por cada obra que le mueve algo.</p>}
    </div>
  );
}
