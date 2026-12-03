# El contrato

Contrato en Soroban (soroban-sdk 30), en `contrato/contracts/umbral/src/lib.rs`. Desplegado en la red de pruebas: [`CBH2I2NE…PDWZ`](https://stellar.expert/explorer/testnet/contract/CBH2I2NESYR44FLP5IH7GW6GKX4OXW3RX7Z37HMCMZMWUT3JPPZLPDWZ).

## Funciones y quién puede llamarlas

| Función | Quién firma | Qué hace |
|---|---|---|
| `dejar_huella` | Quien expone la obra | Expone una obra. El precio va entero a umbral. Si es de alguien que la sala registró al llegar a un encuentro, paga el fondo de la sala. |
| `comentar` | Quien deja la huella | Deja una huella sobre una obra (o sobre otra huella, si admite respuestas). Si la obra es de una sala y la sala invitó a quien la deja, puede pagar el fondo de la sala. Umbral recibe el 20% y el resto queda a nombre del artista que expuso la obra. Durante una muestra aceptada por el artista, umbral sigue en 20%, la sala recibe su parte (hasta 40%) y el artista el resto. |
| `apoyar` | Quien apoya | Apoyo de monto libre: 20% para umbral y el resto para el artista. |
| `cobrar` | El artista | Retira todo su saldo en una moneda. |
| `retirar` | Quien escribió la huella | La marca como retirada. |
| `renovar`, `renovar_saldo`, `renovar_fondo`, `renovar_sala`, `renovar_acuerdo` | Cualquiera | Extienden la vigencia de una huella, de un saldo sin cobrar, de un fondo, de una sala o del acuerdo de un artista con una muestra. |
| `abrir_sala` | El museo | Registra una sala a su nombre. El identificador lo calcula el contrato con la cuenta del museo y una semilla (`id_sala`), así nadie puede ocupar el de otro. Lo devuelve. |
| `patrocinar` | Quien aporta | Carga fondos en una sala. No se devuelven a quien patrocinó. |
| `retirar_fondo` | El museo de la sala | Retira lo que no se usó del fondo. Va al museo. |
| `invitar` | El museo de la sala | Registra a quien llegó al encuentro. El registro se usa una sola vez. |
| `abrir_muestra` | El administrador | Abre la muestra de una sala: fechas (hasta 180 días, con inicio entre 1 día antes y 365 días después de hoy) y parte de la sala (0% a 40%). Una sala no puede tener dos muestras a la vez. |
| `cerrar_muestra` | El museo de la sala o el administrador | Cierra la muestra antes de su fecha. |
| `salir_de_muestra` | El artista | Sale de una muestra que aceptó. Desde ese momento vuelve el reparto de siempre. |
| `aceptar_muestra` | El artista | Acepta el reparto de esa muestra: firma las fechas y la parte de la sala que vio. Sin esta firma, su obra queda afuera. Si se abre otra muestra, aunque empiece el mismo día, tiene que firmar de nuevo. |
| `fijar_precios` | El administrador | Precios por moneda. Valen hacia adelante. Sin plazo de aviso: quien paga está cubierto por `precio_max`. |
| `quitar_moneda` | El administrador | Deja de aceptar una moneda para pagos nuevos. Los saldos y fondos ya guardados se siguen cobrando y retirando. |
| `moderar` | El administrador | Retira una huella por moderación. Queda dicho que fue por moderación. |
| `proponer_parte_autor` / `aplicar_parte_autor` | El administrador | Cambia la parte del artista, en dos pasos. Nunca menos del 30%. Los saldos ya anotados no cambian. |
| `proponer_actualizacion` / `aplicar_actualizacion` | El administrador | Cambia el código del contrato por uno ya subido a la red, en dos pasos, sin perder huellas, saldos ni fondos. |
| `proponer_tesoro` / `aplicar_tesoro` | El administrador | Cambia la cuenta que recibe la parte de umbral, en dos pasos. |
| `proponer_admin` / `aplicar_admin` | Propone el administrador y aplica el nuevo | Pasa el contrato a otra cuenta (por ejemplo, una de varias firmas). Lo firma la cuenta nueva, para no entregarlo a una que nadie controla. Borra las demás propuestas pendientes. |
| `cancelar_propuesta` | El administrador | Cancela una propuesta pendiente. |
| `obtener`, `saldo`, `precios`, `id_de`, `id_sala`, `invitada`, `museo_de`, `muestra`, `acepto_muestra`, `fondo`, `parte_autor`, `tesoro`, `administrador`, `plazo_aviso`, `propuesta` | Nadie (lectura) | Consultas. |

**Quién paga cada huella.** El modelo es que cada persona paga la suya. Se reparte en el mismo pago: umbral recibe el 20% y el resto queda a nombre del artista. El contrato permite que el fondo de una sala pague la huella de quien la sala invitó, pero hoy los fondos de las salas de ejemplo están en 0, así que cada persona paga su huella. Que el museo pague la comisión de la red de cada huella está en la hoja de ruta y hoy no funciona.

**Cambios en dos pasos.** Los cuatro cambios sensibles (parte del artista, código, tesoro y administrador) no se aplican al momento: primero se proponen, y queda publicado qué cambia y desde cuándo. Recién se pueden aplicar cuando pasa el plazo de aviso, que se fija al desplegar (entre 1 hora y 90 días) y se lee con `plazo_aviso`. Una propuesta que no se aplica vence a los 14 días. Cualquiera puede ver la propuesta pendiente con `propuesta`.

Toda acción que cobra lleva `precio_max`: si el precio subió por encima de lo que aceptó quien firma, la acción falla en vez de cobrar de más.

## Almacenamiento y vigencia

- **Instance:** administrador, tesoro, parte del artista, plazo de aviso, propuestas pendientes y precios por moneda.
- **Persistent:** huellas, salas, muestras, acuerdos de artistas, fondos, invitaciones y saldos.
- **Vigencia (TTL):** 120 días. Se renueva sola en cada acción que toca el dato, y cualquiera puede renovar una huella con `renovar`.
- **Qué se guarda de cada huella:** autor, artista que expuso la obra, código del contenido (32 bytes), huella de la que nace, obra con la que empezó la cadena, sala, si la pagó el fondo de una sala por invitación (encuentro en persona), si admite respuestas y si está activa. Si la obra raíz se retira, toda su cadena deja de admitir continuaciones y apoyos. El contenido (textos, fotos, audios) no va a la red.
- **Saldos:** los artistas acumulan su parte y la retiran juntos, para no hacer una transferencia por cada pago.

## Eventos

`Creado`, `HuellaDejada`, `HuellaApoyada`, `HuellaRetirada`, `Cobro`, `SaldoAcreditado`, `SalaAbierta`, `SalaPatrocinada`, `VisitanteInvitado`, `FondoUsado`, `FondoRetirado`, `MuestraAbierta`, `MuestraCerrada`, `MuestraAceptada`, `PreciosFijados`, `MonedaQuitada`, `CambioPropuesto`, `CambioAplicado` y `PropuestaCancelada`.

El servidor usa `HuellaDejada` para confirmar que un comprobante es el de esa huella antes de publicarla.

## Pruebas

110 pruebas automáticas (`cd contrato && cargo test`), 100 del contrato principal y 10 del de los NFT. Las del contrato principal cubren quién puede firmar cada acción, repartos, piso del artista, muestras y firmas, invitaciones y fondos, cobros (incluido un token que rechaza el pago), montos absurdos, precios que suben, unidades que no se pierden, actualizaciones y vigencia. Las del contrato de los NFT corren contra el contrato principal real y cubren que solo se emite en encuentros habilitados, solo lo firma el museo, solo a quien la sala registró, una por persona y encuentro, y que no se transfiere.

## Contrato de los NFT "Estuve ahí"

Segundo contrato en Soroban, en `contrato/contracts/sellos/src/lib.rs`. Desplegado en la red de pruebas: [`CCK4XLJQ…T4AU`](https://stellar.expert/explorer/testnet/contract/CCK4XLJQRXLWW2G3GD3HEOUBUTROXY6LEZLENZZXII4FOXDTSOZYT4AU). Nombre "UMBRAL Estuve ahí", símbolo `ESTUVE`.

Emite una moneda única por persona y por encuentro presencial. Prueba que esa persona estuvo, por eso no se transfiere. No guarda salas ni registros propios: los lee del contrato principal.

| Función | Quién firma | Qué hace |
|---|---|---|
| `habilitar(sala, nombre, tema)` | El administrador de UMBRAL | Convierte una sala del contrato principal en un encuentro, con su nombre y el tema de su moneda (por ejemplo escultura, camara, fosil o pintura). La sala tiene que existir. |
| `emitir(sala, cuenta)` | El museo de la sala | Emite la moneda de quien llegó. Solo si el encuentro está habilitado y la sala registró a esa cuenta en el contrato principal (`invitada`). Una por persona y por encuentro. Devuelve el número de la moneda. |
| `renovar(id)` | Cualquiera | Extiende la vigencia de una moneda y de los datos que la acompañan. |
| `transfer` | Nadie | Siempre falla. |
| `encuentro`, `asistentes`, `encuentros`, `sellos_de`, `sello`, `sello_en`, `total`, `owner_of`, `balance`, `token_uri`, `name`, `symbol`, `umbral`, `admin` | Nadie (lectura) | Consultas. |

**Por qué firman dos.** UMBRAL decide qué encuentros existen, así nadie abre una sala por su cuenta y se emite monedas. El museo es quien está en el encuentro y ve llegar a la persona, así la moneda prueba algo que pasó cara a cara y no solo que UMBRAL lo dijo. En un piloto, UMBRAL puede abrir la sala en nombre del museo y estar en la puerta.

**Qué guarda cada moneda:** la cuenta, la sala, el museo que la emitió y el momento.

## Compilar igual que lo desplegado

El código instalado en la red es `b20adb9a…afbd` (42.593 bytes). El flujo [verificar-contrato](../.github/workflows/verificar-contrato.yml) lo compila de nuevo desde el código fuente con una imagen fija de stellar-cli y da el mismo resultado. Cualquiera puede repetirlo ([corrida pública](https://github.com/jfacundoayala/umbral/actions/runs/46139902038)). `contrato/rust-toolchain.toml` fija Rust 1.100.0 para compilar en local.
