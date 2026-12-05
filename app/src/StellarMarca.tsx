import { STELLAR_LOGO } from "./stellar-logo";

/** "Funciona sobre Stellar": la marca de Stellar con su nombre, enlazada a stellar.org. */
export function StellarMarca({ className }: { className?: string }) {
  return (
    <a className={`stellar-marca ${className ?? ""}`} href="https://stellar.org" target="_blank" rel="noopener noreferrer">
      <span className="stellar-marca-sobre">Funciona sobre</span>
      <svg viewBox="0 0 1024 1024" aria-hidden="true">
        {STELLAR_LOGO.map((d) => (
          <path key={d.slice(0, 12)} d={d} fill="currentColor" />
        ))}
      </svg>
      <span className="stellar-marca-nombre">Stellar</span>
    </a>
  );
}
