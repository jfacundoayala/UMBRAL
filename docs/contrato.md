# El contrato

Contrato en Soroban (soroban-sdk 30), en `contrato/contracts/umbral/src/lib.rs`. Desplegado en la red de pruebas: [`CDYPDVAV…HK72`](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72).

## Funciones y quién puede llamarlas

| Función | Quién firma | Qué hace |
|---|---|---|
| `dejar_huella` | Quien expone la obra | Expone una obra. En un UMBRAL ABIERTO presencial es gratis para el museo y para los artistas que firmaron su muestra (ver `expone_gratis`). Fuera de eso, es decir en la web, el precio va entero a umbral. Si es de alguien que la sala registró al llegar a un encuentro, paga el fondo de la sala. |
| `comentar` | Quien deja la huella | Deja una huella sobre una obra (o sobre otra huella, si admite respuestas). Si la obra es de una sala y la sala invitó a quien la deja, puede pagar el fondo de la sala. Fuera de una muestra, la parte del artista (`parte_autor`, 65% desde el 05/12/2026) queda a su nombre y el resto va a UMBRAL. Durante una muestra aceptada por el artista, umbral recibe el 30%, la sala su parte y el artista el resto, nunca menos del 30%. |
| `apoyar` | Quien apoya | Apoyo de monto libre, repartido igual que una huella fuera de una exposición (65% para el artista y 35% para UMBRAL). |
| `cobrar` | El artista | Retira todo su saldo en una moneda. |
| `retirar` | Quien escribió la huella | La marca como retirada. |
| `renovar`, `renovar_saldo`, `renovar_fondo`, `renovar_sala`, `renovar_acuerdo` | Cualquiera | Extienden la vigencia de una huella, de un saldo sin cobrar, de un fondo, de una sala o del acuerdo de un artista con una muestra. |
| `abrir_sala` | El museo | Registra una sala a su nombre. El identificador lo calcula el contrato con la cuenta del museo y una semilla (`id_sala`), así nadie puede ocupar el de otro. Lo devuelve. |
| `patrocinar` | Quien aporta | Carga fondos en una sala. No se devuelven a quien patrocinó. En la práctica el fondo es del museo: puede retirarlo o registrarse a sí mismo, así que quien aporta le está donando al museo. |
| `retirar_fondo` | El museo de la sala | Retira lo que no se usó del fondo. Va al museo. |
| `fijar_tope_fondo` | El museo de la sala | Fija lo máximo que su fondo paga por una huella o una continuación. Cuando el museo carga el fondo, el tope queda en los precios de ese momento; si un precio sube después, el fondo deja de pagar hasta que el museo lo acepte. Con tope 0 el fondo queda en pausa (desde contrato-8). `tope_fondo` lo lee cualquiera. |
| `registrar_llegada` | El museo de la sala | Registra a quien llegó al encuentro y escaneó su QR en la entrada (antes se llamaba `invitar`). El registro se usa una sola vez. |
| `abrir_muestra` | El administrador | Abre la muestra de una sala: fechas (hasta 180 días, con inicio entre 1 día antes y 365 días después de hoy) y parte de la sala (0% a 40%). Una sala no puede tener dos muestras a la vez. |
| `cerrar_muestra` | El museo de la sala o el administrador | Cierra la muestra antes de su fecha. |
| `salir_de_muestra` | El artista | Sale de una muestra que aceptó. Desde ese momento vuelve el reparto de siempre. |
| `aprobar_artista` | El museo de la sala | Aprueba a un artista para sumarse a las muestras de su sala. Sin esa aprobación, nadie entra a una exposición que el museo no eligió (desde contrato-7). |
| `aceptar_muestra` | El artista | Acepta el reparto de esa muestra: firma las fechas y la parte de la sala que vio. Sin esta firma, su obra queda afuera. Si se abre otra muestra, aunque empiece el mismo día, tiene que firmar de nuevo. Desde contrato-7 el museo tiene que haberlo aprobado antes (el museo mismo no lo necesita). |
| `fijar_precios` | El administrador | Precios por moneda. Valen hacia adelante. Sin plazo de aviso: quien paga está cubierto por `precio_max`. |
| `quitar_moneda` | El administrador | Deja de aceptar una moneda para pagos nuevos. Los saldos y fondos ya guardados se siguen cobrando y retirando. |
| `moderar` | El administrador | Retira una huella por moderación. Queda dicho que fue por moderación. |
| `proponer_parte_autor` / `aplicar_parte_autor` | El administrador | Cambia la parte del artista, en dos pasos. Nunca menos del 30%. Los saldos ya anotados no cambian. |
| `proponer_actualizacion` / `aplicar_actualizacion` | El administrador | Cambia el código del contrato por uno ya subido a la red, en dos pasos, sin perder huellas, saldos ni fondos. |
| `proponer_tesoro` / `aplicar_tesoro` | El administrador | Cambia la cuenta que recibe la parte de umbral, en dos pasos. |
| `proponer_admin` / `aplicar_admin` | Propone el administrador y aplica el nuevo | Pasa el contrato a otra cuenta (por ejemplo, una de varias firmas). Lo firma la cuenta nueva, para no entregarlo a una que nadie controla. Borra las demás propuestas pendientes. |
| `cancelar_propuesta` | El administrador | Cancela una propuesta pendiente. |
| `obtener`, `saldo`, `precios`, `id_de`, `id_sala`, `invitada`, `expone_gratis`, `museo_de`, `muestra`, `acepto_muestra`, `aprobado`, `fondo`, `parte_autor`, `tesoro`, `administrador`, `plazo_aviso`, `propuesta` | Nadie (lectura) | Consultas. |

**Quién paga cada huella.** El modelo es que cada persona paga la suya. Se reparte en el mismo pago: fuera de una exposición, la parte del artista que rige (`parte_autor`, 65% desde el 05/12/2026) queda a su nombre y el resto va a UMBRAL; en una exposición, además cobra la sala. El contrato permite que el fondo de una sala pague la huella de quien la sala invitó, pero hoy los fondos de las salas de ejemplo están en 0, así que cada persona paga su huella. La comisión de la red la paga UMBRAL: es de centavos (una huella pagó de 0,30 a 0,38 XLM en la red de pruebas, unos 4 centavos de dólar). Desde el 05/12/2026 la paga de verdad: la persona firma su acción y la función del servidor `patrocinar` (supabase/functions/patrocinar, distinta de la función `patrocinar` del contrato, que carga el fondo de una sala) la envuelve en una transacción patrocinada (fee bump) de una cuenta de UMBRAL, que es la que paga la comisión. Solo patrocina acciones de los contratos de UMBRAL, con un tope de 2 XLM por operación y límites por persona y por minuto, y antes la simula para no pagar por algo que la red va a rechazar. Primera huella así: [6dd0d011…](https://stellar.expert/explorer/testnet/tx/6dd0d0117b582b9e314c047352f97c0f9ca0dfc927a43d023496538c196ef9ae), comisión de 0,20 XLM a cargo de UMBRAL. La cuenta de la persona todavía tiene que existir en la red; eso lo resuelve la entrada con passkeys.

**Cambios en dos pasos.** Los cuatro cambios sensibles (parte del artista, código, tesoro y administrador) no se aplican al momento: primero se proponen, y queda publicado qué cambia y desde cuándo. Recién se pueden aplicar cuando pasa el plazo de aviso, que se fija al desplegar (entre 1 hora y 90 días) y se lee con `plazo_aviso`. Una propuesta que no se aplica vence a los 14 días. Cualquiera puede ver la propuesta pendiente con `propuesta`.

Toda acción que cobra lleva `precio_max`: si el precio subió por encima de lo que aceptó quien firma, la acción falla en vez de cobrar de más.

## Almacenamiento y vigencia

- **Instance:** administrador, tesoro, parte del artista, plazo de aviso, propuestas pendientes y precios por moneda.
- **Persistent:** huellas, salas, muestras, acuerdos de artistas, fondos, invitaciones y saldos.
- **Vigencia (TTL):** 120 días. Se renueva sola en cada acción que toca el dato, y cualquiera puede renovar una huella con `renovar`.
- **Qué se guarda de cada huella:** autor, artista que expuso la obra, código del contenido (32 bytes), huella de la que nace, obra con la que empezó la cadena, sala, si la pagó el fondo de una sala por invitación (encuentro en persona), si admite respuestas y si está activa. Si la obra raíz se retira, toda su cadena deja de admitir continuaciones y apoyos. El contenido (textos, fotos, audios) no va a la red.
- **Saldos:** los artistas acumulan su parte y la retiran juntos, para no hacer una transferencia por cada pago.

## Eventos

`Creado`, `HuellaDejada`, `HuellaApoyada`, `HuellaRetirada`, `Cobro`, `SaldoAcreditado`, `SalaAbierta`, `SalaPatrocinada`, `VisitanteInvitado`, `FondoUsado`, `FondoRetirado`, `TopeFondoFijado`, `MuestraAbierta`, `MuestraCerrada`, `ArtistaAprobado`, `MuestraAceptada`, `MuestraAbandonada`, `PreciosFijados`, `MonedaQuitada`, `CambioPropuesto`, `CambioAplicado` y `PropuestaCancelada`.

El servidor usa `HuellaDejada` para confirmar que un comprobante es el de esa huella antes de publicarla.

## Pruebas

128 pruebas automáticas (`cd contrato && cargo test`), 110 del contrato principal y 18 del de los NFT. Las del contrato principal cubren quién puede firmar cada acción, repartos, piso del artista, muestras y firmas, invitaciones y fondos, cobros (incluido un token que rechaza el pago), montos absurdos, precios que suben, unidades que no se pierden, actualizaciones y vigencia. Las del contrato de los NFT corren contra el contrato principal real y cubren que solo se emite en encuentros habilitados y en fecha, solo lo firma el museo, solo a quien la sala registró, una por persona y encuentro, que no se transfiere ni se aprueba a terceros, y que el cambio de administrador o de código espera el plazo de aviso.

## Contrato de los NFT "Estuve ahí"

Segundo contrato en Soroban, en `contrato/contracts/sellos/src/lib.rs`. Desplegado en la red de pruebas: [`CBHTT5RS…ZIGB`](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB). Nombre "UMBRAL Estuve ahí", símbolo `ESTUVE`.

Emite una moneda única por persona y por encuentro presencial. Prueba que esa persona estuvo, por eso no se transfiere. No guarda salas ni registros propios: los lee del contrato principal.

| Función | Quién firma | Qué hace |
|---|---|---|
| `habilitar(sala, nombre, tema, desde, hasta)` | El administrador de UMBRAL | Convierte una sala del contrato principal en un encuentro, con su nombre, el tema de su moneda (por ejemplo escultura, camara, fosil o pintura) y las fechas en que se entrega (hasta 366 días). La sala tiene que existir. Cuando ya entregó monedas, se pueden cambiar las fechas pero no el nombre ni el tema. |
| `emitir(sala, cuenta)` | El museo de la sala | Emite la moneda de quien llegó. Solo si el encuentro está habilitado, está en fecha y la sala registró a esa cuenta en el contrato principal (`registrada`, vale aunque ya haya usado la invitación). Una por persona y por encuentro. Devuelve el número de la moneda. |
| `renovar(id)` | Cualquiera | Extiende la vigencia de una moneda y de los datos que la acompañan. |
| `proponer_admin`, `aplicar_admin`, `proponer_actualizacion`, `aplicar_actualizacion`, `cancelar_propuestas` | El administrador (y el admin nuevo al aplicar) | Cambiar de administrador o de código en dos pasos: se propone, se espera el plazo de aviso del contrato principal y recién ahí se aplica. Una propuesta vence a los 14 días. |
| `fijar_uri_base` | El administrador | Cambia la dirección de donde billeteras y exploradores leen los datos de cada moneda (`token_uri` = esa dirección + número). |
| `transfer`, `transfer_from`, `approve`, `approve_for_all` | Nadie | Siempre fallan. |
| `encuentro`, `asistentes`, `cantidad_encuentros`, `encuentros(desde, cuantos)`, `sellos_de`, `sello`, `sello_en`, `total`, `owner_of`, `balance`, `token_uri`, `name`, `symbol`, `umbral`, `admin` | Nadie (lectura) | Consultas. |

**Por qué firman dos.** UMBRAL decide qué encuentros existen, así nadie abre una sala por su cuenta y se emite monedas. El museo es quien está en el encuentro y ve llegar a la persona, así la moneda prueba algo que pasó cara a cara y no solo que UMBRAL lo dijo. En un piloto, UMBRAL puede abrir la sala en nombre del museo y estar en la puerta.

**Qué guarda cada moneda:** la cuenta, la sala, el museo que la emitió y el momento.

## Compilar igual que lo desplegado

Del 03/12 al 05/12/2026, el código instalado en la red fue `74ed4a83…6019` (contrato principal) y `4ee2074b…e552` (monedas), compilados con `stellar contract build --locked` en la imagen fija de stellar-cli 30.0.1 con Rust 1.99.1. La versión anterior (`b20adb9a…afbd`) quedó verificada byte a byte en una [corrida pública](https://github.com/jfacundoayala/umbral/actions/runs/46139902038) del flujo [verificar-contrato](../.github/workflows/verificar-contrato.yml). 
**Versión verificable de este código.** El mismo código del commit `fb1818f`, compilado en la misma imagen y con los datos de origen que pide SEP-58 (`source_uri`, `source_sha256`, `bldimg` y `bldopt`), da `cdd91916…c49d` (contrato principal) y `270ea613…4668` (monedas). El código fuente está en el [release contrato-5](https://github.com/jfacundoayala/umbral/releases/tag/contrato-5) (sha256 `db54ce07a0d42759e0fd880277a8d219990913d68f8ff5c07f2ca9fad98e457f`). Los dos se verificaron en local con `stellar contract verify`. El cambio de código se propuso el 03/12 en los dos contratos ([principal](https://stellar.expert/explorer/testnet/tx/3f21c5e50b5cc750feaaa0fe0c7b5f0024b61d58120552d2417a035ffd46872b), [monedas](https://stellar.expert/explorer/testnet/tx/f45c5fe438ce62e54a8ba910301fcbbb047144293d5ea768902ee461b25fa8fb)) y se aplica desde el 04/12 a las 22:51 UTC, cuando pasa el plazo de aviso. Después se corre el flujo de verificación sobre los dos ids.

**Contrato-6 (aportes 65/35).** El 04/12 la propuesta de código del contrato principal se reemplazó por una nueva: los aportes voluntarios se reparten igual que una huella fuera de una exposición (la parte del artista que rige, `ParteAutor`), en vez de un 80/20 fijo. Código en el [release contrato-6](https://github.com/jfacundoayala/umbral/releases/tag/contrato-6) (sha256 `bca8a7478eb84099f969a15ac132735a812510872b3383f44e522e601ec47069`), wasm `f691ffc6…5444`, [propuesta](https://stellar.expert/explorer/testnet/tx/a8532728255a650c4bf9c872271a16cc405386fbe48500fa05498e8fc207dc92), aplicable desde el 05/12 a las 06:12 UTC. Ese mismo día se aplica la parte del artista de 65% ([propuesta](https://stellar.expert/explorer/testnet/tx/d8f79a75baeced0b599df6abc0cf54d052bf8cb03b6453c1c11f4758c8e79d6d)). El contrato de monedas sigue con la propuesta de contrato-5.

**Aplicado el 05/12/2026.** El contrato de monedas tiene instalado el código de contrato-5 ([tx 6cafae37…](https://stellar.expert/explorer/testnet/tx/6cafae37872156b2becc50af23dde6e645c0d3e131f8cc5aa371f0ce6350e4be)) y el contrato principal el de contrato-6 ([tx 439c3c5f…](https://stellar.expert/explorer/testnet/tx/439c3c5f5af493f6339817dd5d756bafda9cc5ab5e42b9bc670fe03ab6e23e8c)). En los dos, `stellar contract info meta` muestra el `source_uri` de su release. Desde ese día, fuera de una exposición el artista recibe el 65% y UMBRAL el 35% ([tx 30c18e86…](https://stellar.expert/explorer/testnet/tx/30c18e8640e18b21ffed15835d39499504fa26ac0cf55439daf63e4c22efdd9b); `parte_autor` devuelve 6500). **Verificación pública:** las dos versiones dieron "Verified" byte a byte en el flujo [verificar-contrato](../.github/workflows/verificar-contrato.yml): monedas `270ea613…4668` en la [corrida 47490905747](https://github.com/jfacundoayala/umbral/actions/runs/47490905747) y contrato UMBRAL `f691ffc6…5444` en la [corrida 47490913028](https://github.com/jfacundoayala/umbral/actions/runs/47490913028).

**Contrato-7: el museo elige quién entra a su exposición.** Hasta contrato-6, cualquier artista podía aceptar la muestra de una sala y quedarse con el reparto 35/35/30 sin que el museo lo eligiera. Contrato-7 suma `aprobar_artista`: el museo aprueba a cada artista y recién entonces ese artista puede aceptar la muestra. Código en el [release contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7) (commit 63f91f4, sha256 `f687b8407e479123f9349c485a58eccb896cde54aa93cbf2ffed6d0d20066c0a`), wasm `c3672b04…2e4a` compilado con la imagen fijada y verificado en local. Subido en la tx [b9d32f2a…](https://stellar.expert/explorer/testnet/tx/b9d32f2a3c0ea4de99de1009220a9b7ef053fce6dc1ab3c33967c4c2ae745bdc) y propuesto en la [12e1059d…](https://stellar.expert/explorer/testnet/tx/12e1059db19e0dcb43d9d5e18f00dbd5b9b13af9c089444a641850b3baf38c17), aplicable desde el 06/12/2026 a las 09:02 UTC. 124 pruebas del contrato pasan, tres de ellas nuevas para este caso.

**Tesoro aparte.** La parte de UMBRAL deja de llegar a la cuenta de administración: pasa a una cuenta propia, `GCZZ…NQHY`, que solo cobra y no puede cambiar nada del contrato ([propuesta 57a897ed…](https://stellar.expert/explorer/testnet/tx/57a897eda83acb70e56bc9dd458c0af9bad8f5554096c86e2e4a7906f495752b), aplicable el mismo 06/12). Así, quien tenga la clave de administración no toca la plata ya cobrada, y quien tenga la del tesoro no toca el contrato.

**Aplicado el 06/12/2026.** El contrato principal tiene instalado el código de contrato-7 ([tx 3325c6b7…](https://stellar.expert/explorer/testnet/tx/3325c6b72c249b5384dd13be72294cf7b1c715e6dce9973e309781e7d0eba67c)): el wasm que devuelve la red da sha256 `c3672b04cbc7bde585ca2cc7dcca1161b32ef94e86d54212f1b077c0976d2e4a` (44.649 bytes) y `stellar contract info meta` muestra el `source_uri` del release. La parte de UMBRAL ya llega al tesoro aparte ([tx 54d37531…](https://stellar.expert/explorer/testnet/tx/54d37531de22c56c77d111b99a0b724090f0276af7f6034da1ce556fb4184a7b); `tesoro` devuelve `GCZZ…NQHY`). **Verificación pública:** el flujo verificar-contrato recompiló el release y dio "Verified" byte a byte (44.649 bytes, `c3672b04…2e4a`) en la [corrida 47659931068](https://github.com/jfacundoayala/umbral/actions/runs/47659931068).

**Contrato-8: el fondo de una sala solo paga precios que el museo vio.** Hasta contrato-7, el fondo pagaba la huella de un invitado al precio vigente, fuera cual fuera. Contrato-8 suma un tope por sala y por moneda que decide el museo (`fijar_tope_fondo`): se fija solo cuando el museo carga el fondo y, si un precio sube después, el fondo espera a que el museo lo acepte. Código en el [release contrato-8](https://github.com/jfacundoayala/umbral/releases/tag/contrato-8) (commit 797ae40, sha256 `fdf00fa9cfb0258a34719c91aa5592faeb3b298f2dcf8e4d19b5149d9c24f62f`), wasm `9053e1f4…ddc2` (46.268 bytes) compilado con la imagen fijada. Subido en la tx [0509fb20…](https://stellar.expert/explorer/testnet/tx/0509fb20f8fad85d7888e23e2ecea27c1f8be6753bbcd15e69d127939377ef90) y propuesto en la [d91e9340…](https://stellar.expert/explorer/testnet/tx/d91e9340ebefb15355a8e246e5bef3990d5add166e23c32d9e55666f485be047) el 06/12/2026, aplicable desde el 07/12/2026 a las 19:39 UTC. **Verificación pública:** el flujo verificar-contrato recompiló el release y dio "Verified" byte a byte en la [corrida 47691627870](https://github.com/jfacundoayala/umbral/actions/runs/47691627870). 128 pruebas del contrato pasan, cuatro de ellas nuevas para este caso.

**Vigilancia de propuestas.** El flujo [vigilar-propuestas](../.github/workflows/vigilar-propuestas.yml) lee cada 6 horas las propuestas pendientes del contrato principal en la red. Si aparece una que no está anunciada en este documento, abre un aviso en el repo. Como todo cambio sensible espera 24 horas, hay un día entero para reaccionar si la clave de administración se usara sin permiso.

 `contrato/rust-toolchain.toml` fija Rust 1.100.0 para compilar en local.
