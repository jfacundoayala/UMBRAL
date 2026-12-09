// Deja abiertas en la red de pruebas todas las exposiciones de ejemplo de UMBRAL ABIERTO (VitrinaAbierto.tsx)
// con 35% para la institución: UMBRAL abre la muestra de cada sala, el museo aprueba a cada artista y cada
// artista firma el reparto. Usa umbral-admin (de la herramienta stellar) y las llaves de la siembra
// (privado/siembra, ignoradas por git). Nunca imprime una llave.
//
//   node scripts/abrir-todas.mjs            solo lee y dice qué haría
//   node scripts/abrir-todas.mjs --firmar   firma y envía
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { Keypair, contract } from "@stellar/stellar-sdk";

const RPC = "https://soroban-testnet.stellar.org";
const FRASE = "Test SDF Network ; September 2015";
const CONTRATO = "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";
const PARTE_SALA_BPS = 3500;
const DIAS = 179;
const firmar = process.argv.includes("--firmar");

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, "..", "..");
const vitrina = readFileSync(join(aqui, "..", "src", "VitrinaAbierto.tsx"), "utf8");

// Las exposiciones y sus obras, leídas del archivo de la vitrina.
const expos = [];
for (const bloque of vitrina.split(/\r?\n  \{\r?\n/).slice(1)) {
  const lugar = bloque.match(/lugar: "([^"]+)"/)?.[1];
  const ids = [...bloque.matchAll(/id: "([0-9a-f]{64})", titulo: "([^"]+)", de: "([^"]+)"/g)].map((m) => ({ id: m[1], titulo: m[2], de: m[3] }));
  if (lugar && ids.length) expos.push({ lugar, obras: ids });
}

// Llaves de la siembra, por cuenta pública.
const porCuenta = new Map();
for (const f of ["llaves.json", "llaves-encuentros.json"]) {
  const d = JSON.parse(readFileSync(join(raiz, "privado", "siembra", f), "utf8"));
  for (const v of Object.values(d)) {
    if (typeof v !== "string" || !v.startsWith("S")) continue;
    try {
      const kp = Keypair.fromSecret(v);
      porCuenta.set(kp.publicKey(), kp);
    } catch {}
  }
}

const clienteDe = (publicKey, kp) =>
  contract.Client.from({ contractId: CONTRATO, rpcUrl: RPC, networkPassphrase: FRASE, publicKey, ...(kp ? contract.basicNodeSigner(kp, FRASE) : {}) });
const lector = await clienteDe("GBLYQUHKR4SOX2UGG5GLH4Y5ECRZTO3GV5PKLEGSHLEFPTGVB6NBPH6B");
const valor = (r) => (r && typeof r === "object" && "unwrap" in r ? r.unwrap() : r);
const corto = (c) => `${c.slice(0, 6)}…`;

for (const e of expos) {
  console.log(`\n== ${e.lugar}`);
  const porSala = new Map();
  for (const o of e.obras) {
    let h;
    try {
      h = valor((await lector.obtener({ id: Buffer.from(o.id, "hex") })).result);
    } catch (err) {
      console.log(`  ${o.titulo}: no está en el contrato (${String(err.message).slice(0, 60)})`);
      continue;
    }
    if (!h.sala) {
      console.log(`  ${o.titulo} (${o.de}): sin sala`);
      continue;
    }
    const hex = Buffer.from(h.sala).toString("hex");
    if (!porSala.has(hex)) porSala.set(hex, []);
    porSala.get(hex).push({ ...o, autor: h.autor });
  }
  for (const [hex, obras] of porSala) {
    const sala = Buffer.from(hex, "hex");
    const museo = valor((await lector.museo_de({ sala })).result);
    const kpMuseo = porCuenta.get(museo);
    let m = (await lector.muestra({ sala })).result;
    console.log(`  sala ${hex.slice(0, 8)} · museo ${corto(museo)}${kpMuseo ? "" : " (SIN LLAVE)"} · muestra: ${m ? `Nº ${m.numero}, ${m.parte_sala_bps / 100}%` : "ninguna"}`);
    if (!m && firmar) {
      const desde = Math.floor(Date.now() / 1000);
      const hasta = desde + DIAS * 86400;
      const out = execFileSync("stellar", ["contract", "invoke", "--id", CONTRATO, "--network", "testnet", "--source-account", "umbral-admin", "--",
        "abrir_muestra", "--sala", hex, "--desde", String(desde), "--hasta", String(hasta), "--parte_sala_bps", String(PARTE_SALA_BPS)], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
      m = (await lector.muestra({ sala })).result;
      console.log(`  UMBRAL abre la muestra Nº ${m?.numero} ${out.trim()}`);
    }
    for (const o of obras) {
      const yo = o.autor === museo;
      const ok = !m ? false : yo || (await lector.acepto_muestra({ sala, artista: o.autor })).result;
      const kp = porCuenta.get(o.autor);
      console.log(`    ${o.titulo} (${o.de}) · ${corto(o.autor)}${kp ? "" : " SIN LLAVE"}${yo ? " · es el museo" : ""} · ${ok ? "ya firmó" : "falta firmar"}`);
      if (ok || !firmar || yo || !kp || !kpMuseo || !m) continue;
      const cm = await clienteDe(museo, kpMuseo);
      if (!(await cm.aprobado({ sala, artista: o.autor })).result) {
        const r = await (await cm.aprobar_artista({ sala, artista: o.autor })).signAndSend();
        console.log(`      museo aprueba: ${r.sendTransactionResponse?.hash}`);
      }
      const ca = await clienteDe(o.autor, kp);
      const r = await (await ca.aceptar_muestra({ artista: o.autor, sala, numero: m.numero, desde: m.desde, hasta: m.hasta, parte_sala_bps: m.parte_sala_bps })).signAndSend();
      console.log(`      artista acepta: ${r.sendTransactionResponse?.hash}`);
    }
  }
}
