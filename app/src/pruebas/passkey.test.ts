// Account opened with the phone's fingerprint or face. The kit is real and the "phone" is made up here;
// the network and the server function are replaced, so nothing goes out.
import { createHash, generateKeyPairSync, randomBytes } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

describe("crear la cuenta con huella o cara", () => {
  it("crea la cuenta, la deja abierta y anota que se entró con el celular", async () => {
    const { kit, tel } = kitDePrueba([OK]);
    const cuenta = await crearCuenta(kit);
    expect(cuenta).toMatch(/^C[A-Z2-7]{55}$/);
    expect(tel.veces()).toBe(1);
    expect(kit.contractId).toBe(cuenta);
    expect(guardado.get(CLAVE_PASSKEY)).toBe("si");
  });

  it("si se corta después del dedo, al reintentar termina la misma cuenta y no pide otra llave", async () => {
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

  it("si se corta una vez, la termina sola y no vuelve a pedir el dedo", async () => {
    const { kit, tel, enviados, interno } = kitDePrueba([{ success: false, error: "Relayer request timed out" }, OK]);
    interno.connectWallet = async () => ({});
    expect(await crearCuenta(kit)).toMatch(/^C/);
    expect(tel.veces()).toBe(1);
    expect(enviados).toHaveLength(2);
  });

  it("si la red está llena justo después del dedo, espera un momento y la termina", async () => {
    const { kit, tel, interno } = kitDePrueba([{ success: false, error: "preflight queue full; retry later" }, OK]);
    interno.connectWallet = async () => ({});
    expect(await crearCuenta(kit)).toMatch(/^C/);
    expect(tel.veces()).toBe(1);
  });

  it("si la cuenta ya estaba creada y solo se perdió la respuesta, la abre", async () => {
    const { kit, storage, interno } = kitDePrueba([{ success: false, error: "Relayer request timed out" }, { success: false, error: "contract already exists" }]);
    interno.connectWallet = async ({ credentialId }: { credentialId: string }) => ({ contractId: (await storage.get(credentialId))!.contractId });
    let vista = "";
    expect(await crearCuenta(kit, (c) => (vista = c))).toBe(vista);
    expect(guardado.get(CLAVE_PASSKEY)).toBe("si");
  });

  it("da la dirección apenas se pone el dedo, también si la creación falla y se retoma", async () => {
    const { kit, interno } = kitDePrueba([{ success: false, error: "La red está ocupada. Probá de nuevo." }, OK]);
    const vistas: string[] = [];
    await expect(crearCuenta(kit, (c) => vistas.push(c))).rejects.toThrow();
    interno.connectWallet = async () => ({});
    expect(await crearCuenta(kit, (c) => vistas.push(c))).toBe(vistas[0]);
    expect(vistas).toHaveLength(2);
    expect(vistas[1]).toBe(vistas[0]);
  });

  it("lo que necesita la cuenta creada espera, y sigue aunque la creación falle", async () => {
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

  it("los avisos del servidor llegan con sus palabras", async () => {
    const { kit } = kitDePrueba([{ success: false, error: "Por hoy se terminó lo que UMBRAL paga en comisiones." }]);
    await expect(crearCuenta(kit)).rejects.toThrow("Por hoy se terminó lo que UMBRAL paga en comisiones.");
  });
});

describe("entrar, volver y salir", () => {
  it("cerrar la ventana del celular no es un error", async () => {
    await expect(entrarConPasskey(kitDePrueba([]).kit)).rejects.toBeInstanceOf(Cancelada);
  });

  it("sin sesión guardada no hay cuenta, y se borra la marca", async () => {
    guardado.set(CLAVE_PASSKEY, "si");
    expect(await cuentaDePasskey(kitDePrueba([]).kit)).toBeNull();
    expect(guardado.has(CLAVE_PASSKEY)).toBe(false);
  });

  it("salir cierra la sesión pero no borra la cuenta del celular", async () => {
    const { kit, storage } = kitDePrueba([OK]);
    await crearCuenta(kit);
    await salirDePasskey(kit);
    expect(kit.contractId).toBeUndefined();
    expect(guardado.has(CLAVE_PASSKEY)).toBe(false);
    expect(await storage.getAll()).toHaveLength(1);
  });
});

describe("los errores, en palabras", () => {
  it("sin jerga", () => {
    expect(enPalabrasPasskey(new Error("Smart account contract not found on-chain for credential x")).message).toMatch(/Crear mi cuenta/);
    expect(enPalabrasPasskey(new Error("envuelto", { cause: Object.assign(new Error("x"), { name: "NotAllowedError" }) }))).toBeInstanceOf(Cancelada);
    for (const raro of [undefined, null, 3, new Error("HostError: Error(Auth, InvalidAction)")]) expect(enPalabrasPasskey(raro).message).toMatch(/No se pudo entrar ahora/);
  });

  it("no se ofrece donde el navegador no puede", async () => {
    expect(await puedeUsarPasskey()).toBe(false);
    expect(await estadoPasskey()).toBe("navegador");
    vi.stubGlobal("PublicKeyCredential", { isUserVerifyingPlatformAuthenticatorAvailable: async () => false });
    expect(await estadoPasskey()).toBe("bloqueo");
    vi.stubGlobal("PublicKeyCredential", { isUserVerifyingPlatformAuthenticatorAvailable: async () => true });
    expect(await puedeUsarPasskey()).toBe(true);
    expect(await estadoPasskey()).toBe("lista");
  });
});
