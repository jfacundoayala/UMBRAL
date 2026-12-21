// #/entrar: "Mi UMBRAL". One page for whoever signs in with their account, without asking what they are.
// At the top, their seals and the stamps they left. If they also exhibited works, those appear below with what they collected.
// Artists come in only through an institution: there is no loose "exponé tu obra" here.
import { lazy, useEffect, useState } from "react";
import { obrasDe, urlTarjeta, type Huella } from "./base";
import type { Sesion } from "./Pantallas";
import "./Instituciones.css";

const Coleccion = lazy(() => import("./Coleccion").then((m) => ({ default: m.Coleccion })));
const Cobrar = lazy(() => import("./Pantallas").then((m) => ({ default: m.Cobrar })));

export function Entrar({ sesion }: { sesion: Sesion }) {
  const cuenta = sesion.cuenta;
  const [obras, setObras] = useState<Huella[] | null>(null);

  useEffect(() => {
    if (!cuenta) return;
    let vivo = true;
    obrasDe(cuenta)
      .then((l) => vivo && setObras(l))
      .catch(() => vivo && setObras([]));
    return () => {
      vivo = false;
    };
  }, [cuenta]);

  if (!cuenta) {
    return (
      <section className="entrar-pag">
        <p className="rotulo">Mi UMBRAL</p>
        <h1 className="titulo">Tus monedas, tus huellas y lo que cobraron tus obras.</h1>
        <p className="entrar-nota">Entrá con tu cuenta para verlo. Es gratis y toma un minuto.</p>
        <p className="entrar-botones">
          <button className="btn lleno" onClick={() => void sesion.entrar()}>Entrar con mi cuenta</button>
          <a className="btn" href="/exposiciones">Ver exposiciones</a>
        </p>
      </section>
    );
  }

  return (
    <>
      <Coleccion sesion={sesion} />
      {obras && obras.length > 0 && (
        <>
          <section className="hoja mis-obras" aria-labelledby="mis-obras-t">
            <p className="rotulo">Soy artista</p>
            <h2 id="mis-obras-t" className="titulo">Tus obras</h2>
            <ul className="mis-obras-lista">
              {obras.map((o) => (
                <li key={o.id}>
                  <a href={`/obra/${o.id}`}>
                    {o.foto_ruta ? <img src={urlTarjeta(o.id, o.foto_ruta)} alt="" loading="lazy" /> : <span className="mis-obras-sinfoto" aria-hidden="true" />}
                    <b>{o.titulo ?? "Sin título"}</b>
                    <span>
                      {o.respuestas_publicadas ?? 0} {(o.respuestas_publicadas ?? 0) === 1 ? "huella" : "huellas"}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <Cobrar sesion={sesion} parte />
        </>
      )}
    </>
  );
}
