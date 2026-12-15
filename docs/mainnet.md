# Pasar UMBRAL a mainnet

Guía para desplegar el contrato en la red principal de Stellar, donde los fondos son reales. **Nada de esto se ejecutó en mainnet.** El script se probó entero en la red de pruebas y en modo simulación, que no envía nada.

## Qué hace `contrato/mainnet.sh`

1. Comprueba que el wasm sea el verificado, el mismo que corre en testnet. Su sha256 se pasa en `WASM_ESPERADO` (hoy `c3672b04cbc7bde585ca2cc7dcca1161b32ef94e86d54212f1b077c0976d2e4a`, release contrato-7, ver [contrato.md](contrato.md)). No recompila: si el archivo no coincide, no sigue.
2. Sube el código y despliega el contrato, con administrador, tesoro, parte del artista (65%) y plazo de aviso para los cambios sensibles (7 días por defecto en la red principal, sin espera en la de pruebas; el contrato que hoy corre en testnet se desplegó con 24 horas).
3. Fija precios en XLM y en USDC.
4. Hace una prueba chica en XLM, con centavos: expone una obra, la continúa y el artista cobra.

Antes de **cada** paso que gasta, muestra qué va a hacer y cuánto cuesta, y espera que escribas `SI`. En mainnet, además, al empezar pide escribir `MAINNET`. Con cualquier otra respuesta corta sin enviar nada.

La clave no se lee, no se imprime ni se copia. El script solo le pasa el alias `umbral-main` a stellar-cli para que firme (`--source-account umbral-main`). Para simular usa la dirección pública, que no necesita la clave.

## Datos de la red (verificados el 27/11/2026)

| Dato | Valor | Fuente |
|---|---|---|
| Frase de la red | `Public Global Stellar Network ; September 2015` | [Stellar Docs](https://developers.stellar.org/docs/tools/cli/agent-cli/reference/troubleshooting) |
| RPC de mainnet | `https://mainnet.sorobanrpc.com` (público, sin registrarse) | [Proveedores de RPC](https://developers.stellar.org/docs/data/apis/rpc/providers) y [Stellar Docs](https://developers.stellar.org/docs/tools/cli/agent-cli/reference/troubleshooting) |
| USDC, emisor | `GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN` | [Circle](https://developers.circle.com/stablecoins/usdc-contract-addresses) |
| USDC, contrato (SAC) | `CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75` | [Stellar Docs](https://developers.stellar.org/docs/build/agentic-payments/x402/index#mainnet-usdc) |
| XLM, contrato (SAC) | `CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA` | Derivado con stellar-cli (abajo) |

- La Stellar Development Foundation no da un RPC público para mainnet ([Stellar Docs](https://developers.stellar.org/docs/learn/fundamentals/stellar-stack#rpc)).
- `mainnet.sorobanrpc.com` sirve para empezar. Para producción conviene un proveedor con acuerdo de servicio, de la misma lista: Gateway, Nodies, OnFinality, Lightsail, Ankr y otros.
- Con la variable `RPC=…` se usa otro.

No hace falta creerle a una dirección copiada: los SAC se derivan del activo, sin cuenta y sin gastar.

```bash
stellar contract id asset --asset USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN \
  --rpc-url https://mainnet.sorobanrpc.com --network-passphrase "Public Global Stellar Network ; September 2015"
# CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75
stellar contract id asset --asset native \
  --rpc-url https://mainnet.sorobanrpc.com --network-passphrase "Public Global Stellar Network ; September 2015"
# CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA
```

## Cuánto cuesta (estimado)

Las cifras se midieron con una versión anterior del código, de 26 KB. El código actual pesa 44,6 KB, así que la subida cuesta más que lo que dice la tabla. Antes de desplegar hay que volver a simular con `SIMULAR=1`, que da el número del momento.

| Paso | Testnet (medido) | Mainnet (estimado) |
|---|---|---|
| Subir el wasm (26 KB) | 3,07 XLM | **30,75 XLM** (simulado en mainnet) |
| Desplegar | 0,005 XLM | ~0,1 XLM |
| Precios en XLM | 0,12 XLM | ~1,3 XLM |
| Precios en USDC | 0,04 XLM | ~0,5 XLM |
| Exponer (comisión) | 0,14 XLM | ~1,4 XLM |
| Continuar (comisión) | 0,22 XLM | ~2,2 XLM |
| Cobrar | 0,001 XLM | ~0,01 XLM |
| **Total** | **~3,6 XLM** | **~36 XLM** |

- La subida es el único paso que se pudo simular en mainnet antes de desplegar. Subir los mismos 26 KB cuesta 3,07 XLM en testnet y 30,75 XLM en mainnet, porque en mainnet guardar datos sale unas 10 veces más.
- Los otros pasos se estimaron con lo medido en testnet multiplicado por 10, para quedar del lado seguro.
- Los precios de la prueba (0,05 + 0,02 XLM) vuelven a la misma cuenta cuando admin, tesoro y artista son la misma.
- **Conviene tener más de 60 XLM** en la cuenta, más la reserva mínima de la red (1 XLM por cuenta y 0,5 XLM por cada activo aceptado, como USDC).
- Las comisiones cambian con el uso de la red: el script muestra el costo antes de cada paso, y la simulación da el número del momento.

## La comisión que paga UMBRAL

La función `patrocinar` paga la comisión de cada acción de la web con una cuenta propia de UMBRAL. En la red de pruebas esa cuenta se creó y se cargó sola. En la red principal:

1. Poner en la función las variables `UMBRAL_RPC`, `UMBRAL_HORIZON`, `UMBRAL_FRASE` ("Public Global Stellar Network ; September 2015"), `UMBRAL_CONTRATO` y `UMBRAL_SELLOS` de la red principal.
2. Subir `UMBRAL_TOPE_COMISION` a unos 30000000 (3 XLM): en la red principal una huella puede costar hasta ~2,2 XLM de comisión.
3. Borrar la clave de pruebas (`delete from privado.ajustes where clave = 'clave_patrocinio'`). Con `GET /functions/v1/patrocinar` la función crea una cuenta nueva y dice cuál es. Hay que mandarle XLM, por ejemplo 100 XLM para unas 50 huellas al precio más alto estimado, y vigilar el saldo con ese mismo GET.
4. Mientras no tenga saldo, la web no se traba: si UMBRAL no puede pagar, la acción la manda la persona y paga ella la comisión.

## Pasos

Todo se corre en Linux o WSL, desde la carpeta del repo.

```bash
export ADMIN=G...   # la dirección PÚBLICA de umbral-main (se ve con: stellar keys address umbral-main)
export WASM_ESPERADO=c3672b04cbc7bde585ca2cc7dcca1161b32ef94e86d54212f1b077c0976d2e4a
```

1. **Simular** (no envía nada, no usa la clave):
   ```bash
   SIMULAR=1 RED=mainnet ./contrato/mainnet.sh
   ```
   Dice si la subida se puede armar y cuánto cuesta.
2. **Desplegar y probar** (pide `MAINNET` y después `SI` en cada paso):
   ```bash
   RED=mainnet ./contrato/mainnet.sh
   ```
   Al final imprime el contrato y el enlace a la cuenta en Stellar Expert. El registro queda en `~/umbral-mainnet-<fecha>.log`, y solo tiene datos públicos.
3. **Si se corta a la mitad**, se sigue desde los precios sin volver a desplegar:
   ```bash
   CONTRATO=C... RED=mainnet ./contrato/mainnet.sh
   ```
4. **Simular con el contrato ya creado** (precios y exponer):
   ```bash
   SIMULAR=1 CONTRATO=C... RED=mainnet ./contrato/mainnet.sh
   ```
5. **Precios de verdad.** La prueba deja precios de centavos. Para cambiarlos, en unidades mínimas (1 XLM o 1 USDC = 10.000.000):
   ```bash
   stellar contract invoke --id C... --source-account umbral-main \
     --rpc-url https://mainnet.sorobanrpc.com --network-passphrase "Public Global Stellar Network ; September 2015" \
     -- fijar_precios --moneda CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75 \
     --precios '{"huella":"100000000","comentario":"50000000"}'    # 10 USDC exponer, 5 USDC la huella
   ```

Otras variables:
- `TESORO=G...`: adónde va la parte de UMBRAL. Por defecto, la misma cuenta.
- `PARTE_AUTOR_BPS=6500`: la parte del artista fuera de una exposición (65%, igual que en testnet; nunca menos de 3000).
- `PLAZO_AVISO`: segundos entre proponer y aplicar un cambio sensible. Por defecto 604800 (7 días) en la red principal y 259200 (3 días) en la de pruebas.
- `PRECIO_XLM_HUELLA` y los demás `PRECIO_…`: los precios de la prueba.
- `RPC=https://...`: otro proveedor de RPC.

## Cómo se probó

**En testnet**, con una versión anterior del código (reparto 70/30) y una cuenta descartable nueva, sin usar `umbral-main`. El recorrido entero salió bien, con contrato [`CCHCSYFT…FB5D`](https://stellar.expert/explorer/testnet/contract/CCHCSYFTVJMTIJGAZ3YNCPFRIKTZE2NCTP7N4IA7Q5QO4T42XCPIFB5D):
- precios en XLM y USDC;
- exponer (0,05 XLM);
- continuar (0,02 XLM: 0,014 para el artista);
- cobrar (0,014 XLM; el saldo quedó en 0).

La cuenta gastó 0,53 XLM en comisiones. La subida no se cobró porque ese código ya estaba en testnet.

**Con `SIMULAR=1`:**
- en testnet, el saldo de la cuenta no cambió;
- en mainnet, se simuló solo la subida, con una cuenta pública cualquiera como origen, sin firmar.

**Corte:** responder algo distinto de `SI` corta el script antes de enviar.

## Qué falta para que la app use mainnet (no está hecho)

- `app/src/config.ts`:
  - `RED` apunta a testnet: RPC, frase, explorador y Horizon. Hay que pasar a los de mainnet y sacar Friendbot, que no existe en mainnet.
  - `XLM_ID` y el emisor de `USDC` también son de testnet.
  - `VITE_CONTRATO_ID` y `VITE_MONEDA_ID` se cambian por variables de entorno.
- `supabase/functions/publicar` y `supabase/functions/retirar` leen la red de pruebas para confirmar los comprobantes.
- El aviso "Red de pruebas de Stellar" de la app.
- Antes de producción, la cuenta de administrador pasa a varias firmas: una cuenta de Stellar que pide 2 de 3 claves, en manos de personas distintas (por ejemplo Facundo, Lucía y alguien de la institución del piloto), cada una en su propio dispositivo. Se hace con `proponer_admin` / `aplicar_admin`, que firma la cuenta nueva. Dos claves en la misma computadora no suman seguridad, por eso se arma recién cuando estén las tres personas.
- En testnet el tesoro está aparte de la cuenta de administración desde el 06/12/2026; en mainnet se despliega así desde el primer día (`TESORO` distinto de `ADMIN`). El flujo `vigilar-propuestas` ya avisa si aparece un cambio propuesto que no estaba anunciado. Con el plazo de aviso de 7 días que usa `mainnet.sh` en la red principal, hay tiempo de sobra para frenarlo.
- `WASM_ESPERADO` es `c3672b04cbc7bde585ca2cc7dcca1161b32ef94e86d54212f1b077c0976d2e4a` (release contrato-7), la versión que corre en testnet desde el 06/12/2026.
- La cuenta que paga las comisiones: en mainnet su clave va en un secreto de la función (no en la base), con saldo para pocos días, y se recarga desde una cuenta que no está en línea. Los topes por día se ajustan con `UMBRAL_TOPE_DIA` y `UMBRAL_TOPE_DIA_CUENTA`.
- `app/vercel.json`: la lista de servidores permitidos (CSP) nombra los de testnet. Se cambian por los de mainnet, uno por uno, y se saca Friendbot.
- El contrato de monedas: `mainnet.sh` despliega hoy el contrato principal. Falta sumarle el despliegue del de monedas y unirlo al principal.
- Ante un incidente: `quitar_moneda` para USDC y XLM corta en el momento toda entrada de plata (huellas, comentarios, apoyos y fondos) sin trabar los cobros ni los retiros. Después se propone el arreglo con su plazo de aviso.
