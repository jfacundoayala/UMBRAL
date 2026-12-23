// Everything the visit would send or write, answered here. What is only read (the work, the prices, the split) comes
// from the real test network, and the relayer's rules are the real ones (supabase/functions/relayer-passkeys).
import { createHash, createPublicKey, randomBytes, verify } from "node:crypto";
import type { Page, Route } from "@playwright/test";
import { Account, Address, Keypair, nativeToScVal, Operation, scValToNative, SorobanDataBuilder, TransactionBuilder, xdr } from "@stellar/stellar-sdk";
import { atender, type Red } from "../../supabase/functions/relayer-passkeys/atender.ts";
import { leerPedido, type Sdk } from "../../supabase/functions/relayer-passkeys/leer.ts";
import { LIMITES_POR_DEFECTO } from "../../supabase/functions/relayer-passkeys/reglas.ts";

export const FRASE = "Test SDF Network ; September 2015";
export const RPC = "https://soroban-testnet.stellar.org";
export const UMBRAL = "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";
export const SELLOS = "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB";
export const USDC = "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA";
const CODIGO = "c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1";
const CANAL = Keypair.random().publicKey();

/** Reads with up to four tries: the test network is shared and at times it is slow or says no. */
export async function leerDeLaRed(url: string, o: RequestInit): Promise<Response> {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { ...o, signal: AbortSignal.timeout(6_000) });
      // When it is full it answers 200 with the reason inside.
      const llena = r.ok && url.startsWith(RPC) && /queue full/.test(await r.clone().text());
      if ((r.ok && !llena) || i === 3) return r;
      console.log(`read again: ${llena ? "full" : r.status} from ${new URL(url).host}`);
    } catch (e) {
      if (i === 3) throw e;
      console.log(`read again: no answer from ${new URL(url).host}`);
    }
    await new Promise((s) => setTimeout(s, 500 * (i + 1)));
  }
}

type Enviada = { contrato: string; funcion: string; args: unknown[] };
const b64 = (x: { toXDR: (f: "base64") => string }) => x.toXDR("base64");
export const DATOS = b64(new SorobanDataBuilder().build());

export class RedFalsa {
  /** The visitor's account, from the moment it is created. */
  cuenta = "";
  registrada = false;
  moneda: number | null = null;
  saldo = 0n;
  enviadas: Enviada[] = [];
  borradores: Record<string, unknown>[] = [];
  publicadas: { id: string; tx_hash: string }[] = [];
  /** How long the relayer takes to answer, in milliseconds. */
  demora = 0;
  /** Makes the relayer's next answer get lost after the action went out. */
  perderRespuesta = false;
  private firmantes: xdr.ScVal | null = null;
  private clave: Buffer | null = null;
  private tx = new Map<string, { sobre: string; ledger: number }>();
  private ledger = 0;
  private huellas = new Set<string>();
  /** Stamps withdrawn on the contract, and stamps whose content was deleted afterwards. */
  retiradas = new Set<string>();
  borradas = new Set<string>();

  async instalar(page: Page) {
    await page.route(`${RPC}/**`, (r) => this.rpc(r).catch((e) => (/has been closed|already handled/.test(String(e)) ? undefined : Promise.reject(e))));
    await page.route("**/functions/v1/relayer-passkeys", (r) => this.relayer(r));
    await page.route("**/functions/v1/dolares-prueba", (r) => {
      this.saldo = 100_000_000n;
      return r.fulfill({ json: { hash: "ab".repeat(32) } });
    });
    await page.route("**/functions/v1/puerta-demo", (r) => {
      this.registrada = r.request().postDataJSON().cuenta === this.cuenta;
      return r.fulfill({ json: { registrada: true, hash: "cd".repeat(32) } });
    });
    await page.route("**/functions/v1/publicar", (r) => {
      // The web wakes it up while the person signs.
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 200, body: "ok" });
      const c = r.request().postDataJSON() as { id: string; tx_hash: string };
      this.publicadas.push(c);
      return r.fulfill({ json: { ok: true, tx_hash: c.tx_hash } });
    });
    // What the gallery reads: the real stamps of the work, plus the ones published in this test.
    await page.route(/rest\/v1\/huellas_publicas\?.*raiz\.eq/, async (r) => {
      const real = (await (await leerDeLaRed(r.request().url(), { headers: await r.request().allHeaders() })).json()) as object[];
      return r.fulfill({ json: [...real, ...this.filas()] });
    });
    await page.route("**/functions/v1/retirar", (r) => {
      const { id } = r.request().postDataJSON() as { id: string };
      // Like the real one: it only deletes what the contract already shows as withdrawn.
      if (!this.retiradas.has(id)) return r.fulfill({ status: 409, json: { error: "En la red la huella sigue activa." } });
      this.borradas.add(id);
      return r.fulfill({ json: { ok: true } });
    });
    await page.route("**/rest/v1/huellas", (r) => {
      if (r.request().method() !== "POST") return r.continue();
      this.borradores.push(r.request().postDataJSON());
      return r.fulfill({ status: 201, body: "" });
    });
    // Any other function is not expected here: it would leave the test.
    await page.route(/functions\/v1\/(patrocinar|favoritos|limpiar)/, (r) => r.abort());
  }

  /** The published stamps, as the database's public view returns them. */
  private filas() {
    return this.borradores
      .filter((b) => this.publicadas.some((p) => p.id === b.id))
      .map((b) => {
        const fuera = this.borradas.has(String(b.id));
        return {
          ...b,
          raiz: b.raiz ?? b.padre,
          tx_hash: this.publicadas.find((p) => p.id === b.id)!.tx_hash,
          recibido: b.creado,
          respuestas_publicadas: 0,
          estado: fuera ? "retirada" : "publicada",
          ...(fuera ? { nombre: "—", texto: null } : {}),
        };
      });
  }

  private async rpc(route: Route) {
    const pedido = route.request().postDataJSON() as { id: number; method: string; params: Record<string, unknown> };
    const dar = (result: unknown) => route.fulfill({ json: { jsonrpc: "2.0", id: pedido.id, result } });
    // What is only read comes from the real network, which sometimes answers late or says it is busy: it is asked again
    // here, so that a slow minute over there does not look like a fault of the visit.
    const deVerdad = async () => {
      const r = await leerDeLaRed(RPC, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(pedido) });
      return route.fulfill({ status: r.status, contentType: "application/json", body: await r.text() });
    };
    if (pedido.method === "sendTransaction") return route.abort();
    if (pedido.method === "getTransaction") {
      const t = this.tx.get(String(pedido.params.hash));
      if (!t) return deVerdad();
      return dar({ status: "SUCCESS", latestLedger: this.ledger + 5, latestLedgerCloseTime: "0", oldestLedger: 1, oldestLedgerCloseTime: "0", ledger: t.ledger, createdAt: "0", applicationOrder: 1, feeBump: false, envelopeXdr: t.sobre, resultXdr: RESULTADO, resultMetaXdr: META, events: { contractEventsXdr: [], transactionEventsXdr: [] }, txHash: pedido.params.hash });
    }
    if (pedido.method === "getLedgerEntries" && this.cuenta) {
      const claves = pedido.params.keys as string[];
      const k = xdr.LedgerKey.fromXDR(claves[0], "base64") as unknown as { contractData?: { contract: xdr.ScAddress } };
      if (claves.length === 1 && k.contractData && Address.fromScAddress(k.contractData.contract).toString() === this.cuenta) {
        return dar({ latestLedger: this.ledger, entries: [{ key: claves[0], xdr: this.instancia(), lastModifiedLedgerSeq: this.ledger, liveUntilLedgerSeq: this.ledger + 100_000 }] });
      }
    }
    if (pedido.method === "simulateTransaction") {
      const r = this.simular(String(pedido.params.transaction));
      if (r) return dar(r);
    }
    return deVerdad();
  }

  private instancia() {
    return b64(
      xdr.LedgerEntryData.contractData(
        new xdr.ContractDataEntry({
          ext: xdr.ExtensionPoint.fromXDR("AAAAAA==", "base64"),
          contract: new Address(this.cuenta).toScAddress(),
          key: xdr.ScVal.scvLedgerKeyContractInstance(),
          durability: xdr.ContractDataDurability.fromXDR("AAAAAQ==", "base64"),
          val: xdr.ScVal.scvContractInstance(new xdr.ScContractInstance({ executable: xdr.ContractExecutable.contractExecutableWasm(Buffer.from(CODIGO, "hex") as never), storage: null })),
        }),
      ),
    );
  }

  /** `null`: it is not about this account, so the real network answers. */
  private simular(sobre: string): unknown {
    const op = TransactionBuilder.fromXDR(sobre, FRASE).operations[0] as unknown as { type: string; func: { type: string; invokeContract?: { contractAddress: xdr.ScAddress; functionName: { toString(): string }; args: xdr.ScVal[] } }; auth?: xdr.SorobanAuthorizationEntry[] };
    if (!this.cuenta || op.type !== "invokeHostFunction" || !op.func.invokeContract) return null;
    const { contractAddress, args } = op.func.invokeContract;
    const contrato = Address.fromScAddress(contractAddress).toString();
    const funcion = String(op.func.invokeContract.functionName);
    const mia = args.some((a) => a.type === "scvAddress" && Address.fromScVal(a).toString() === this.cuenta);
    const bien = (valor: xdr.ScVal, adentro?: xdr.SorobanAuthorizedInvocation[]) => ({
      transactionData: DATOS,
      minResourceFee: "100000",
      events: [],
      latestLedger: this.ledger,
      results: [{ xdr: b64(valor), auth: adentro ? [b64(this.autorizacion(contractAddress, funcion, args, adentro))] : [] }],
    });
    const mal = (n: number) => ({ error: `HostError: Error(Contract, #${n})`, events: [], latestLedger: this.ledger });
    if (contrato === this.cuenta) {
      if (funcion === "get_context_rules_count") return bien(xdr.ScVal.scvU32(1));
      if (funcion === "get_context_rule") return scValToNative(args[0]) === 0 ? bien(this.regla()) : mal(3000);
      throw new Error(`unexpected read of the account: ${funcion}`);
    }
    if (!mia) return null;
    if (contrato === USDC && funcion === "balance") return bien(nativeToScVal(this.saldo, { type: "i128" }));
    if (contrato === SELLOS && funcion === "sello_en") return bien(this.moneda === null ? xdr.ScVal.scvVoid() : xdr.ScVal.scvU32(this.moneda));
    if (contrato === SELLOS && funcion === "recibir") return this.registrada && this.moneda === null ? bien(xdr.ScVal.scvU32(7), []) : mal(this.moneda === null ? 6 : 1);
    if (contrato === UMBRAL && (funcion === "comentar" || funcion === "comentar_con_monto")) {
      if (this.huellas.has(this.codigo(args))) return mal(1);
      const monto = BigInt(scValToNative(args[5]));
      if (this.saldo < monto) return mal(10);
      const pago = new xdr.InvokeContractArgs({ contractAddress: new Address(USDC).toScAddress(), functionName: "transfer", args: [new Address(this.cuenta).toScVal(), new Address(UMBRAL).toScVal(), args[5]] });
      return bien(xdr.ScVal.scvBytes(Buffer.alloc(32, 1)), [new xdr.SorobanAuthorizedInvocation({ function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(pago), subInvocations: [] })]);
    }
    if (contrato === UMBRAL && funcion === "retirar") {
      const id = this.codigo(args);
      const suya = this.borradores.find((b) => b.id === id);
      if (!suya) return mal(2);
      return this.retiradas.has(id) ? mal(3) : bien(xdr.ScVal.scvVoid(), []);
    }
    return null;
  }

  private codigo = (args: xdr.ScVal[]) => Buffer.from(scValToNative(args[1])).toString("hex");

  private autorizacion(contractAddress: xdr.ScAddress, functionName: string, args: xdr.ScVal[], subInvocations: xdr.SorobanAuthorizedInvocation[]) {
    return new xdr.SorobanAuthorizationEntry({
      credentials: xdr.SorobanCredentials.sorobanCredentialsAddress(new xdr.SorobanAddressCredentials({ address: new Address(this.cuenta).toScAddress(), nonce: BigInt(randomBytes(6).readUIntBE(0, 6)), signatureExpirationLedger: 0, signature: xdr.ScVal.scvVoid() })),
      rootInvocation: new xdr.SorobanAuthorizedInvocation({ function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(new xdr.InvokeContractArgs({ contractAddress, functionName, args })), subInvocations }),
    });
  }

  /** The account's only rule: whoever signs is the key it was created with. */
  private regla() {
    const campo = (k: string, val: xdr.ScVal) => new xdr.ScMapEntry({ key: xdr.ScVal.scvSymbol(k), val });
    return xdr.ScVal.scvMap([
      campo("context_type", xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("Default")])),
      campo("id", xdr.ScVal.scvU32(0)),
      campo("name", xdr.ScVal.scvString("default")),
      campo("policies", xdr.ScVal.scvVec([])),
      campo("policy_ids", xdr.ScVal.scvVec([])),
      campo("signer_ids", xdr.ScVal.scvVec([xdr.ScVal.scvU32(0)])),
      campo("signers", this.firmantes!),
      campo("valid_until", xdr.ScVal.scvVoid()),
    ]);
  }

  private async relayer(route: Route) {
    // The web wakes the server up while the person chooses how to sign in.
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 200, body: "ok" });
    if (this.demora) await new Promise((r) => setTimeout(r, this.demora));
    const red: Red = {
      leer: (f, a) => leerPedido({ xdr, Address, scValToNative } as unknown as Sdk, f, a),
      simular: async () => ({ ok: true, comision: 4_000_000, datos: null }),
      permitir: async () => true,
      reservar: async () => true,
      anotar: async () => undefined,
      enviar: async (f, a) => ({ ok: true, hash: await this.aplicar(f, a) }),
    };
    const reglas = { acciones: { [UMBRAL]: ["comentar", "comentar_con_monto", "retirar"], [SELLOS]: ["recibir"] }, monedas: [USDC], codigosDeCuenta: [CODIGO] };
    const r = await atender(route.request().postDataJSON(), "1.1.1.1", red, reglas, LIMITES_POR_DEFECTO);
    if (this.perderRespuesta) {
      this.perderRespuesta = false;
      return route.abort("connectionreset");
    }
    return route.fulfill({ status: r.estado, json: r.cuerpo });
  }

  /** What the network would do with an action that went out. */
  private async aplicar(func: string, auth: string[]): Promise<string> {
    const f = xdr.HostFunction.fromXDR(func, "base64");
    const firmadas = auth.map((a) => xdr.SorobanAuthorizationEntry.fromXDR(a, "base64"));
    const tx = new TransactionBuilder(new Account(CANAL, String(this.tx.size + 1)), { fee: "100", networkPassphrase: FRASE }).addOperation(Operation.invokeHostFunction({ func: f, auth: firmadas })).setTimeout(60).build();
    const hash = Buffer.from(tx.hash()).toString("hex");
    this.ledger ||= ((await (await fetch(RPC, { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"jsonrpc":"2.0","id":1,"method":"getLatestLedger"}' })).json()) as { result: { sequence: number } }).result.sequence;
    this.tx.set(hash, { sobre: tx.toXDR(), ledger: this.ledger });
    const c = f as unknown as { createContractV2?: { contractIdPreimage: xdr.ContractIdPreimage; constructorArgs: xdr.ScVal[] }; invokeContract?: { contractAddress: xdr.ScAddress; functionName: { toString(): string }; args: xdr.ScVal[] } };
    if (c.createContractV2) {
      const pre = xdr.HashIdPreimage.envelopeTypeContractId(new xdr.HashIdPreimageContractId({ networkId: createHash("sha256").update(FRASE).digest() as never, contractIdPreimage: c.createContractV2.contractIdPreimage }));
      this.cuenta = Address.contract(createHash("sha256").update(pre.toXDR()).digest()).toString();
      this.firmantes = c.createContractV2.constructorArgs[0];
      const datos = Buffer.from((scValToNative(this.firmantes) as [string, string, Uint8Array][])[0][2]);
      this.clave = datos.subarray(0, 65);
      return hash;
    }
    const { contractAddress, functionName, args } = c.invokeContract!;
    this.comprobarFirma(firmadas[0]);
    const funcion = String(functionName);
    this.enviadas.push({ contrato: Address.fromScAddress(contractAddress).toString(), funcion, args: args.map((a) => scValToNative(a)) });
    if (funcion === "recibir") this.moneda = 7;
    if (funcion === "retirar") this.retiradas.add(this.codigo(args));
    if (funcion.startsWith("comentar")) {
      this.huellas.add(this.codigo(args));
      this.saldo -= BigInt(scValToNative(args[5]));
    }
    return hash;
  }

  /** The phone's signature has to be real: P-256 over what the phone says it saw. */
  private comprobarFirma(entrada: xdr.SorobanAuthorizationEntry) {
    const cred = entrada.credentials as unknown as { address?: { signature: xdr.ScVal }; addressV2?: { signature: xdr.ScVal } };
    const firma = (cred.address ?? cred.addressV2)!.signature as unknown as { map: { key: { sym: unknown }; val: xdr.ScVal }[] };
    const firmas = firma.map.find((e) => String(e.key.sym) === "signers")!.val as unknown as { map: { val: xdr.ScVal }[] };
    const datos = scValToNative(xdr.ScVal.fromXDR(Buffer.from(scValToNative(firmas.map[0].val)))) as { authenticator_data: Uint8Array; client_data: Uint8Array; signature: Uint8Array };
    const clave = this.clave!;
    const key = createPublicKey({ key: { kty: "EC", crv: "P-256", x: clave.subarray(1, 33).toString("base64url"), y: clave.subarray(33, 65).toString("base64url") }, format: "jwk" });
    const visto = Buffer.concat([Buffer.from(datos.authenticator_data), createHash("sha256").update(datos.client_data).digest()]);
    if (!verify("sha256", visto, { key, dsaEncoding: "ieee-p1363" }, Buffer.from(datos.signature))) throw new Error("the phone's signature is not valid");
  }
}

// An empty successful result, which is what the kit and the web look at.
export const RESULTADO = "AAAAAAAAAGQAAAAAAAAAAQAAAAAAAAAYAAAAAMEoExCXQVlEmQSkUtVIFCjpNYmpOWvjhwyfYNU7cH+KAAAAAA==";
export const META = "AAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAA";
