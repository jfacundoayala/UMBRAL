// "Acompañaron esta obra": los nombres de quienes le dejaron huella, como los nombres grabados al pie de una escultura.
// Sale de las huellas publicadas, que ya están registradas en Stellar. Sin cuenta repetida y en el orden en que llegaron.
import type { Huella } from "./base";
import { corta } from "./comun";

export function quienesAcompanaron(huellas: Huella[], autor: string): string[] {
  const vistos = new Set<string>([autor]);
  const nombres: string[] = [];
  for (const h of [...huellas].sort((a, b) => a.creado.localeCompare(b.creado))) {
    if (h.estado !== "publicada" || vistos.has(h.autor)) continue;
    vistos.add(h.autor);
    nombres.push(h.nombre?.trim() || corta(h.autor));
  }
  return nombres;
}

export function listaCorta(nombres: string[], max: number): string {
  if (nombres.length <= max) return nombres.length > 1 ? `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}` : nombres.join("");
  const resto = nombres.length - max;
  return `${nombres.slice(0, max).join(", ")} y ${resto} ${resto === 1 ? "persona más" : "personas más"}`;
}

export function Acompanaron({ obra, huellas }: { obra: Huella; huellas: Huella[] }) {
  const nombres = quienesAcompanaron(huellas, obra.autor);
  if (nombres.length === 0) return null;
  return (
    <section className="acompanaron" aria-label="Quienes acompañaron esta obra">
      <p className="rotulo">Acompañaron esta obra</p>
      <p className="acompanaron-nombres">{listaCorta(nombres, 24)}</p>
      <p className="acompanaron-nota">Sus nombres quedan junto a la obra, como al pie de una escultura. Cada huella queda en un registro público.</p>
    </section>
  );
}
