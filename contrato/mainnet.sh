#!/usr/bin/env bash
# Deploys the UMBRAL contract on a Stellar network (mainnet or testnet), sets prices in XLM and USDC
# and leaves a small test: 1 exhibit, 1 continue and 1 withdraw, with cents.
#
# Full guide: docs/mainnet.md. It runs on WSL, from the repo folder:
#   SIMULAR=1 RED=mainnet ADMIN=G... ./contrato/mainnet.sh   # first: simulates, sends nothing
#   RED=mainnet ADMIN=G... ./contrato/mainnet.sh             # then: stops and asks for SI before each step that spends
#
# The key is never read, printed or copied: the script only passes its alias to stellar-cli (--source-account)
# so that it signs. ADMIN is the PUBLIC address (G...) of that account.
set -euo pipefail

RED="${RED:-testnet}"                  # mainnet | testnet
CLAVE="${CLAVE:-umbral-main}"          # stellar-cli alias that signs
ADMIN="${ADMIN:?Missing ADMIN: the public address (G...) of account $CLAVE}"
TESORO="${TESORO:-$ADMIN}"             # where UMBRAL's share goes (on mainnet, an account separate from the admin)
PARTE_AUTOR_BPS="${PARTE_AUTOR_BPS:-6500}"   # 65% for the artist, the same as on testnet
if [ "$RED" = mainnet ]; then PLAZO_DEF=604800; else PLAZO_DEF=0; fi
PLAZO_AVISO="${PLAZO_AVISO:-$PLAZO_DEF}"     # between proposing and applying a sensitive change: 7 days on mainnet, no wait on testnet
SIMULAR="${SIMULAR:-0}"                # 1 = simulate everything and send nothing
CONTRATO="${CONTRATO:-}"               # if it was already deployed, upload and deploy are skipped
CONFIRMAR_TODO="${CONFIRMAR_TODO:-0}"  # only to test on testnet without asking
# Several signatures for the admin: public G... addresses of the other people who
# sign, separated by commas, and how many signatures are required. Empty = a single key (tests only).
FIRMANTES="${FIRMANTES:-}"
FIRMAS_NECESARIAS="${FIRMAS_NECESARIAS:-2}"

# Prices in the minimum unit of each currency (7 decimals: 1 XLM = 10,000,000).
# By default, cents for the test. The real prices are set afterwards (see docs/mainnet.md).
PRECIO_XLM_HUELLA="${PRECIO_XLM_HUELLA:-500000}"       # 0.05 XLM
PRECIO_XLM_COMENTARIO="${PRECIO_XLM_COMENTARIO:-200000}" # 0.02 XLM
PRECIO_USDC_HUELLA="${PRECIO_USDC_HUELLA:-500000}"     # 0.05 USDC
PRECIO_USDC_COMENTARIO="${PRECIO_USDC_COMENTARIO:-200000}" # 0.02 USDC

# The same code that is on testnet (CDYPDVAV…HK72): release contrato-10, wasm a7a4b36f…d39a. It is not recompiled here.
CARPETA="$(cd "$(dirname "$0")" && pwd)"
WASM="${WASM:-$CARPETA/target/wasm32v1-none/release/umbral.wasm}"
WASM_ESPERADO="${WASM_ESPERADO:?Missing WASM_ESPERADO: the sha256 of the verified wasm (see docs/contract.md)}"

case "$RED" in
  mainnet)
    FRASE="Public Global Stellar Network ; September 2015"
    RPC="${RPC:-https://mainnet.sorobanrpc.com}"
    XLM_SAC="CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA"
    USDC_SAC="CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75"
    EXPLORADOR="https://stellar.expert/explorer/public"
    # Fees: the upload, simulated on mainnet on 27 Nov 2026; the rest, measured on testnet x10
    # (on mainnet writing data costs ~10 times more: the same upload is 3.07 XLM on testnet and 30.75 on mainnet).
    C_SUBIR="~31 XLM"; C_DESPLEGAR="~0.1 XLM"; C_PRECIOS="~1.3 XLM"; C_PRECIOS2="~0.5 XLM"
    C_EXPONER="~1.4 XLM"; C_CONTINUAR="~2.2 XLM"; C_COBRAR="~0.01 XLM"
    ;;
  testnet)
    FRASE="Test SDF Network ; September 2015"
    RPC="${RPC:-https://soroban-testnet.stellar.org}"
    XLM_SAC="CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC"
    USDC_SAC="CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA"
    EXPLORADOR="https://stellar.expert/explorer/testnet"
    # Fees measured on testnet on 27 Nov 2026.
    C_SUBIR="~3.1 XLM (0 if that code is already uploaded)"; C_DESPLEGAR="~0.006 XLM"; C_PRECIOS="~0.13 XLM"; C_PRECIOS2="~0.05 XLM"
    C_EXPONER="~0.14 XLM"; C_CONTINUAR="~0.22 XLM"; C_COBRAR="~0.001 XLM"
    ;;
  *) echo "RED has to be mainnet or testnet." >&2; exit 1 ;;
esac
EN_RED=(--rpc-url "$RPC" --network-passphrase "$FRASE")
LOG="${LOG:-$HOME/umbral-$RED-$(date +%Y%m%d-%H%M%S).log}"

if [ "$CONFIRMAR_TODO" = 1 ] && [ "$RED" != testnet ]; then
  echo "CONFIRMAR_TODO only works on testnet. On mainnet each step is confirmed one by one." >&2; exit 1
fi

decir() { echo "$*" | tee -a "$LOG"; }

# Before each step that spends: it says what it does and how much it costs, and waits for a typed SI.
confirmar() {
  decir ""
  decir "== $1"
  decir "   Estimated cost: $2"
  if [ "$SIMULAR" = 1 ]; then decir "   (simulation: nothing is signed or sent)"; return 0; fi
  if [ "$CONFIRMAR_TODO" = 1 ]; then decir "   (testnet, confirmed in advance)"; return 0; fi
  local r
  read -r -p "   Type SI to do it (anything else stops here): " r </dev/tty
  if [ "$r" != "SI" ]; then decir "Stopped before: $1. Nothing was sent in this step."; exit 1; fi
}

# Signs with the alias, or simulates with the public address (without the key).
quien() { if [ "$SIMULAR" = 1 ]; then echo "$ADMIN"; else echo "$CLAVE"; fi; }
enviar() { if [ "$SIMULAR" = 1 ]; then echo "--send=no"; else echo "--send=yes"; fi; }

invocar() { # invocar <function> [args...]
  stellar contract invoke --id "$CONTRATO" --source-account "$(quien)" "${EN_RED[@]}" "$(enviar)" -- "$@" 2> >(tee -a "$LOG" >&2) | tee -a "$LOG"
}
leer() { # leer <function> [args...]: read only, never sent
  stellar contract invoke --id "$CONTRATO" --source-account "$ADMIN" "${EN_RED[@]}" --send=no -- "$@" 2>>"$LOG"
}
codigo() { od -An -tx1 -N32 /dev/urandom | tr -d ' \n'; }

decir "UMBRAL on $RED · RPC $RPC · admin $ADMIN · treasury $TESORO · log at $LOG"
if [ "$RED" = mainnet ] && [ "$TESORO" = "$ADMIN" ]; then
  decir "WARNING: the treasury is the same account as the admin. On mainnet it is better to separate them (TESORO=G...)."
fi
if [ "$RED" = mainnet ] && [ -z "$FIRMANTES" ]; then
  decir "WARNING: the admin is left with a single key. On mainnet FIRMANTES=G...,G... is better (several signatures)."
fi
if [ "$RED" = mainnet ] && [ "$PLAZO_AVISO" -lt 604800 ]; then
  decir "WARNING: the notice period is under 7 days ($PLAZO_AVISO s). After deploying it cannot be changed."
fi
[ "$SIMULAR" = 1 ] && decir "SIMULATION MODE: no transaction is sent."

# 0. Checks that do not spend
command -v stellar >/dev/null || { echo "stellar-cli is missing." >&2; exit 1; }
HASH_LOCAL="$(sha256sum "$WASM" | cut -d' ' -f1)"
if [ "$HASH_LOCAL" != "$WASM_ESPERADO" ]; then
  echo "The wasm is not the one deployed on testnet ($HASH_LOCAL). Stopping: build the release with the pinned image (see docs/contract.md)." >&2; exit 1
fi
decir "Wasm verified: $HASH_LOCAL ($(stat -c %s "$WASM") bytes)."
if [ "$RED" = mainnet ] && [ "$SIMULAR" != 1 ]; then
  read -r -p "This spends real XLM on MAINNET. Type MAINNET to start: " r </dev/tty
  [ "$r" = "MAINNET" ] || { echo "Stopped. Nothing was sent."; exit 1; }
fi

# 1. Upload the code
if [ -z "$CONTRATO" ]; then
  confirmar "Upload the wasm ($(stat -c %s "$WASM") bytes) to $RED" "$C_SUBIR"
  if [ "$SIMULAR" = 1 ]; then
    stellar contract upload --wasm "$WASM" --source-account "$ADMIN" "${EN_RED[@]}" --build-only >/dev/null 2>>"$LOG" \
      && decir "   Simulated: the upload can be built." || decir "   The upload simulation failed (see $LOG)."
    decir "   The deploy and the following steps are simulated with CONTRATO=… once it is deployed."
    exit 0
  fi
  HASH_RED="$(stellar contract upload --wasm "$WASM" --source-account "$CLAVE" "${EN_RED[@]}" 2> >(tee -a "$LOG" >&2))"
  decir "   Code on the network: $HASH_RED"

  # 2. Create the contract with its admin, treasury and the artist's share
  confirmar "Deploy the contract (admin $ADMIN, treasury $TESORO, artist $PARTE_AUTOR_BPS bps, notice $PLAZO_AVISO s)" "$C_DESPLEGAR"
  CONTRATO="$(stellar contract deploy --wasm-hash "$HASH_RED" --source-account "$CLAVE" "${EN_RED[@]}" \
    -- --admin "$ADMIN" --tesoro "$TESORO" --parte_autor_bps "$PARTE_AUTOR_BPS" --plazo_aviso "$PLAZO_AVISO" 2> >(tee -a "$LOG" >&2))"
  decir "   Contract: $CONTRATO · $EXPLORADOR/contract/$CONTRATO"
fi

# 3. Prices in XLM and USDC
confirmar "Set prices in XLM: exhibit $PRECIO_XLM_HUELLA, continue $PRECIO_XLM_COMENTARIO (minimum units)" "$C_PRECIOS"
invocar fijar_precios --moneda "$XLM_SAC" --precios "{\"huella\":\"$PRECIO_XLM_HUELLA\",\"comentario\":\"$PRECIO_XLM_COMENTARIO\"}"
confirmar "Set prices in USDC: exhibit $PRECIO_USDC_HUELLA, continue $PRECIO_USDC_COMENTARIO (minimum units)" "$C_PRECIOS2"
invocar fijar_precios --moneda "$USDC_SAC" --precios "{\"huella\":\"$PRECIO_USDC_HUELLA\",\"comentario\":\"$PRECIO_USDC_COMENTARIO\"}"

# 4. Small test in XLM: exhibit, continue and withdraw. The codes are random: there is no text or photo behind them.
D_OBRA="$(codigo)"; D_HUELLA="$(codigo)"
confirmar "Exhibit a test work (pays $PRECIO_XLM_HUELLA in XLM to the treasury)" "the price + $C_EXPONER in fees"
invocar dejar_huella --autor "$ADMIN" --digest "$D_OBRA" --admite_respuestas true --moneda "$XLM_SAC" --precio_max "$PRECIO_XLM_HUELLA"
ID_OBRA="$(leer id_de --autor "$ADMIN" --digest "$D_OBRA" | tr -d '"')"
decir "   Work: $ID_OBRA"
if [ "$SIMULAR" = 1 ]; then
  decir "   Continue and withdraw need that work to really exist: in simulation they stop here."
  exit 0
fi

confirmar "Continue the work (pays $PRECIO_XLM_COMENTARIO in XLM: $((PARTE_AUTOR_BPS / 100))% stays for the artist)" "the price + $C_CONTINUAR in fees"
invocar comentar --autor "$ADMIN" --digest "$D_HUELLA" --padre "$ID_OBRA" --admite_respuestas true --moneda "$XLM_SAC" --precio_max "$PRECIO_XLM_COMENTARIO"
decir "   Artist balance: $(leer saldo --autor "$ADMIN" --moneda "$XLM_SAC")"

confirmar "Withdraw the artist's balance in XLM" "$C_COBRAR"
invocar cobrar --autor "$ADMIN" --moneda "$XLM_SAC"
decir "   Balance after withdrawing: $(leer saldo --autor "$ADMIN" --moneda "$XLM_SAC")"

# Last step, because afterwards every admin action needs several signatures.
# Each signer weighs 1, the current key does too, and the medium and high actions (the contract's)
# require FIRMAS_NECESARIAS. Stealing a single key is not enough to propose or apply anything.
if [ -n "$FIRMANTES" ]; then
  IFS=',' read -r -a LISTA_FIRMANTES <<< "$FIRMANTES"
  if [ "${#LISTA_FIRMANTES[@]}" -lt $((FIRMAS_NECESARIAS - 1)) ]; then
    decir "Missing signers: ${#LISTA_FIRMANTES[@]} plus the current key do not reach $FIRMAS_NECESARIAS signatures."; exit 1
  fi
  for f in "${LISTA_FIRMANTES[@]}"; do
    [[ "$f" =~ ^G[A-Z2-7]{55}$ ]] || { decir "Invalid signer: $f"; exit 1; }
    confirmar "Add $f as a signer of the admin" "~0.00001 XLM"
    stellar tx new set-options --source-account "$(quien)" "${EN_RED[@]}" --signer "$f" --signer-weight 1 $( [ "$SIMULAR" = 1 ] && echo --build-only ) 2> >(tee -a "$LOG" >&2) | tee -a "$LOG"
  done
  confirmar "Require $FIRMAS_NECESARIAS signatures for the admin actions (from here, one key alone is not enough)" "~0.00001 XLM"
  stellar tx new set-options --source-account "$(quien)" "${EN_RED[@]}" --master-weight 1 --low-threshold 1 --med-threshold "$FIRMAS_NECESARIAS" --high-threshold "$FIRMAS_NECESARIAS" $( [ "$SIMULAR" = 1 ] && echo --build-only ) 2> >(tee -a "$LOG" >&2) | tee -a "$LOG"
fi

decir ""
decir "Done. Contract $CONTRATO on $RED. Account activity: $EXPLORADOR/account/$ADMIN"
