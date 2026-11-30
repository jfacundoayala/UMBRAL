// #/exposiciones: todos los UMBRAL ABIERTO de 2026, con su fecha, sus obras y su moneda.
// Es la puerta de entrada de quien va a mirar. Con ?ver=<tema> baja hasta ese UMBRAL ABIERTO.
import { useEffect } from "react";
import { SalasAbiertas } from "./VitrinaAbierto";

export function Exposiciones({ ver }: { ver?: string }) {
  useEffect(() => {
    if (ver) document.getElementById(`abierto-${ver}`)?.scrollIntoView({ block: "start" });
  }, [ver]);
  return <SalasAbiertas />;
}
