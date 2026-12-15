// Loading notice: the three outlines of the isotype turning slowly, and a word. It appears after a short delay
// so it does not flicker when the data arrives right away.
import { CONTORNOS } from "./Isotipo";

export function Cargando({ texto = "Cargando…", hoja = false }: { texto?: string; hoja?: boolean }) {
  const aviso = (
    <p className="cargando" role="status">
      <svg viewBox="-70 -70 140 140" width="28" height="28" aria-hidden="true">
        {CONTORNOS.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        ))}
      </svg>
      <span>{texto}</span>
    </p>
  );
  return hoja ? <section className="hoja">{aviso}</section> : aviso;
}
