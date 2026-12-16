// Reads both contracts on the network and compares what is proposed and what is installed
// with what the team announced in docs/contract.md. It only reads: it signs nothing.
//
// When a change is announced, its value goes in `next`. Once it is applied, the value moves
// to `now` and the old one is removed: that way, going back to an old version also raises an alert.
//
// Run by hand:  node .github/scripts/watch-proposals.mjs
// With --issue it also opens (or completes) an alert in the repo. It needs GH_TOKEN and GITHUB_REPOSITORY.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

// Any public account, only to simulate the read.
const READER = "GBLYQUHKR4SOX2UGG5GLH4Y5ECRZTO3GV5PKLEGSHLEFPTGVB6NBPH6B";
const MULTISIG = "GAEEAKHMPLVP36SRH2AQJJOBZ5MGYNL5OWAQEJFY333VSSFPA3VKK5F7";
const TITLE = "Alert: a contract change that had not been announced";

export const CONTRACTS = {
  umbral: {
    id: "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72",
    expected: {
      // now: contrato-7. next: contrato-9.
      code: {
        now: ["c3672b04cbc7bde585ca2cc7dcca1161b32ef94e86d54212f1b077c0976d2e4a"],
        next: ["b35f473667222f5425f0fe5e81778e789fca0d4d2b29b0fbf6382969deebc833"],
      },
      admin: { now: [READER], next: [MULTISIG] },
      treasury: { now: ["GCZZVDILQHSQ5N7SEYPLMQMP27PPQDIECKGZX6OQTYSKKDRY5TK6NQHY"], next: [] },
      share: { now: ["6500"], next: [] },
    },
  },
  sellos: {
    id: "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB",
    expected: {
      // now: contrato-5. next: contrato-9.
      code: {
        now: ["270ea613c0c6cd4a7dd443d20a8d46abbcbde6d9d7c57f8e66b862c53c384668"],
        next: ["4525fc0f117ee5ae6a7d5ba4ddb87f8e45ac55c34056a7ce728dcdabea99692f"],
      },
      admin: { now: [READER], next: [MULTISIG] },
    },
  },
};

const date = (seconds) => new Date(Number(seconds) * 1000).toISOString().replace(".000Z", " UTC").replace("T", " ");

/** One line per change nobody announced. `state` is what `readNetwork` returns. */
export function findUnannounced(state, contracts = CONTRACTS) {
  const lines = [];
  for (const [name, { expected }] of Object.entries(contracts)) {
    const { installed, proposed } = state[name];
    for (const [type, allowed] of Object.entries(expected)) {
      if (![...allowed.now, ...allowed.next].includes(installed[type])) {
        lines.push(`- **${name} · ${type} · already applied**: \`${installed[type]}\``);
      }
      const p = proposed[type];
      if (p && !allowed.next.includes(p.value)) {
        lines.push(`- **${name} · ${type} · proposed**: \`${p.value}\`, can be applied from ${date(p.from)}`);
      }
    }
  }
  return lines;
}

/** A command's output. The network sometimes fails for a moment: it tries three times. If it still
 *  fails, the run ends in error, so a failed read never passes for "nothing new". */
function run(command, args) {
  for (let attempt = 1; ; attempt++) {
    try {
      return execFileSync(command, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60_000 }).trim();
    } catch (e) {
      if (attempt === 3) throw new Error(`${command} ${args.slice(0, 2).join(" ")} failed: ${e.stderr || e.message}`);
    }
  }
}

const read = (id, ...call) =>
  JSON.parse(run("stellar", ["contract", "invoke", "--id", id, "--network", "testnet", "--source-account", READER, "--send=no", "--", ...call]));

function installedCode(id) {
  const file = join(mkdtempSync(join(tmpdir(), "umbral-")), "contract.wasm");
  run("stellar", ["contract", "fetch", "--id", id, "--network", "testnet", "--out-file", file]);
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

export function readNetwork() {
  const main = CONTRACTS.umbral.id;
  const coins = CONTRACTS.sellos.id;
  const proposal = (type) => {
    const p = read(main, "propuesta", "--tipo", JSON.stringify(type));
    return p && { value: String(p.cambio[type]), from: p.aplicable_desde };
  };
  const coinCode = read(coins, "propuesta_codigo");
  const coinAdmin = read(coins, "propuesta_admin");
  return {
    umbral: {
      installed: { code: installedCode(main), admin: read(main, "administrador"), treasury: read(main, "tesoro"), share: String(read(main, "parte_autor")) },
      proposed: { code: proposal("Codigo"), admin: proposal("Admin"), treasury: proposal("Tesoro"), share: proposal("ParteAutor") },
    },
    sellos: {
      installed: { code: installedCode(coins), admin: read(coins, "admin") },
      proposed: {
        code: coinCode && { value: coinCode.wasm_hash, from: coinCode.aplicable_desde },
        admin: coinAdmin && { value: coinAdmin.nuevo, from: coinAdmin.aplicable_desde },
      },
    },
  };
}

function alert(lines) {
  const repo = process.env.GITHUB_REPOSITORY;
  const body = (found) =>
    [
      "Monitoring found something on testnet that is not in the list of announced changes:",
      "",
      ...found,
      "",
      "If the team did not make this change, an admin key may be compromised. Follow \"If a key is lost or stolen\" in docs/multisig.md.",
      "If the team did make it, announce it in docs/contract.md and add it to .github/scripts/watch-proposals.mjs.",
      "",
      ...Object.entries(CONTRACTS).map(([name, c]) => `- ${name}: https://stellar.expert/explorer/testnet/contract/${c.id}`),
    ].join("\n");
  const open = JSON.parse(run("gh", ["issue", "list", "--repo", repo, "--state", "open", "--search", `${TITLE} in:title`, "--json", "number,title,body,comments"])).find((i) => i.title === TITLE);
  if (!open) {
    execFileSync("gh", ["issue", "create", "--repo", repo, "--title", TITLE, "--body", body(lines)], { stdio: "inherit" });
    return;
  }
  // An alert is already open: only what it does not say yet is added.
  const said = [open.body, ...open.comments.map((c) => c.body)].join("\n");
  const fresh = lines.filter((l) => !said.includes(l));
  if (fresh.length) execFileSync("gh", ["issue", "comment", String(open.number), "--repo", repo, "--body", body(fresh)], { stdio: "inherit" });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const state = readNetwork();
  const lines = findUnannounced(state);
  const summary = ["```json", JSON.stringify(state, null, 2), "```", "", ...(lines.length ? lines : ["Everything matches what was announced."])].join("\n");
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
  if (lines.length && process.argv.includes("--issue")) alert(lines);
}
