// Account opened with the phone's fingerprint or face. The kit is real and the "phone" is made up here;
// the network and the server function are replaced, so nothing goes out.
import { createHash, generateKeyPairSync, randomBytes } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStorage } from "smart-account-kit";
import { Cancelada, CODIGO_CUENTA, crearCuenta, cuentaDePasskey, enPalabrasPasskey, entrarConPasskey, nuevoKit, salirDePasskey } from "../passkey";
import { anotarEnCamino, esperarCuenta } from "../cuenta-en-camino";
import { CLAVE_PASSKEY, estadoPasskey, puedeUsarPasskey } from "../passkey-disponible";

const guardado = new Map<string, string>();
beforeEach(() => {
  guardado.clear();
  vi.stubGlobal("localStorage", { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => guardado.set(k, v), removeItem: (k: string) => guardado.delete(k) });
});

const b64 = (b: Uint8Array | string) => Buffer.from(b as string).toString("base64url");
/** A phone that creates keys. It counts how many times it was asked for one. */
function celular() {
  let veces = 0;
  return {
    veces: () => veces,
    webAuthn: {
      startAuthentication: async () => {
        throw Object.assign(new Error("The operation was not allowed"), { name: "NotAllowedError" });
      },
      startRegistration: async ({ optionsJSON }: { optionsJSON: { challenge: string; authenticatorSelection?: { residentKey?: string; userVerification?: string } } }) => {
        veces++;
        expect(optionsJSON.authenticatorSelection).toMatchObject({ residentKey: "required", userVerification: "required" });
        const { publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
        const jwk = publicKey.export({ format: "jwk" });
        const id = randomBytes(32);
        const cose = Buffer.concat([Buffer.from("a5010203262001215820", "hex"), Buffer.from(jwk.x!, "base64url"), Buffer.from("225820", "hex"), Buffer.from(jwk.y!, "base64url")]);
        const datos = Buffer.concat([createHash("sha256").update("umbralmuseo.vercel.app").digest(), Buffer.from([0x45, 0, 0, 0, 0]), Buffer.alloc(16), Buffer.from([0, 32]), id, cose]);
        return {
          id: b64(id),
          rawId: b64(id),
          type: "public-key" as const,
          clientExtensionResults: {},
          response: {
            clientDataJSON: b64(JSON.stringify({ type: "webauthn.create", challenge: optionsJSON.challenge, origin: "https://umbralmuseo.vercel.app" })),
            attestationObject: b64(Buffer.concat([Buffer.from("a363666d74646e6f6e656761747453746d74a068617574684461746158", "hex"), Buffer.from([datos.length]), datos])),
            authenticatorData: b64(datos),
            publicKey: b64(publicKey.export({ type: "spki", format: "der" })),
            publicKeyAlgorithm: -7,
            transports: ["internal" as const],
          },
        };
      },
    },
  };
}

type Resultado = { success: true; hash: string } | { success: false; error: string };
/** The real kit with its two trips to the network replaced: preparing the creation and sending it. */
function kitDePrueba(resultados: Resultado[]) {
  const tel = celular();
  const storage = new MemoryStorage();
  const kit = nuevoKit({ storage, webAuthn: tel.webAuthn, rpId: "umbralmuseo.vercel.app", allowedOrigins: ["https://umbralmuseo.vercel.app"], indexerUrl: false });
  // Only what is needed to keep going: the payload itself is tested against the network by scripts/measure-passkey-account.mjs.
  const interno = kit as unknown as Record<string, unknown>;
  interno.buildDeployTransaction = async () => ({ kind: "auth-entry", func: { type: "hostFunctionTypeCreateContractV2", createContractV2: { executable: { type: "contractExecutableWasm", wasmHash: { toBytes: () => Buffer.from(CODIGO_CUENTA, "hex") } }, constructorArgs: [] }, toXdr: () => "F" }, auth: [] });
  // Letting go of a key first asks the network whether the account is there. Here it always is.
  kit.rpc.getContractData = async () => ({}) as never;
  const enviados: string[] = [];
  interno.submitDeploymentTx = async (_tx: unknown, id: string) => {
    enviados.push(id);
    const r = resultados.shift()!;
    await storage.update(id, r.success ? { deploymentStatus: "deployed" } : { deploymentStatus: "failed", deploymentError: r.error });
    return r.success ? { ...r, ledger: 1 } : { success: false, error: new Error(r.error) };
  };
  return { kit, tel, storage, enviados, interno };
}
const OK: Resultado = { success: true, hash: "ab".repeat(32) };

describe("creating the account with a fingerprint or face", () => {
  it("creates the account, leaves it open and notes that the phone was used to sign in", async () => {
    const { kit, tel } = kitDePrueba([OK]);
    const cuenta = await crearCuenta(kit);
    expect(cuenta).toMatch(/^C[A-Z2-7]{55}$/);
    expect(tel.veces()).toBe(1);
    expect(kit.contractId).toBe(cuenta);
    expect(guardado.get(CLAVE_PASSKEY)).toBe("si");
  });

  it("if it drops after the fingerprint, trying again finishes the same account and asks for no other key", async () => {
    const corte = { success: false, error: "Relayer request timed out" } as Resultado;
    const { kit, tel, enviados, interno } = kitDePrueba([corte, { ...corte }, OK]);
    interno.connectWallet = async () => Promise.reject(new Error("not found on-chain"));
    await expect(crearCuenta(kit)).rejects.toThrow(/Se cortó la conexión/);
    expect(guardado.has(CLAVE_PASSKEY)).toBe(false);
    interno.connectWallet = async () => ({}); // opening the session reads the network
    const cuenta = await crearCuenta(kit);
    expect(cuenta).toMatch(/^C/);
    expect(tel.veces()).toBe(1);
    expect(enviados[0]).toBe(enviados[1]);
  });

  it.each(["Relayer request timed out", "Load failed", "The Internet connection appears to be offline."])("if it drops once (%s), it finishes on its own and does not ask for the fingerprint again", async (error) => {
    const { kit, tel, enviados, interno } = kitDePrueba([{ success: false, error }, OK]);
    interno.connectWallet = async () => ({});
    expect(await crearCuenta(kit)).toMatch(/^C/);
    expect(tel.veces()).toBe(1);
    expect(enviados).toHaveLength(2);
  });

  it("if the network is full right after the fingerprint, it waits a moment and finishes", async () => {
    const { kit, tel, interno } = kitDePrueba([{ success: false, error: "preflight queue full; retry later" }, OK]);
    interno.connectWallet = async () => ({});
    expect(await crearCuenta(kit)).toMatch(/^C/);
    expect(tel.veces()).toBe(1);
  });

  it("if the account was already created and only the answer was lost, it opens it", async () => {
    const { kit, storage, interno } = kitDePrueba([{ success: false, error: "Relayer request timed out" }, { success: false, error: "contract already exists" }]);
    interno.connectWallet = async ({ credentialId }: { credentialId: string }) => ({ contractId: (await storage.get(credentialId))!.contractId });
    let vista = "";
    expect(await crearCuenta(kit, (c) => (vista = c))).toBe(vista);
    expect(guardado.get(CLAVE_PASSKEY)).toBe("si");
  });

  describe("the account is on the network but nobody wrote down which transaction created it", () => {
    const yaEsta = (): Resultado => ({ success: false, error: "HostError: Error(Storage, ExistingValue)" });
    const sinNota = async () => Promise.reject(new Error("No immutable birth claim matches this address"));
    afterEach(() => vi.useRealTimers());

    it("two minutes later it lets go of that key, and the next tap opens a new account", async () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      const { kit, tel, storage, interno } = kitDePrueba([{ success: false, error: "No pudimos confirmar si la acción salió." }, yaEsta(), OK]);
      interno.connectWallet = sinNota;
      await expect(crearCuenta(kit)).rejects.toThrow();
      vi.setSystemTime(Date.now() + 121_000);
      await expect(crearCuenta(kit)).rejects.toThrow();
      expect(await storage.getAll()).toHaveLength(0);
      expect(await crearCuenta(kit)).toMatch(/^C/);
      expect(tel.veces()).toBe(2);
    });

    it("before that it keeps the key, because the server may still be writing it down", async () => {
      const { kit, tel, storage, interno } = kitDePrueba([{ success: false, error: "No pudimos confirmar si la acción salió." }, yaEsta()]);
      interno.connectWallet = sinNota;
      await expect(crearCuenta(kit)).rejects.toThrow();
      await expect(crearCuenta(kit)).rejects.toThrow();
      expect(await storage.getAll()).toHaveLength(1);
      expect(tel.veces()).toBe(1);
    });

    it("it keeps the key if it was sent again just now, even when the key is older than that", async () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      const { kit, storage, interno } = kitDePrueba([{ success: false, error: "La red está ocupada. Probá de nuevo." }, { success: false, error: "Load failed" }, yaEsta()]);
      interno.connectWallet = sinNota;
      await expect(crearCuenta(kit)).rejects.toThrow();
      vi.setSystemTime(Date.now() + 121_000);
      await expect(crearCuenta(kit)).rejects.toThrow();
      await expect(crearCuenta(kit)).rejects.toThrow();
      expect(await storage.getAll()).toHaveLength(1);
    });

    it("a bad answer when looking it up never lets go of the key", async () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      const { kit, storage, interno } = kitDePrueba([{ success: false, error: "No pudimos confirmar si la acción salió." }, yaEsta()]);
      interno.connectWallet = async () => Promise.reject(new Error("The indexer did not return one complete schema-2 birth claim"));
      await expect(crearCuenta(kit)).rejects.toThrow();
      vi.setSystemTime(Date.now() + 600_000);
      await expect(crearCuenta(kit)).rejects.toThrow();
      expect(await storage.getAll()).toHaveLength(1);
    });
  });

  it("gives the address right after the fingerprint, also if the creation fails and is resumed", async () => {
    const { kit, interno } = kitDePrueba([{ success: false, error: "La red está ocupada. Probá de nuevo." }, OK]);
    const vistas: string[] = [];
    await expect(crearCuenta(kit, (c) => vistas.push(c))).rejects.toThrow();
    interno.connectWallet = async () => ({});
    expect(await crearCuenta(kit, (c) => vistas.push(c))).toBe(vistas[0]);
    expect(vistas).toHaveLength(2);
    expect(vistas[1]).toBe(vistas[0]);
  });

  it("what needs the created account waits, and goes on even if the creation fails", async () => {
    let fallar!: (e: Error) => void;
    anotarEnCamino(new Promise((_, no) => (fallar = no)));
    let siguio = false;
    const espera = esperarCuenta().then(() => (siguio = true));
    await new Promise((r) => setTimeout(r, 10));
    expect(siguio).toBe(false);
    fallar(new Error("x"));
    await espera;
    await esperarCuenta();
  });

  it("the server's notices arrive in its own words", async () => {
    const { kit } = kitDePrueba([{ success: false, error: "Por hoy se terminó lo que UMBRAL paga en comisiones." }]);
    await expect(crearCuenta(kit)).rejects.toThrow("Por hoy se terminó lo que UMBRAL paga en comisiones.");
  });
});

describe("signing in, coming back and signing out", () => {
  it("closing the phone's window is not an error", async () => {
    await expect(entrarConPasskey(kitDePrueba([]).kit)).rejects.toBeInstanceOf(Cancelada);
  });

  it("with no saved session there is no account, and the mark is deleted", async () => {
    guardado.set(CLAVE_PASSKEY, "si");
    expect(await cuentaDePasskey(kitDePrueba([]).kit)).toBeNull();
    expect(guardado.has(CLAVE_PASSKEY)).toBe(false);
  });

  it("signing out closes the session but does not delete the phone's account", async () => {
    const { kit, storage } = kitDePrueba([OK]);
    await crearCuenta(kit);
    await salirDePasskey(kit);
    expect(kit.contractId).toBeUndefined();
    expect(guardado.has(CLAVE_PASSKEY)).toBe(false);
    expect(await storage.getAll()).toHaveLength(1);
  });
});

describe("errors, in plain words", () => {
  it("with no jargon", () => {
    expect(enPalabrasPasskey(new Error("Smart account contract not found on-chain for credential x")).message).toMatch(/Crear mi cuenta/);
    expect(enPalabrasPasskey(new Error("envuelto", { cause: Object.assign(new Error("x"), { name: "NotAllowedError" }) }))).toBeInstanceOf(Cancelada);
    for (const corte of ["Indexer request failed: Load failed", "Indexer request timed out", "Indexer request failed: 503 Service Unavailable"]) expect(enPalabrasPasskey(new Error(corte)).message).toMatch(/No pudimos buscar tu cuenta/);
    for (const raro of [undefined, null, 3, new Error("HostError: Error(Auth, InvalidAction)")]) expect(enPalabrasPasskey(raro).message).toMatch(/No se pudo entrar ahora/);
  });

  it("it is not offered where the browser cannot do it", async () => {
    expect(await puedeUsarPasskey()).toBe(false);
    expect(await estadoPasskey()).toBe("navegador");
    vi.stubGlobal("PublicKeyCredential", { isUserVerifyingPlatformAuthenticatorAvailable: async () => false });
    expect(await estadoPasskey()).toBe("bloqueo");
    vi.stubGlobal("PublicKeyCredential", { isUserVerifyingPlatformAuthenticatorAvailable: async () => true });
    expect(await puedeUsarPasskey()).toBe(true);
    expect(await estadoPasskey()).toBe("lista");
  });
});
