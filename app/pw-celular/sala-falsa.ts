// The room's phone, at the door: the wallet that opened the room, and a camera that sees whatever is held in front of it.
// The room of this test does not exist on the network, so what is read about it is answered here too.
import type { Page, Route } from "@playwright/test";
import { Address, Keypair, nativeToScVal, scValToNative, TransactionBuilder, xdr, type Transaction } from "@stellar/stellar-sdk";
import { DATOS, FRASE, leerDeLaRed, META, RESULTADO, RPC, SELLOS, UMBRAL, type RedFalsa } from "./red-falsa";

const b64 = (x: { toXDR: (f: "base64") => string }) => x.toXDR("base64");
/** Any account that exists: its entry is the mold for the room's. */
const MOLDE = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";

export class SalaFalsa {
  readonly llave = Keypair.random();
  /** Accounts the room registered on the contract, in order. */
  registradas: string[] = [];
  private tx = new Map<string, string>();
  private visitantes: RedFalsa[];
  /** How many registrations have to arrive before the network decides: that is how two phones cross. */
  juntar = 1;
  private llegaron = 0;
  private soltar: (() => void)[] = [];

  /** `visitantes`: the visitors' phones, which find out from the network that they were registered. */
  constructor(private sala: string, ...visitantes: RedFalsa[]) {
    this.visitantes = visitantes;
  }

  async instalar(page: Page) {
    await page.exposeFunction("firmarEnLaBilletera", (sobre: string) => {
      const tx = TransactionBuilder.fromXDR(sobre, FRASE);
      tx.sign(this.llave);
      return tx.toXDR();
    });
    await page.addInitScript(billeteraYCamara, { cuenta: this.llave.publicKey(), frase: FRASE });
    await page.route(`${RPC}/**`, (r) => this.rpc(r).catch((e) => (/has been closed|already handled/.test(String(e)) ? undefined : Promise.reject(e))));
    // The wallet already has balance: nobody asks the test network's faucet for it.
    await page.route("https://horizon-testnet.stellar.org/**", (r) => r.fulfill({ json: { balances: [{ asset_type: "native", balance: "100.0000000" }] } }));
    await page.route("https://friendbot.stellar.org/**", (r) => r.abort());
    await page.route("**/functions/v1/**", (r) => r.abort());
    await page.route("**/functions/v1/patrocinar", (r) => this.patrocinar(r));
  }

  /** What the camera sees from now on: an image, as a data address. */
  async mostrar(page: Page, imagen: Buffer) {
    await page.evaluate((src) => (window as unknown as { mostrarACamara: (s: string) => Promise<void> }).mostrarACamara(src), `data:image/png;base64,${imagen.toString("base64")}`);
  }

  /** Cameras that were opened at some point. */
  camarasAbiertas = (page: Page) => page.evaluate(() => (window as unknown as { camarasAbiertas: () => number }).camarasAbiertas());

  /** Cameras still on. */
  camarasPrendidas = (page: Page) => page.evaluate(() => (window as unknown as { camarasPrendidas: () => number }).camarasPrendidas());

  private async patrocinar(route: Route) {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 200, body: "ok" });
    const sobre = (route.request().postDataJSON() as { xdr: string }).xdr;
    const tx = TransactionBuilder.fromXDR(sobre, FRASE) as Transaction;
    if (!this.llave.verify(tx.hash(), tx.signatures[0].signature as never)) throw new Error("the room's signature is not valid");
    const { contrato, funcion, args } = llamada(sobre)!;
    if (contrato !== UMBRAL || funcion !== "registrar_llegada") throw new Error(`the room signed something else: ${funcion}`);
    const cuenta = String(scValToNative(args[1]));
    if (++this.llegaron < this.juntar) await new Promise<void>((r) => this.soltar.push(r));
    else this.soltar.splice(0).forEach((r) => r());
    if (this.registradas.includes(cuenta)) return route.fulfill({ status: 422, json: { error: "HostError: Error(Contract, #13)" } });
    this.registradas.push(cuenta);
    for (const v of this.visitantes) v.registrada ||= cuenta === v.cuenta;
    const hash = Buffer.from(tx.hash()).toString("hex");
    this.tx.set(hash, sobre);
    return route.fulfill({ json: { hash } });
  }

  private async rpc(route: Route) {
    const pedido = route.request().postDataJSON() as { id: number; method: string; params: Record<string, unknown> };
    const dar = (result: unknown) => route.fulfill({ json: { jsonrpc: "2.0", id: pedido.id, result } });
    const preguntar = async (cuerpo: unknown) => (await leerDeLaRed(RPC, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) })).json();
    if (pedido.method === "sendTransaction") return route.abort();
    if (pedido.method === "getTransaction" && this.tx.has(String(pedido.params.hash))) {
      return dar({ status: "SUCCESS", latestLedger: 10, latestLedgerCloseTime: "0", oldestLedger: 1, oldestLedgerCloseTime: "0", ledger: 5, createdAt: "0", applicationOrder: 1, feeBump: false, envelopeXdr: this.tx.get(String(pedido.params.hash)), resultXdr: RESULTADO, resultMetaXdr: META, events: { contractEventsXdr: [], transactionEventsXdr: [] }, txHash: pedido.params.hash });
    }
    if (pedido.method === "getLedgerEntries") {
      const claves = pedido.params.keys as string[];
      const entrada = (key: string, datos: string) => ({ key, xdr: datos, lastModifiedLedgerSeq: 1, liveUntilLedgerSeq: 100_000_000 });
      const mia = b64(xdr.LedgerKey.account(new xdr.LedgerKeyAccount({ accountId: this.llave.xdrAccountId() })));
      if (claves[0] === mia) {
        const molde = b64(xdr.LedgerKey.account(new xdr.LedgerKeyAccount({ accountId: Keypair.fromPublicKey(MOLDE).xdrAccountId() })));
        const r = await preguntar({ ...pedido, params: { keys: [molde] } });
        const datos = Buffer.from(r.result.entries[0].xdr as string, "base64");
        Buffer.from(this.llave.rawPublicKey()).copy(datos, datos.indexOf(Buffer.from(Keypair.fromPublicKey(MOLDE).rawPublicKey())));
        return dar({ latestLedger: r.result.latestLedger, entries: [entrada(mia, datos.toString("base64"))] });
      }
      const nombre = this.claveDelEncuentro();
      if (claves.includes(nombre)) return dar({ latestLedger: 10, entries: [entrada(nombre, this.encuentro())] });
    }
    if (pedido.method === "simulateTransaction") {
      const valor = this.leer(String(pedido.params.transaction));
      if (valor) return dar({ transactionData: DATOS, minResourceFee: "100000", events: [], latestLedger: 10, results: [{ xdr: b64(valor), auth: valor.type === "scvVoid" ? this.permiso(String(pedido.params.transaction)) : [] }] });
    }
    return route.fulfill({ json: await preguntar(pedido) });
  }

  /** `null`: it is not about this room, so the real network answers. */
  private leer(sobre: string): xdr.ScVal | null {
    const l = llamada(sobre);
    if (!l || !l.args.some((a) => a.type === "scvBytes" && Buffer.from(scValToNative(a)).toString("hex") === this.sala)) return null;
    if (l.contrato === SELLOS && l.funcion === "sello_en") {
      const moneda = this.visitantes.find((v) => l.args.some((a) => a.type === "scvAddress" && scValToNative(a) === v.cuenta))?.moneda ?? null;
      return moneda === null ? xdr.ScVal.scvVoid() : xdr.ScVal.scvU32(moneda);
    }
    if (l.contrato !== UMBRAL) return null;
    if (l.funcion === "museo_de") return new Address(this.llave.publicKey()).toScVal();
    if (l.funcion === "invitada") return xdr.ScVal.scvBool(this.registradas.includes(String(scValToNative(l.args[1]))));
    if (l.funcion === "fondo" || l.funcion === "tope_fondo") return nativeToScVal(0n, { type: "i128" });
    if (l.funcion === "registrar_llegada") return xdr.ScVal.scvVoid();
    return null;
  }

  /** What the contract asks the room to sign when it registers someone. */
  private permiso(sobre: string): string[] {
    const op = TransactionBuilder.fromXDR(sobre, FRASE).operations[0] as unknown as { func: { invokeContract: xdr.InvokeContractArgs } };
    const { contrato, funcion } = llamada(sobre)!;
    if (contrato !== UMBRAL || funcion !== "registrar_llegada") return [];
    return [b64(new xdr.SorobanAuthorizationEntry({
      credentials: xdr.SorobanCredentials.sorobanCredentialsSourceAccount(),
      rootInvocation: new xdr.SorobanAuthorizedInvocation({ function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(op.func.invokeContract), subInvocations: [] }),
    }))];
  }

  private clave = () => xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("Encuentro"), xdr.ScVal.scvBytes(Buffer.from(this.sala, "hex"))]);
  private donde = () => ({ contract: new Address(SELLOS).toScAddress(), key: this.clave(), durability: xdr.ContractDataDurability.persistent });
  private claveDelEncuentro = () => b64(xdr.LedgerKey.contractData(new xdr.LedgerKeyContractData(this.donde())));
  private encuentro() {
    const campo = (k: string, v: string) => new xdr.ScMapEntry({ key: xdr.ScVal.scvSymbol(k), val: xdr.ScVal.scvString(v) });
    const val = xdr.ScVal.scvMap([campo("nombre", "Ensayo de la puerta"), campo("tema", "ensayo")]);
    return b64(xdr.LedgerEntryData.contractData(new xdr.ContractDataEntry({ ...this.donde(), ext: xdr.ExtensionPoint.fromXDR("AAAAAA==", "base64"), val })));
  }
}

function llamada(sobre: string) {
  const op = TransactionBuilder.fromXDR(sobre, FRASE).operations[0] as unknown as { func?: { invokeContract?: { contractAddress: xdr.ScAddress; functionName: { toString(): string }; args: xdr.ScVal[] } } };
  const c = op.func?.invokeContract;
  return c ? { contrato: Address.fromScAddress(c.contractAddress).toString(), funcion: String(c.functionName), args: c.args } : null;
}

/** Runs in the page: a browser wallet that is already connected and always signs, and a camera that films a canvas. */
function billeteraYCamara({ cuenta, frase }: { cuenta: string; frase: string }) {
  const w = window as unknown as Record<string, unknown> & { firmarEnLaBilletera: (x: string) => Promise<string>; demorarCamara?: Promise<void> };
  localStorage.setItem("@StellarWalletsKit/activeAddress", cuenta);
  localStorage.setItem("@StellarWalletsKit/selectedModuleId", "varial");
  w.freighter = true;
  // The wallet's extension answers the page with messages.
  window.addEventListener("message", async (e) => {
    if (e.data?.source !== "FREIGHTER_EXTERNAL_MSG_REQUEST") return;
    const red = { network: "TESTNET", networkName: "Test Net", networkUrl: "", networkPassphrase: frase };
    const firma = e.data.type === "SUBMIT_TRANSACTION" ? { signedTransaction: await w.firmarEnLaBilletera(e.data.transactionXdr), signerAddress: cuenta } : {};
    window.postMessage({ source: "FREIGHTER_EXTERNAL_MSG_RESPONSE", messagedId: e.data.messageId, publicKey: cuenta, isAllowed: true, isConnected: true, networkDetails: red, ...firma }, location.origin);
  });

  const lienzo = document.createElement("canvas");
  [lienzo.width, lienzo.height] = [1280, 720];
  const c = lienzo.getContext("2d")!;
  let imagen: HTMLImageElement | null = null;
  // A bit of tilt and the phone's screen on a table: not a perfect picture.
  setInterval(() => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#8a7f73";
    c.fillRect(0, 0, 1280, 720);
    if (!imagen) return;
    c.translate(640, 360);
    c.rotate(0.12);
    const alto = 520;
    const ancho = (imagen.width / imagen.height) * alto;
    c.drawImage(imagen, -ancho / 2, -alto / 2, ancho, alto);
  }, 100);
  const pistas: MediaStreamTrack[] = [];
  w.mostrarACamara = async (src: string) => {
    const i = new Image();
    i.src = src;
    await i.decode();
    imagen = i;
  };
  w.camarasPrendidas = () => pistas.filter((p) => p.readyState === "live").length;
  w.camarasAbiertas = () => pistas.length;
  // Safari's test engine cannot play a video from a canvas, and what it has changes with the system. There the video element
  // shows the canvas directly, and what is tested is reading the code: the frame, its pixels and jsQR.
  if (/iPhone/.test(navigator.userAgent)) {
    const pista = () => {
      const p = { readyState: "live", stop: () => void (p.readyState = "ended") };
      return p;
    };
    lienzo.captureStream = () => {
      const suyas = [pista()];
      return { getTracks: () => suyas } as unknown as MediaStream;
    };
    const video = HTMLVideoElement.prototype;
    Object.defineProperties(video, {
      srcObject: { set() {}, get: () => null },
      videoWidth: { get: () => lienzo.width },
      videoHeight: { get: () => lienzo.height },
      readyState: { get: () => 4 },
      play: { value: async () => {} },
    });
    const dibujar = CanvasRenderingContext2D.prototype.drawImage as (...a: unknown[]) => void;
    CanvasRenderingContext2D.prototype.drawImage = function (this: CanvasRenderingContext2D, que: unknown, ...resto: unknown[]) {
      dibujar.call(this, que instanceof HTMLVideoElement ? lienzo : que, ...resto);
    } as never;
  }
  // The whole object is replaced: a function set on the browser's own one can be lost, and then the real camera answers.
  const getUserMedia = async () => {
    await w.demorarCamara;
    const flujo = lienzo.captureStream(10);
    pistas.push(...flujo.getTracks());
    return flujo;
  };
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
}
