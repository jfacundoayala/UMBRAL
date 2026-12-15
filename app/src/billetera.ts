// Sign-in with Stellar Wallets Kit: the person chooses their wallet in a window.
// We do not depend on a single one. Any other way of signing in (for example, with email)
// only has to provide an account and a function to sign: the screens do not change.
//
// There is a single kit for the whole app: it is prepared once and then its functions are used.
// The six wallets are from the list that Stellar's official documentation gives as
// compatible and that need no extra configuration. Varial is Freighter's new name.
import { Networks, StellarWalletsKit } from "@creit.tech/stellar-wallets-kit";
import { ALBEDO_ID, AlbedoModule } from "@creit.tech/stellar-wallets-kit/modules/albedo";
import { HanaModule } from "@creit.tech/stellar-wallets-kit/modules/hana";
import { LobstrModule } from "@creit.tech/stellar-wallets-kit/modules/lobstr";
import { RabetModule } from "@creit.tech/stellar-wallets-kit/modules/rabet";
import { VarialModule } from "@creit.tech/stellar-wallets-kit/modules/varial";
import { xBullModule } from "@creit.tech/stellar-wallets-kit/modules/xbull";
import { installText, modalTitle } from "@creit.tech/stellar-wallets-kit/state";
import { RED } from "./config";
import type { Firmar } from "./umbral";
import { otraCuenta, otraRed } from "./sin-red";
import { cuentaDePrueba, firmarDePrueba, firmarMensajeDePrueba, modoPrueba } from "./prueba";

StellarWalletsKit.init({
  modules: [
    new VarialModule(),
    new xBullModule(),
    new AlbedoModule(),
    new LobstrModule(),
    new HanaModule(),
    new RabetModule(),
  ],
  network: Networks.TESTNET,
});

// The kit's window comes in English: we translate its title and the install label.
const TITULOS: Record<string, string> = {
  "Connect Wallet": "Elegí tu billetera",
  "Connect a Wallet": "Elegí tu billetera",
  "Wallet Accounts": "Tus cuentas",
};
installText.value = "Instalar";
modalTitle.subscribe((t) => {
  const traducido = TITULOS[t];
  if (traducido) queueMicrotask(() => { modalTitle.value = traducido; });
});

/** Returns the person's account. With "albedo" it goes straight to that wallet (it is used from the browser,
 *  with nothing to install); with nothing, it opens the window to choose among all of them. */
export async function entrar(cual?: "albedo"): Promise<string> {
  if (modoPrueba) return cuentaDePrueba();
  if (cual === "albedo") {
    StellarWalletsKit.setWallet(ALBEDO_ID);
    return (await StellarWalletsKit.fetchAddress()).address;
  }
  const pedido = StellarWalletsKit.authModal();
// The kit draws its window at the end of the page: we mark it so we can give it our style
// (and remove the English footer, see App.css).
  document.body.lastElementChild?.classList.add("ventana-billeteras");
  const { address } = await pedido;
  return address;
}

/** If the person had already signed in, it returns their account without asking. */
export async function cuentaGuardada(): Promise<string | null> {
  if (modoPrueba) return null;
  try {
    const { address } = await StellarWalletsKit.getAddress();
    return address || null;
  } catch {
    return null;
  }
}

export async function salir(): Promise<void> {
  if (modoPrueba) return;
  await StellarWalletsKit.disconnect();
}

/**
 * `true` or `false` if the wallet says which network it is on; `null` if it does not report it
 * (not all of them do). Used to warn before signing on the wrong network.
 */
export async function enLaRedDePruebas(): Promise<boolean | null> {
  try {
    const { networkPassphrase } = await StellarWalletsKit.getNetwork();
    return networkPassphrase === RED.frase;
  } catch {
    return null;
  }
}

/** Signs with the chosen wallet. If the wallet is on another network, it stops before signing.
 *  With `cuenta`, it asks the wallet to sign that account and not whichever one it has active. */
export const firmar: Firmar = async (xdr, cuenta) => {
  if (modoPrueba) return firmarDePrueba(xdr);
  if ((await enLaRedDePruebas()) === false) {
    throw otraRed();
  }
  const { signedTxXdr, signerAddress } = await StellarWalletsKit.signTransaction(xdr, { networkPassphrase: RED.frase, ...(cuenta ? { address: cuenta } : {}) });
  if (cuenta && signerAddress && signerAddress !== cuenta) throw otraCuenta(cuenta);
  return { signedTxXdr };
};

/** Signs a message (not a transaction: it costs nothing). Used to prove the account is yours. */
export async function firmarMensaje(mensaje: string, cuenta: string): Promise<string> {
  if (modoPrueba) return firmarMensajeDePrueba(mensaje);
  const { signedMessage } = await StellarWalletsKit.signMessage(mensaje, { networkPassphrase: RED.frase, address: cuenta });
  return signedMessage;
}
