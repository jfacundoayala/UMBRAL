// The room's fund, on the museum's door screen: how much it pays per stamp and the museum's signature to
// accept today's price or pause it.
import { useCallback, useEffect, useState } from "react";
import { mensajeError, MONEDAS, plata, type Moneda } from "./comun";
import { estadoDelFondo, type FondoSala } from "./fondo-sala";
import type { Firmar } from "./umbral";

const red = () => import("./umbral");
const firmar: Firmar = async (xdr, cuenta) => (await import("./billetera")).firmar(xdr, cuenta);

type Fila = { moneda: Moneda } & FondoSala;

async function leer(sala: string): Promise<Fila[]> {
  const { topesDeSalas, preciosVigentes } = await red();
  const filas = await Promise.all(
    MONEDAS.map(async (moneda) => {
      const [[t], p] = await Promise.all([topesDeSalas([sala], moneda.id), preciosVigentes(moneda.id)]);
      return { moneda, tope: t.tope, fondo: t.fondo, precio: p.continuar };
    }),
  );
  // Digital dollars are always shown; the test balance, only if the room used it.
  return filas.filter((f, i) => i === 0 || f.fondo > 0n || f.tope > 0n);
}

export function FondoDeSala({ sala, museo }: { sala: string; museo: string }) {
  const [filas, setFilas] = useState<Fila[] | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [hecho, setHecho] = useState("");
  const [error, setError] = useState("");

  // If the read fails the section is not shown: registering people does not depend on it.
  const actualizar = useCallback(() => leer(sala).catch(() => null), [sala]);
  useEffect(() => {
    let vivo = true;
    actualizar().then((f) => vivo && setFilas(f));
    return () => {
      vivo = false;
    };
  }, [actualizar]);

  async function fijar(moneda: string, tope: bigint) {
    setOcupado(true);
    setHecho("");
    setError("");
    try {
      const { enlace } = await (await red()).fijarTopeFondo(museo, firmar, sala, tope, moneda);
      setHecho(enlace);
      const nuevas = await actualizar();
      if (nuevas) setFilas(nuevas);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setOcupado(false);
    }
  }

  if (!filas) return null;
  return (
    <section className="encuentro-fondo">
      <h2 className="h3">El fondo de tu sala</h2>
      <p className="sub">Con este fondo invitás una huella a quienes registrás. Vos decidís cuánto paga por cada una, y solo se cambia con tu firma.</p>
      {filas.map((f) => {
        const { texto, acciones } = estadoDelFondo(f, (m) => plata(m, f.moneda.codigo));
        return (
          <div key={f.moneda.id}>
            <p>{texto}</p>
            <p className="encuentro-fondo-acciones">
              {acciones.map((a) => (
                <button key={a.texto} className={a.tope > 0n ? "btn lleno" : "btn"} disabled={ocupado} onClick={() => fijar(f.moneda.id, a.tope)}>
                  {ocupado ? "Confirmá en tu cuenta…" : a.texto}
                </button>
              ))}
            </p>
          </div>
        );
      })}
      <div role="status" aria-live="polite">
        {hecho && <p className="estado publicada">Listo, quedó guardado. <a href={hecho} target="_blank" rel="noopener noreferrer">Ver el comprobante ↗</a></p>}
        {error && <p className="error">{error}</p>}
      </div>
    </section>
  );
}
