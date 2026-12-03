// /exposiciones: todos los UMBRAL ABIERTO de 2026 en una grilla, cada uno con su foto, su fecha y su moneda.
// Es la puerta de entrada de quien va a mirar. Con ?ver=<tema> muestra esa exposición completa.
import { SalasAbiertas } from "./VitrinaAbierto";

export function Exposiciones({ ver }: { ver?: string }) {
  return <SalasAbiertas ver={ver} />;
}
