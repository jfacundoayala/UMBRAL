// Suma artistas a la muestra abierta de una sala de ejemplo en la red de pruebas: el museo aprueba a cada
// artista y cada artista firma que acepta el reparto de esa muestra. Usa las llaves de la siembra
// (privado/siembra/llaves.json, ignorada por git) y nunca las imprime.
//
//   node scripts/sumar-artistas.mjs <sala-nueva-hex> <clave-del-museo-en-llaves> <cuenta-vieja-artista>...
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Keypair, contract } from "@stellar/stellar-sdk";

const RPC = "https://soroban-testnet.stellar.org";
const FRASE = "Test SDF Network ; September 2015";
const CONTRATO = process.env.UMBRAL_CONTRATO ?? "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";

const [salaHex, claveMuseo, ...viejas] = process.argv.slice(2);
if (!salaHex || !claveMuseo || viejas.length === 0) throw new Error("Faltan argumentos.");
const aqui = dirname(fileURLToPath(import.meta.url));
const llaves = JSON.parse(readFileSync(join(aqui, "..", "..", "privado", "siembra", "llaves.json"), "utf8"));
const par = (clave) => {
  if (!llaves[clave]) throw new Error(`No hay llave para ${clave.slice(0, 12)}…`);
  return Keypair.fromSecret(llaves[clave]);
};

const clienteDe = (kp) =>
  contract.Client.from({
    contractId: CONTRATO,
    rpcUrl: RPC,
    networkPassphrase: FRASE,
    publicKey: kp.publicKey(),
    ...contract.basicNodeSigner(kp, FRASE),
  });

const sala = Buffer.from(salaHex, "hex");
const museo = par(claveMuseo);
const cm = await clienteDe(museo);
const m = (await cm.muestra({ sala })).result;
if (!m) throw new Error("La sala no tiene muestra abierta.");
console.log(`Muestra Nº ${m.numero}: ${m.parte_sala_bps / 100}% para la sala, hasta ${new Date(Number(m.hasta) * 1000).toISOString().slice(0, 10)}.`);

for (const vieja of viejas) {
  const artista = par(vieja);
  const cuenta = artista.publicKey();
  if (!(await cm.aprobado({ sala, artista: cuenta })).result) {
    const tx = await cm.aprobar_artista({ sala, artista: cuenta });
    const r = await tx.signAndSend();
    console.log(`Museo aprueba a ${cuenta.slice(0, 6)}: ${r.sendTransactionResponse?.hash}`);
  }
  const ca = await clienteDe(artista);
  if ((await ca.acepto_muestra({ sala, artista: cuenta })).result) {
    console.log(`${cuenta.slice(0, 6)} ya había aceptado.`);
    continue;
  }
  const tx = await ca.aceptar_muestra({
    artista: cuenta,
    sala,
    numero: m.numero,
    desde: m.desde,
    hasta: m.hasta,
    parte_sala_bps: m.parte_sala_bps,
  });
  const r = await tx.signAndSend();
  console.log(`${cuenta.slice(0, 6)} acepta: ${r.sendTransactionResponse?.hash}`);
}
