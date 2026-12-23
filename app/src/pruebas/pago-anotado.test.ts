// The payment is recorded as soon as it goes out to the network, and the wallet has to sign with the account that signed in.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Account, Keypair, Networks, Operation, TransactionBuilder } from "@stellar/stellar-sdk";

vi.mock("../base", () => ({ publicar: vi.fn(), guardarBorrador: vi.fn(), subirArchivo: vi.fn() }));
vi.mock("../billetera", () => ({ firmar: vi.fn(), firmarMensaje: vi.fn() }));
vi.mock("../achicar", () => ({ achicarFoto: vi.fn() }));

import { publicar } from "../base";
import { pagarYPublicar } from "../acciones";
import { FIRMADA } from "../config";
import { anotar } from "../pendientes";
import { enPalabras, firmadaPor, firmarComo, mandarConEspera, PagoSinConfirmar, RechazadaPorLaRed } from "../umbral";

const CLAVE = "umbral-pendientes";
const ID = "a".repeat(64);
const H1 = "1".repeat(64);
const H2 = "2".repeat(64);
const recibo = (hash: string) => ({ hash, enlace: `https://ejemplo/tx/${hash}` });

let almacen: Map<string, string>;
const guardado = () => JSON.parse(almacen.get(CLAVE) ?? "[]") as { id: string; hash: string }[];
const publicarMock = vi.mocked(publicar);

beforeEach(() => {
  almacen = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => almacen.get(k) ?? null,
    setItem: (k: string, v: string) => void almacen.set(k, v),
    removeItem: (k: string) => void almacen.delete(k),
  });
  publicarMock.mockReset();
});
afterEach(() => vi.unstubAllGlobals());

describe("the payment is noted as soon as it goes out", () => {
  it("it is saved before the network answers (tab closed while waiting)", async () => {
    let alSalir = () => {};
    const salio = new Promise<void>((r) => (alSalir = r));
    // The payment goes out and the network's answer never arrives: as if the tab were closed.
    void pagarYPublicar(
      ID,
      (alEnviar) => {
        alEnviar(H1);
        alSalir();
        return new Promise<never>(() => {});
      },
      () => {},
    );
    await salio;
    expect(guardado()).toMatchObject([{ id: ID, hash: H1 }]);
  });

  it("if all goes well, it publishes with that receipt and deletes the note", async () => {
    publicarMock.mockResolvedValue(H1 as never);
    await pagarYPublicar(ID, async (alEnviar) => (alEnviar(H1), recibo(H1)), () => {});
    expect(publicarMock).toHaveBeenCalledWith(ID, H1);
    expect(guardado()).toEqual([]);
  });

  it("if the network rejects it, the note of this attempt is not kept", async () => {
    const pago = pagarYPublicar(
      ID,
      async (alEnviar) => {
        alEnviar(H1);
        throw new RechazadaPorLaRed("La red rechazó la acción.");
      },
      () => {},
    );
    await expect(pago).rejects.toThrow(/rechazó/);
    expect(guardado()).toEqual([]);
  });

  it("a rejection does not delete the note of an earlier attempt that may have been paid", async () => {
    anotar(ID, H1);
    const pago = pagarYPublicar(
      ID,
      async (alEnviar) => {
        alEnviar(H2);
        throw new RechazadaPorLaRed("La red rechazó la acción.");
      },
      () => {},
    );
    await expect(pago).rejects.toThrow();
    expect(guardado().map((p) => p.id)).toEqual([ID]);
  });

  it("if the signature is cancelled (nothing went out), nothing is noted", async () => {
    const pago = pagarYPublicar(ID, async () => Promise.reject(new Error("Cancelaste la firma en tu billetera. No se cobró nada.")), () => {});
    await expect(pago).rejects.toThrow(/Cancelaste/);
    expect(guardado()).toEqual([]);
  });

  it("with no confirmation from the network, the note stays for another try", async () => {
    const pago = pagarYPublicar(
      ID,
      async (alEnviar) => {
        alEnviar(H1);
        throw new PagoSinConfirmar(H1);
      },
      () => {},
    );
    await expect(pago).rejects.toBeInstanceOf(PagoSinConfirmar);
    expect(guardado()).toMatchObject([{ id: ID, hash: H1 }]);
  });
});

describe("with a phone account, the note is made when the phone signs", () => {
  beforeEach(() => vi.stubGlobal("window", new EventTarget()));
  const firmo = () => window.dispatchEvent(new Event(FIRMADA));

  it("it is saved before the server answers, and the screen says to wait", async () => {
    const textos: string[] = [];
    void pagarYPublicar(ID, () => (firmo(), new Promise<never>(() => {})), (t) => textos.push(t));
    expect(guardado()).toMatchObject([{ id: ID, hash: "" }]);
    expect(textos).toEqual(["Dejando tu huella… No cierres esta pantalla."]);
  });

  it("if the server says it did not go out, the note is removed", async () => {
    await expect(pagarYPublicar(ID, async () => (firmo(), Promise.reject(new Error("La red está ocupada."))), () => {})).rejects.toThrow(/ocupada/);
    expect(guardado()).toEqual([]);
  });

  it("if it is not known, the note stays", async () => {
    await expect(pagarYPublicar(ID, async () => (firmo(), Promise.reject(new PagoSinConfirmar(""))), () => {})).rejects.toBeInstanceOf(PagoSinConfirmar);
    expect(guardado()).toMatchObject([{ id: ID, hash: "" }]);
  });

  it("an unexpected error after it went out keeps the note", async () => {
    await expect(pagarYPublicar(ID, async (alEnviar) => (firmo(), alEnviar(H1), Promise.reject(new Error("x"))), () => {})).rejects.toThrow("x");
    expect(guardado()).toMatchObject([{ id: ID, hash: H1 }]);
  });

  it("once it ends, another signature on the page notes nothing", async () => {
    publicarMock.mockResolvedValue(H1 as never);
    await pagarYPublicar(ID, async () => (firmo(), recibo(H1)), () => {});
    firmo();
    expect(guardado()).toEqual([]);
  });
});

describe("the wallet signs with the account that signed in", () => {
  const mia = Keypair.random();
  const otra = Keypair.random();
  const pedido = () =>
    new TransactionBuilder(new Account(mia.publicKey(), "1"), { fee: "100", networkPassphrase: Networks.TESTNET })
      .addOperation(Operation.bumpSequence({ bumpTo: "5" }))
      .setTimeout(30)
      .build();
  const firmadoPor = (clave: Keypair) => {
    const tx = pedido();
    tx.sign(clave);
    return tx.toXDR();
  };

  it("recognizes the account's signature and someone else's", () => {
    expect(firmadaPor(firmadoPor(mia), mia.publicKey())).toBe(true);
    expect(firmadaPor(firmadoPor(otra), mia.publicKey())).toBe(false);
  });

  it("with no signatures or an unreadable one it has no say, the network decides", () => {
    expect(firmadaPor(pedido().toXDR(), mia.publicKey())).toBe(true);
    expect(firmadaPor("no es un pedido", mia.publicKey())).toBe(true);
  });

  it("passes the account to the wallet and stops if another one signed", async () => {
    const billetera = vi.fn(async () => ({ signedTxXdr: firmadoPor(otra) }));
    const c = mia.publicKey();
    await expect(firmarComo(c, billetera)(pedido().toXDR())).rejects.toThrow(
      `Tu billetera está en otra cuenta. Cambiá a la cuenta ${c.slice(0, 4)}…${c.slice(-4)} y probá de nuevo.`,
    );
    expect(billetera).toHaveBeenCalledWith(expect.any(String), c);
  });

  it("if the account signed for another network, it says so (and does not blame the account)", async () => {
    const tx = pedido();
    const enPrincipal = TransactionBuilder.fromXDR(tx.toXDR(), Networks.PUBLIC);
    enPrincipal.sign(mia);
    const billetera = vi.fn(async () => ({ signedTxXdr: enPrincipal.toXDR() }));
    await expect(firmarComo(mia.publicKey(), billetera)(tx.toXDR())).rejects.toThrow(/otra red.*red de pruebas/);
    expect(enPalabras(new Error("Tu billetera está en otra red. Cámbiala.")).message).toBe("Tu billetera está en otra red. Cámbiala.");
  });

  it("lets the right signature through", async () => {
    const xdr = firmadoPor(mia);
    await expect(firmarComo(mia.publicKey(), async () => ({ signedTxXdr: xdr }))(pedido().toXDR())).resolves.toEqual({ signedTxXdr: xdr });
  });

  it("the notice reaches the screen in full", () => {
    const aviso = "Tu billetera está en otra cuenta. Cambiá a la cuenta GABC…WXYZ y probá de nuevo.";
    expect(enPalabras(new Error(aviso)).message).toBe(aviso);
    expect(enPalabras(new Error('{"errorResult":"tx_bad_auth"}')).message).toMatch(/firmó con otra cuenta/);
    expect(enPalabras(new Error("txBadAuth")).message).toMatch(/firmó con otra cuenta/);
  });
});

describe("if the network is busy the same action is sent again", () => {
  const ocupada = new Error(`Sending the transaction to the network failed!
{
  "status": "TRY_AGAIN_LATER"
}`);
  const sinPausa = async () => {};

  it("tries again until the network takes it", async () => {
    const mandar = vi.fn().mockRejectedValueOnce(ocupada).mockRejectedValueOnce(ocupada).mockResolvedValue("listo");
    await expect(mandarConEspera(mandar, () => false, sinPausa)).resolves.toBe("listo");
    expect(mandar).toHaveBeenCalledTimes(3);
  });

  it("waits longer each time and gives up after three retries", async () => {
    const pausas: number[] = [];
    const mandar = vi.fn().mockRejectedValue(ocupada);
    await expect(mandarConEspera(mandar, () => false, async (ms) => void pausas.push(ms))).rejects.toBe(ocupada);
    expect(pausas).toEqual([2000, 4000, 8000]);
    expect(mandar).toHaveBeenCalledTimes(4);
  });

  it("does not resend other errors or what already went out", async () => {
    const otro = vi.fn().mockRejectedValue(new Error("Error(Contract, #14)"));
    await expect(mandarConEspera(otro, () => false, sinPausa)).rejects.toThrow("#14");
    expect(otro).toHaveBeenCalledTimes(1);
    const salio = vi.fn().mockRejectedValue(ocupada);
    await expect(mandarConEspera(salio, () => true, sinPausa)).rejects.toBe(ocupada);
    expect(salio).toHaveBeenCalledTimes(1);
  });
});
