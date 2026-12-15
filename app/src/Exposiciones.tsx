// /exposiciones: every 2026 UMBRAL ABIERTO in a grid, each with its photo, its date and its coin.
// It is the front door for someone who comes to look. With ?ver=<theme> it shows that exhibition in full.
import { SalasAbiertas } from "./VitrinaAbierto";

export function Exposiciones({ ver }: { ver?: string }) {
  return <SalasAbiertas ver={ver} />;
}
