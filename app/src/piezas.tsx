// The pieces the door and the gallery share. The door registers who arrived and hands over the seal, and the gallery is
// the work page where a stamp is left. Both ask the person to sign in the same way, and both run their actions with the
// same state: what is happening now, the error or the final receipt.
import { useState, type ReactNode } from "react";
import { mensajeError } from "./comun";
import type { Sesion } from "./Pantallas";

/** Asks the person to sign in before an action. `hoja` is the look on a page of its own, like the door. */
export function PedirCuenta({ sesion, texto, boton = "Entrar", hoja = false, children }: { sesion: Sesion; texto: string; boton?: string; hoja?: boolean; children?: ReactNode }) {
  return (
    <div className={hoja ? "entrar-para" : "pedir-cuenta"}>
      <p className={hoja ? "sub" : undefined}>{texto}</p>
      <button className="btn lleno" onClick={() => sesion.entrar()}>
        {boton}
      </button>
      {children}
    </div>
  );
}

/** State of an action that is signed: what is happening now, the error or the final receipt. */
export function useAccion() {
  const [paso, setPaso] = useState("");
  const [error, setError] = useState("");
  const [hecho, setHecho] = useState<{ enlace: string } | null>(null);
  const ocupado = paso !== "";
  async function correr(f: (avance: (t: string) => void) => Promise<{ enlace: string } | void>) {
    setError("");
    setHecho(null);
    setPaso("Preparando…");
    try {
      const r = await f(setPaso);
      if (r) setHecho(r);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setPaso("");
    }
  }
  return { paso, error, hecho, ocupado, correr, setError };
}

/** After leaving a stamp: a small invitation to say how it went. */
export const OPINAR = <a className="opinar" href="/opinion?desde=huella">Contanos qué te pareció</a>;

export function Estado({ a, listo, opinar }: { a: ReturnType<typeof useAccion>; listo: string; opinar?: boolean }) {
  return (
    <div className="estado" role="status" aria-live="polite">
      {a.paso && <p>{a.paso}</p>}
      {a.error && <p className="error">{a.error}</p>}
      {a.hecho && (
        <p>
          {listo}{" "}
          {a.hecho.enlace && (
            <a href={a.hecho.enlace} target="_blank" rel="noopener noreferrer">
              Ver el comprobante ↗
            </a>
          )}
          {opinar && <> · {OPINAR}</>}
        </p>
      )}
    </div>
  );
}
