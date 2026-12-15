// The photo of the work (or of the exhibition) full width, with the title on top: the first thing
// someone arriving from the label's QR sees is the work in front of them.
import type { ReactNode } from "react";
import "./PortadaFoto.css";

type Props = {
  foto: string;
  /** Another version of the photo in case the first one does not load (the thumbnail, for example). */
  alterna?: string;
  rotulo?: ReactNode;
  titulo: ReactNode;
  /** Italic line under the title: the authorship or the place. */
  bajada?: ReactNode;
  volver?: { texto: string; href?: string; alTocar?: () => void };
  children?: ReactNode;
  /** Id for the h1, if another part of the page names it. */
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
