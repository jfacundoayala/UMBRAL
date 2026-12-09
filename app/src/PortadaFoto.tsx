// La foto de la obra (o de la exposición) a todo el ancho, con el título encima: lo primero que ve
// quien llega desde el QR de la cartela es la obra que tiene enfrente.
import type { ReactNode } from "react";
import "./PortadaFoto.css";

type Props = {
  foto: string;
  /** Otra versión de la foto por si la primera no carga (la miniatura, por ejemplo). */
  alterna?: string;
  rotulo?: ReactNode;
  titulo: ReactNode;
  /** Línea en cursiva bajo el título: la autoría o el lugar. */
  bajada?: ReactNode;
  volver?: { texto: string; href?: string; alTocar?: () => void };
  children?: ReactNode;
  /** Id para el h1, si otra parte de la página lo nombra. */
  idTitulo?: string;
};

export function PortadaFoto({ foto, alterna, rotulo, titulo, bajada, volver, children, idTitulo }: Props) {
  return (
    <header className="pf">
      <img
        className="pf-foto"
        src={foto}
        alt=""
        decoding="async"
        fetchPriority="high"
        onError={(e) => {
          const img = e.currentTarget;
          if (alterna && img.src !== alterna) img.src = alterna;
        }}
      />
      <div className="pf-texto">
        {volver &&
          (volver.href ? (
            <a className="pf-volver" href={volver.href}>{volver.texto}</a>
          ) : (
            <button type="button" className="pf-volver" onClick={volver.alTocar}>{volver.texto}</button>
          ))}
        {rotulo && <p className="pf-rotulo">{rotulo}</p>}
        <h1 className="pf-titulo" id={idTitulo}>{titulo}</h1>
        {bajada && <p className="pf-bajada">{bajada}</p>}
        {children && <div className="pf-acciones">{children}</div>}
      </div>
    </header>
  );
}
