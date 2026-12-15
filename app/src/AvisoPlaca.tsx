// Notice on the work page when someone arrives by scanning the plaque: it says whether the account that exhibited the work signed it.
import { corta } from "./comun";
import { codigoCorto } from "./placa-firma";

/** `firmada` is null while it is being checked: nothing is shown. */
export default function AvisoPlaca({ firmada, obra }: { firmada: boolean | null; obra: { id: string; autor: string } }) {
  if (firmada === null) return null;
  if (!firmada) {
    return (
      <p className="aviso-placa falsa" role="alert">
        Esta placa no está firmada por la cuenta que expuso la obra. Puede ser falsa o de otra obra: no pagues si no confiás en ella.
      </p>
    );
  }
  return (
    <p className="aviso-placa" role="status">
      ✓ Placa auténtica, creada por la cuenta que expuso esta obra ({corta(obra.autor)}). Comprobá que el código <b>{codigoCorto(obra.id)}</b> y el título sean los de la placa y la obra que tenés enfrente. Contá qué te hace sentir.
    </p>
  );
}
