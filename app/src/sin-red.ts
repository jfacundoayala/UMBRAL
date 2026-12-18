// Pieces the screens use that do not need stellar-sdk: so the first load does not download it.
import { RED } from "./config";

export const nuevaSal = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

/** The action was sent, but the network has not yet said whether it succeeded. It may have been charged:
 *  it must not be paid again. It carries the receipt so publishing can keep being tried;
 *  the receipt is empty if the connection dropped before knowing it. */
export class PagoSinConfirmar extends Error {
  hash: string;
  constructor(hash: string) {
    super(
      hash
        ? `La acción se mandó, pero no pudimos confirmar si salió. No la repitas todavía: revisá en un minuto en ${RED.explorador}/tx/${hash}. Si era una huella y salió, se publica sola.`
        : "Se cortó la conexión y no pudimos confirmar si salió. Esperá un minuto antes de repetirla. Si era una huella y salió, se publica sola cuando vuelvas a abrir UMBRAL.",
    );
    this.hash = hash;
  }
}

/** The action reached the network and the network rejected it: it was certainly not charged. */
export class RechazadaPorLaRed extends Error {}

/** The wallet is on another network (for example, mainnet instead of the test network). */
export const otraRed = () =>
  new Error(`Tu billetera está en otra red. Cambiala a la ${RED.frase.startsWith("Test") ? "red de pruebas (Testnet)" : "red principal de Stellar"} y volvé a intentar.`);

/** The wallet signed with an account that is not the one that signed in to UMBRAL. */
export const otraCuenta = (cuenta: string) =>
  new Error(`Tu billetera está en otra cuenta. Cambiá a la cuenta ${cuenta.slice(0, 4)}…${cuenta.slice(-4)} y probá de nuevo.`);
