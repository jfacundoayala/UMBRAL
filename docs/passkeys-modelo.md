# Cuentas con passkey: qué modelo usar (semana 1 del Instaward)

**Estado:** propuesta para decidir, 15/12/2026. Todavía no se creó nada en la red: elegir el modelo es el entregable de la semana 1 ("account model chosen"). La versión que funciona va en la semana 2.

## El problema, en simple

Hoy, para dejar una huella, el visitante necesita una billetera de Stellar (Freighter, etc.). En la puerta de un museo casi nadie la tiene. Con una **passkey** la persona crea su cuenta y firma con lo mismo que usa para desbloquear el celular: el dedo, la cara o el PIN. La clave queda adentro del celular y nunca la ve ni la anota.

## Cómo funciona una cuenta con passkey en Stellar

1. **La cuenta es un contrato.** En vez de una cuenta común (dirección G…), la cuenta de la persona es un pequeño contrato (dirección C…) que sabe revisar la firma de su passkey. Stellar puede revisar ese tipo de firma (la curva secp256r1, la que usan las passkeys) desde el Protocolo 21. [Fuente: Stellar, Smart wallets]
2. **Un contrato no puede pagar su propia comisión.** Una cuenta-contrato no puede firmar la transacción entera. Por eso, una "transacción patrocinada" (fee bump), que es lo que usa UMBRAL hoy, **no alcanza**: hace falta un **relayer**. [Fuente: Stellar, Choose a fee sponsorship approach]
3. **Qué hace el relayer:** la persona firma solo la *autorización* de su acción (por ejemplo, "dejo esta huella y pago 5 USDC"). El relayer arma la transacción con su propia cuenta, paga la comisión y la manda. La persona sigue siendo la única que puede autorizar mover su plata. [Misma fuente]

## Opciones comparadas

| Opción | Qué es | A favor | En contra | ¿Sirve? |
|---|---|---|---|---|
| **A. OpenZeppelin Smart Account + Smart Account Kit** | Contrato de cuenta de OpenZeppelin (`stellar-accounts`) y el kit de TypeScript que mantiene Stellar (`stellar/smart-account-kit`). | Es lo que recomienda la documentación de Stellar para reglas y límites. Los contratos de OpenZeppelin tienen una auditoría (versión candidata v0.7.0). Permite "reglas de contexto" y "políticas": por ejemplo, que la passkey solo pueda autorizar acciones en los contratos de UMBRAL o con un límite de gasto. Es lo que prometimos en el plan aprobado. | El kit dice que **no tiene auditoría independiente**, y los contratos publicados por el kit usan revisiones posteriores a la auditada. La v0.8.0 cambió lo que firma la passkey: el kit y el contrato tienen que ser de la misma versión. | **Sí. Recomendada.** |
| **B. Passkey Kit** (`stellar/passkey-kit`) | Kit con su propio contrato de billetera, más simple (un mapa de firmas). | Más simple de entender. | Su repositorio dice que el contrato y los kits **no tienen auditoría independiente**. Sin las reglas y políticas de la opción A. | Posible, pero peor que A. |
| **C. Circle (Wallets / Modular Wallets)** | Billeteras de Circle, la empresa de USDC. | Buena experiencia con passkeys en otras redes. | En la tabla oficial de redes soportadas (consultada el 15/12/2026) **Stellar no aparece**. | **No sirve hoy.** |
| **D. Cuenta común (G…) creada por UMBRAL, con la clave guardada en el navegador** | Seguir con el fee bump de hoy. | No hay que cambiar el servidor. | No es passkey: la clave secreta quedaría en el navegador y se pierde o se roba fácil. No cumple lo prometido. | Solo como plan de emergencia. |
| **E. Embedded Wallets de la Stellar Disbursement Platform** | Billeteras con passkey que crea la plataforma de pagos masivos de Stellar. | Oficial. | Está pensada para recibir pagos masivos, no para una app propia. | No para UMBRAL. |

**Launchtube**, el relayer que usaban los ejemplos viejos de passkeys, está **retirado**; la documentación de Stellar indica usar **OpenZeppelin Relayer**.

## Recomendación

**Opción A: OpenZeppelin Smart Account, con el Smart Account Kit en la web, y OpenZeppelin Relayer (Channels) detrás de una función propia de UMBRAL.**

- Usar la **misma versión** del contrato de cuenta y del kit (la v0.8.0 que el kit indica para cuentas nuevas), y anotar el hash exacto en el informe.
- Ponerle a cada cuenta una **regla** que solo deje usar la passkey en los contratos de UMBRAL (y en el pago de USDC que hace la huella). Así, aunque alguien engañe a la persona para firmar otra cosa, la cuenta no lo autoriza. Esto se prueba en la semana 2.
- No guardar en estas cuentas más plata de la necesaria para la visita mientras el kit no tenga auditoría (lo pide el propio kit).

### ¿Quién paga las comisiones? Dos caminos

El equipo decidió que **las paga UMBRAL**. Con OpenZeppelin Relayer hay dos formas:

1. **Servicio administrado de OpenZeppelin** (`channels.openzeppelin.com`, con dirección para testnet y para la red principal). Según su documentación es gratis, con un límite de "uso justo" por clave que se renueva cada 24 horas. En este caso la comisión la cubre OpenZeppelin, no UMBRAL, y si se pasa el límite deja de mandar hasta el día siguiente.
2. **Relayer propio** (el plugin Channels instalado por UMBRAL). Ahí paga una cuenta de fondos de UMBRAL, y se pueden fijar una comisión máxima por transacción (`MAX_FEE`) y un límite por clave y por período (`FEE_LIMIT`, `FEE_RESET_PERIOD_SECONDS`).

**Propuesta:** en testnet, usar el servicio administrado (no gasta nada y alcanza para la prueba cerrada). Para la red principal, decidirlo con números reales. En los dos casos, **la clave del relayer vive solo en el servidor** (función de Supabase), nunca en la web.

## El relayer que paga UMBRAL: cómo no perder plata

El relayer no tiene que confiar en la web. Antes de mandar cualquier cosa, una función de UMBRAL (`supabase/functions/relayer-passkeys`) revisa el pedido. El prototipo de esas reglas ya está escrito y probado en esta rama: `supabase/functions/relayer-passkeys/reglas.ts`, con 12 pruebas en `app/src/pruebas/relayer-passkeys.test.ts`.

| Riesgo (lo que intentaría alguien) | Freno |
|---|---|
| Usar el relayer para pagar acciones que no son de la visita (mover tokens, otros contratos) | **Lista cerrada**: solo `comentar` y `comentar_con_monto` del contrato UMBRAL y la creación de cuentas con la fábrica aprobada. Lo demás se rechaza. |
| Hacer que la cuenta del relayer "autorice" algo (autorización de la cuenta que envía) | Se rechaza cualquier autorización que no sea de una dirección (la cuenta de la persona). |
| Que la firma esconda otra cosa adentro (un pago a otro lado) | Lo autorizado tiene que ser exactamente la acción mandada, y adentro solo se acepta `transfer` de las monedas aceptadas (USDC). |
| Que pague alguien que no es el autor | Quien firma tiene que ser el autor de la huella. |
| Crear miles de cuentas (cada una cuesta comisión y espacio en la red) | Es el abuso más barato, porque crear una cuenta no le cuesta nada al atacante. Límite de cuentas por conexión (IP) y por día, y la propuesta de **crear la cuenta solo con un código de la puerta** (un QR nuevo que muestra el museo y cambia seguido; hoy no existe: el QR de `codigo-encuentro.ts` es el del visitante) o con una invitación. |
| Dejar muchas huellas para gastarnos comisiones | Cada huella le cuesta al atacante **5 USDC o más**, mucho más que la comisión que paga UMBRAL. Igual hay límites por cuenta y por conexión. |
| Mandar acciones que la red va a rechazar (igual se cobra la comisión) | Simular antes de mandar (Channels simula en el modo `func + auth`); repetir los controles de recursos que ya tiene `patrocinar` (`revisarRecursos`) si se usa el modo `xdr`. |
| Repetir una firma vieja | La red no deja usar dos veces la misma autorización (cada una tiene su número único, `nonce`). |
| Que se filtre la clave del relayer | Solo en los secretos del servidor; se puede cambiar sin tocar la web. Con el servicio administrado, una clave filtrada gasta el cupo de uso justo, no plata. |
| Un error o un ataque que siga gastando | **Freno general** (`pausado`) que corta todo sin desplegar, **gasto máximo por día** en XLM y aviso cuando la cuenta de fondos baja de un mínimo. Saldo chico en la cuenta de fondos, recargado desde una cuenta que no está en línea (como ya dice `docs/mainnet.md`). |
| Que un tope frene una huella grande (100 USDC o más) | **Ningún tope mira el monto.** Los topes son sobre la comisión de la red, la cantidad de pedidos y el gasto del día. Las pruebas lo cubren (huellas de 5, 100 y 1.000.000 USDC pasan). |

### Medición de la comisión con montos grandes

Para ver si una huella grande cuesta más comisión, se simuló (solo lectura, sin mandar nada) `apoyar` en el contrato publicado de testnet con 5, 100 y 10.000 USDC. **La comisión de recursos dio exactamente igual en los tres casos: 81.085.373 stroops.** Confirma lo esperado: la comisión depende del trabajo de la red, no de cuánta plata se mueve.

Ojo: ese número (unos 8,1 XLM) es el máximo que pide la simulación con la cuenta emisora de USDC como pagadora, y es mucho más alto que lo que pagaron las huellas reales (0,30 a 0,38 XLM según `docs/contrato.md`). **No pudimos confirmar por qué**; puede ser la parte reembolsable del alquiler de datos o algo propio de la cuenta emisora. Hay que medirlo en la semana 2 con una cuenta con passkey, con `comentar_con_monto` en los contratos nuevos, antes de fijar la comisión máxima. El script usado está en `/workspace/umbral-semana1/medir-comision.mjs` (fuera del repo).

## Qué hay que cambiar en UMBRAL para aceptar cuentas C…

Hoy varias partes solo aceptan cuentas G…:

- **Base de datos:** `supabase/esquema.sql` líneas 39, 40 y 82 (`autor`, `artista` y `cuenta` exigen `^G…`).
- **Favoritos:** `supabase/functions/favoritos/index.ts` línea 41 y la firma de mensajes de `acciones.ts` (una cuenta-contrato no firma mensajes como una G…; hay que pensar otra forma).
- **Web:** `app/src/base.ts` (líneas 77, 89, 98), `app/src/comun.ts` (línea 91) y `app/src/codigo-encuentro.ts` (línea 3) filtran por `^G…`.
- **Relayer actual:** `supabase/functions/patrocinar/revisar.ts` exige que quien envía sea una G…; las cuentas con passkey van por la ruta nueva.
- **Billetera en la web:** sumar la passkey como otra forma de firmar al lado de Stellar Wallets Kit (`billetera.ts`), sin tocar el flujo de quienes ya usan billetera.
- **Contratos:** `comentar`, `comentar_con_monto` y `emitir` reciben `Address`, que acepta cuentas C… sin cambios.

## Preguntas abiertas para el equipo

1. **¿La moneda de la puerta la firma el visitante?** El plan dice que el visitante firma con la passkey "recibir la moneda en la puerta", pero hoy `emitir` del contrato de monedas lo firma el **museo**, no el visitante. ¿Se cambia el contrato, o en la puerta el visitante solo crea su cuenta y el museo emite?
2. **¿De dónde saca USDC el visitante?** Una cuenta con passkey arranca vacía. En testnet se puede cargar USDC de prueba; para la red principal hace falta una forma de comprar (o que pague el fondo del museo los primeros 5).
3. **¿Servicio administrado o relayer propio?** (ver arriba).
4. **¿Cómo se recupera una cuenta si se pierde el celular?** Con la opción A se puede sumar una segunda firma (otro dispositivo o una clave de respaldo). Hay que decidir cuál.
5. **Creación de cuentas:** ¿solo con el código de la puerta del museo, o abierta con límites?

## Qué NO se pudo verificar

- La auditoría de OpenZeppelin (v0.7.0) no se leyó entera; solo se sabe su alcance por lo que dice el kit.
- Las direcciones de los contratos de cuenta, verificador WebAuthn y fábrica que publica el kit para testnet no se revisaron una por una.
- Que una cuenta-contrato pueda tener USDC sin "trustline" se basa en cómo funciona el contrato de activos de Stellar (SAC); confirmarlo en la documentación oficial antes de construir.
- El valor real de la comisión (ver medición arriba).
- No se probó WebAuthn en un celular: un prototipo de registro real necesita crear una cuenta en testnet (una transacción), y eso queda para cuando lo autoricen.

## Fuentes (consultadas el 15/12/2026)

- Stellar Developer Docs — Smart wallets: https://developers.stellar.org/docs/build/guides/contract-accounts/smart-wallets
- Stellar Developer Docs — Choose a fee sponsorship approach: https://developers.stellar.org/docs/build/guides/transactions/fee-sponsorship
- OpenZeppelin — Smart Accounts (Stellar): https://docs.openzeppelin.com/stellar-contracts/accounts/smart-account
- OpenZeppelin — Authorization Flow: https://docs.openzeppelin.com/stellar-contracts/accounts/authorization-flow
- OpenZeppelin Relayer — Channels plugin: https://docs.openzeppelin.com/relayer/plugins/channels
- OpenZeppelin Relayer — Stellar Channels Guide (servicio administrado): https://docs.openzeppelin.com/relayer/guides/stellar-channels-guide
- Smart Account Kit (Stellar): https://github.com/stellar/smart-account-kit
- Passkey Kit (Stellar): https://github.com/stellar/passkey-kit
- Circle — Supported blockchains: https://developers.circle.com/wallets/supported-blockchains
- Launchtube (archivado): https://github.com/stellar/launchtube
