# UMBRAL, el proyecto completo

**El museo que le paga a sus artistas.** Cada persona que se emociona frente a una obra deja unas palabras y 5 dólares. En el mismo pago, el artista, el museo y UMBRAL cobran su parte en Stellar, sin intermediarios y con comprobante público.

| | |
|---|---|
| Demo en vivo | [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app) |
| Recorrido en 2 minutos | [umbralmuseo.vercel.app/recorrido](https://umbralmuseo.vercel.app/recorrido) |
| Contrato UMBRAL | [`CDYPDVAV…HK72`](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72) (Soroban, testnet) |
| Contrato de las monedas "Estuve ahí" | [`CBHTT5RS…ZIGB`](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB) (Soroban, testnet) |
| Código | [github.com/jfacundoayala/umbral](https://github.com/jfacundoayala/umbral), licencia MIT |
| Hackathon | Sin Coordenada · FLAT 2026 (BAF × Stellar) · Eje I, Arte, cruzado con memoria y territorio |

---

## 1. El problema

- **Los artistas no viven de su obra.** Al 58% de los artistas visuales de Argentina no le alcanza lo que gana con su arte ([AVAA](https://artishockrevista.com/2021/01/11/avaa-avances-y-proyectos-para-el-2021)).
- **Los museos abren gratis y no se quedan con nada.** En la encuesta de ICOM de 2020, el 82,6% de los museos esperaba recortar programas y el 12,8% temía cerrar para siempre ([ICOM](https://icom.museum/en/?p=38553)).
- **El público se emociona y se va.** No tiene una forma simple de devolverle algo a quien hizo la obra.

**El caso que tomamos de ejemplo.** Resistencia, Chaco, es la Capital Nacional de las Esculturas ([Ley 26.157](https://servicios.infoleg.gob.ar/infolegInternet/anexos/120000-124999/121593/norma.htm)): más de 600 esculturas en la calle cuyos autores cobraron una sola vez. Su Bienal reunió a [más de 1,6 millones de personas en 2026](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/). Si el 1% dejara una huella, serían 80.000 dólares: 28.000 para los escultores y 28.000 para la Bienal, repartidos solos y en el momento. Detalle y fuentes en [bienal-en-numeros.md](bienal-en-numeros.md).

## 2. La solución

UMBRAL se ofrece a instituciones: museos, galerías y la Bienal. La institución arma una exposición presencial y abierta, el **UMBRAL ABIERTO**. Lo presencial es el centro y la web es la vidriera, donde quien no puede ir también participa.

| Quién | Qué hace en UMBRAL | Qué gana |
|---|---|---|
| **El museo o la galería** | Abre su sala, arma la exposición y recibe al público en el encuentro | El 35% de cada huella dejada en su exposición, y la cuenta de cuántas personas recibieron su moneda en la puerta |
| **El artista** | Expone su obra y cobra cuando quiere | El 35% de cada huella en una exposición, o el 65% fuera de una. El contrato nunca lo deja por debajo del 30% |
| **El público** | Entra gratis, recibe su moneda "Estuve ahí" y deja una huella frente a la obra que lo movió | Su nombre queda junto a la obra, y la moneda es la constancia de que estuvo ahí |
| **UMBRAL** | Habilita cada encuentro y mantiene la plataforma | El 30% de cada huella en una exposición. Sin suscripciones ni publicidad |

**La huella.** Unas palabras (texto, foto o audio) y un pago de 5 USDC. El contrato reparte el pago en la misma transacción y lo deja anotado a nombre de cada parte. El contenido queda en la base de datos; a la red va solo su código, que prueba que nadie lo cambió.

**La moneda "Estuve ahí".** Un NFT gratis, uno por persona y por exposición, que no se vende ni se transfiere. Solo la entrega la sala, cara a cara, en el encuentro. Cada exposición tiene su moneda propia, dibujada para ese lugar.

## 3. Cómo funciona, paso a paso

El circuito completo ya corrió en la red de pruebas, y cada paso tiene su comprobante público:

| Paso | Qué pasa | Comprobante |
|---|---|---|
| 1. Se abre una exposición | El museo abre su sala y UMBRAL habilita el encuentro en el contrato de las monedas | [`2771629a…`](https://stellar.expert/explorer/testnet/tx/2771629a365a0afa120431d5d1bc885609632a9b0044f0452d20d17391684403) |
| 2. La sala entrega la moneda | Quien llega muestra un QR; la sala lo registra y le entrega su moneda Nº 1 | [`d33618b0…`](https://stellar.expert/explorer/testnet/tx/d33618b0f465f7a5030af7ac84d01293af80a6cf509de35ff8c38048748cb0ae) |
| 3. Una huella pagada y repartida | La persona deja su huella; el contrato cobra y reparte en el mismo pago | [`c86ca354…`](https://stellar.expert/explorer/testnet/tx/c86ca354db1c63b2bce7e77b50aadb1d32740ece669c59216bbf3ef097e8af57) |
| 4. El artista cobra | El artista retira todo su saldo con una firma | [`eb193725…`](https://stellar.expert/explorer/testnet/tx/eb193725dfba15fbd1c13abc77c6233a4ba9afd590d9f8bae96356dd2c3836ef) |

**Una exposición completa, con el reparto 35/35/30.** El 05/12/2026 corrió entera en el contrato actual:

| Paso | Qué pasa | Comprobante |
|---|---|---|
| El museo abre su sala | La sala queda a nombre de la cuenta del museo | [`6845273a…`](https://stellar.expert/explorer/testnet/tx/6845273a101dd3a0e9811524f3e2424c2db34bdb68e9ce13ce2cc24efcd23c7c) |
| UMBRAL abre la exposición | 30 días, con 35% para la sala | [`614f8a19…`](https://stellar.expert/explorer/testnet/tx/614f8a199bb47befc397686356c474fb605f82ae4a83a5cee5e414679c772307) |
| El artista acepta | Firma viendo las fechas y el porcentaje | [`0b4cc284…`](https://stellar.expert/explorer/testnet/tx/0b4cc2849c8f56b41b00ed7bded6c481b51cebb7c2bc54cfe8c1a831056f217a) |
| El artista expone su obra en la sala | | [`bc100a34…`](https://stellar.expert/explorer/testnet/tx/bc100a34b0cf07d2511d9447fd8c6c47b0b4b040e1e7f99b00e6ff235e4b7706) |
| Una huella de 50 XLM | 17,5 al museo, 17,5 al artista y 15 a UMBRAL, en el mismo pago | [`a890895a…`](https://stellar.expert/explorer/testnet/tx/a890895a31404dbdbafe3e9efcd2e178347096e165a73ab0d599c1378a15d833) |
| El museo cobra | Retira sus 17,5 XLM | [`7d27a29e…`](https://stellar.expert/explorer/testnet/tx/7d27a29e1f8135cc611f15b906b6f9d5dec28e0389b357c008bc7ae1f6dad769) |
| El artista cobra | Retira sus 17,5 XLM | [`faad68eb…`](https://stellar.expert/explorer/testnet/tx/faad68eba5ce00cae9db74b1da5feee958a45945a7f7840cdb34e2323b6a6429) |

Guía enlace por enlace en [stellar-expert.md](stellar-expert.md) y todas las transacciones en [txs.md](txs.md).

## 4. Arquitectura

### Las piezas

```mermaid
flowchart LR
  P["Persona<br/>(celular o compu)"] --> W["Web UMBRAL<br/>React + Vite + TypeScript"]
  W -- "ingreso y firma" --> K["Stellar Wallets Kit<br/>(Albedo, xBull, Lobstr…)"]
  W -- "simular y enviar" --> R["Stellar RPC"]
  R --> U["Contrato UMBRAL<br/>(Soroban)"]
  R --> S["Contrato de monedas<br/>'Estuve ahí' (Soroban)"]
  U -- "cobra y reparte" --> T["USDC y XLM<br/>(contrato de activo de Stellar)"]
  S -- "consulta quién llegó" --> U
  W -- "textos, fotos y audios" --> B[("Base de datos<br/>Supabase")]
  F["Funciones del servidor<br/>publicar · retirar · patrocinar · favoritos · limpiar"] -- "comprueban en la red" --> R
  F --> B
  W --> F
```

| Pieza | Dónde está | Qué hace |
|---|---|---|
| Contrato UMBRAL | [`contrato/contracts/umbral/`](../contrato/contracts/umbral/) | Cobra, reparte y registra cada huella. Guarda las salas de cada museo, sus exposiciones y quién llegó a cada encuentro |
| Contrato de las monedas | [`contrato/contracts/sellos/`](../contrato/contracts/sellos/) | Emite la moneda "Estuve ahí" de cada encuentro, una por persona, intransferible |
| Web | [`app/`](../app/) | Portada, exposiciones, obras, la ficha de cada obra con su hilo de huellas, exponer, dejar huella, apoyar, cobrar, Mi colección y la pantalla del encuentro |
| Base de datos | [`supabase/esquema.sql`](../supabase/esquema.sql) | Textos, fotos, audios y favoritos. El navegador no puede publicar, cambiar ni borrar nada por su cuenta |
| Funciones del servidor | [`supabase/functions/`](../supabase/functions/) | `publicar` muestra una huella solo si su pago está en la red; `retirar` refleja un retiro hecho en la red; `patrocinar` paga la comisión de la red de las acciones del público con una cuenta de UMBRAL; `favoritos` comprueba la firma; `limpiar` ordena los borradores y solo atiende a la propia base |

### Qué pasa cuando alguien deja una huella

```mermaid
sequenceDiagram
  actor Persona
  participant Web
  participant Base as Base de datos
  participant Contrato as Contrato UMBRAL
  participant Publicar as Función publicar
  Persona->>Web: escribe su huella y elige su billetera
  Web->>Base: guarda un borrador invisible
  Web->>Contrato: simula la acción y muestra el precio
  Persona->>Web: firma con su billetera
  Web->>Contrato: comentar(autor, código, obra, precio_max)
  Contrato->>Contrato: cobra 5 USDC y reparte (artista, museo, UMBRAL)
  Web->>Publicar: manda el comprobante
  Publicar->>Contrato: lee la huella en la red
  Publicar->>Base: si el pago y el código coinciden, la publica
  Web->>Persona: la huella aparece en el hilo de la obra
```

Nadie le cree al navegador: la función `publicar` lee el contrato y compara el código del contenido con el que quedó en la red. Sin pago, no hay huella publicada.

### Qué pasa en un encuentro presencial

1. El museo abre su sala en el contrato principal (`abrir_sala`).
2. UMBRAL habilita el encuentro en el contrato de las monedas (`habilitar`), con su nombre y su diseño.
3. Quien llega muestra en su celular un QR con su cuenta.
4. La sala lo escanea desde la pantalla del encuentro y firma su registro (`registrar_llegada`) y su moneda (`emitir`).
5. El contrato de las monedas comprueba en el contrato principal que la sala registró a esa persona y que no tiene ya una moneda de ese encuentro.
6. La moneda aparece en Mi colección y el nombre de la persona queda junto a las obras de la exposición.

Más detalle en [arquitectura.md](arquitectura.md).

## 5. Los contratos

| Función | Quién firma | Qué hace |
|---|---|---|
| `dejar_huella` | El artista (o el fondo de la sala donde llegó) | Expone una obra. Cuesta 10 USDC en la web; en un UMBRAL ABIERTO presencial es gratis para el museo y para los artistas que firmaron su muestra |
| `comentar` | Quien deja la huella | Deja una huella sobre una obra y reparte el pago en la misma transacción |
| `apoyar` | Quien apoya | Aporte de monto libre, repartido como una huella |
| `cobrar` | El artista | Retira todo su saldo en una moneda |
| `abrir_sala`, `registrar_llegada` | El museo | Registra su sala y a quien llegó al encuentro |
| `abrir_muestra`, `aprobar_artista`, `aceptar_muestra` | UMBRAL, el museo y el artista | Fija el reparto de una exposición. El museo elige a sus artistas (desde el 06/12/2026, con contrato-7) y cada uno firma: sin las dos cosas, la obra no entra |
| `habilitar`, `emitir` | UMBRAL y la sala | Habilita un encuentro y entrega la moneda "Estuve ahí" |

Lista completa de funciones, eventos y almacenamiento en [contrato.md](contrato.md).

**Reglas que cumple el propio contrato:**

- **Piso para el artista.** Nunca recibe menos del 30% de una huella, aunque cambie el reparto.
- **Cambios a la vista.** Los cambios sensibles (parte del artista, código, cuenta de UMBRAL y administrador) se proponen en la red y recién se aplican después del plazo de aviso: 7 días en la red principal. En la red de pruebas, los contratos nuevos (contrato-9) se despliegan sin espera, para probar los cambios en el momento; el contrato que hoy corre en testnet sigue con 24 horas hasta que se reemplace.
- **Sin cobros de más.** Cada acción que cobra lleva `precio_max`: si el precio subió, la acción no se cobra.
- **Código verificable.** El código que corre en la red se compila desde este repositorio y se verifica byte a byte en corridas públicas: [contrato UMBRAL](https://github.com/jfacundoayala/umbral/actions/runs/47659931068) y [monedas](https://github.com/jfacundoayala/umbral/actions/runs/47490905747), las dos "Verified". Stellar Expert todavía no lo muestra porque no compila por su cuenta ([por qué](stellar-expert.md#por-qué-dice-unverified)).

## 6. Por qué Stellar

- **Pagos chicos que valen la pena.** Una huella de 5 dólares paga centavos de comisión y se confirma en segundos.
- **El reparto vive en el contrato.** Soroban reparte cada pago en la misma transacción, sin un intermediario que retenga el dinero.
- **Dólares digitales listos.** USDC en Stellar, y anchors locales para pasar a pesos.
- **Un comprobante público por cada acción.** Cada museo y cada artista ve en Stellar Expert lo que entró y a quién.
- **Ingreso simple.** Stellar Wallets Kit conecta varias billeteras, y Albedo funciona en el navegador sin instalar nada.

| Componente de Stellar | Para qué lo usamos |
|---|---|
| Soroban (soroban-sdk 30) | Los dos contratos |
| Contrato de activo de Stellar (USDC, XLM) | Los pagos |
| Stellar Wallets Kit | El ingreso y la firma |
| SDK de JavaScript de Stellar | Armar, simular y enviar cada acción |
| Stellar CLI | Compilar, generar los clientes y desplegar |
| SEP-53 | Firmar mensajes sin costo: favoritos y la placa de cada obra |
| SEP-58 | Compilación verificable de los contratos |
| Stellar Expert | El comprobante público de cada acción |

## 7. Lo que ya funciona

| En la red de pruebas, de verdad | De ejemplo, y avisado en pantalla |
|---|---|
| Los dos contratos, con cada pago, reparto y moneda | El dinero: es de la red de pruebas |
| El reparto en la misma transacción y el piso del 30% | Las 7 exposiciones de ejemplo de la web y sus obras |
| La moneda "Estuve ahí" entregada por la cuenta de la sala | La concurrencia que muestran las exposiciones |
| Una exposición completa al 35/35/30, con el cobro del museo y del artista | |

**Calidad.** 128 pruebas de los contratos y 174 de la web, que corren solas en cada cambio, y 27 recorridos completos en el navegador. Los contratos se revisaron con Stellar Raven, las guías de seguridad de Soroban y la documentación oficial.

## 8. Modelo de negocio

UMBRAL vive de una parte de cada huella. No cobra suscripción ni vende publicidad, y sumarse no le cuesta nada a la institución.

| Acción | Precio | Reparto |
|---|---|---|
| Mirar y guardar favoritos | Gratis | |
| Entrar al UMBRAL ABIERTO y llevarse la moneda | Gratis | |
| Dejar una huella en una exposición | 5 USDC | 35% institución, 35% artista, 30% UMBRAL |
| Dejar una huella fuera de una exposición | 5 USDC | 65% artista, 35% UMBRAL |
| Exponer una obra en la web | 10 USDC | UMBRAL |
| Exponer una obra en un UMBRAL ABIERTO presencial | Gratis | |

**Lo que deja un UMBRAL ABIERTO:**

| Huellas | Institución | Artistas | UMBRAL |
|---|---|---|---|
| 100 | 175 USD | 175 USD | 150 USD |
| 500 | 875 USD | 875 USD | 750 USD |

Detalle, clientes y escala en [modelo-de-negocio.md](modelo-de-negocio.md).

## 9. A dónde vamos

| Etapa | Qué | Meta |
|---|---|---|
| 1 | Piloto en dos museos de Resistencia, en la red principal | Las primeras huellas de personas reales con USDC real, con su comprobante en la red |
| 2 | Entrar con la huella digital del celular (passkeys) y cuentas patrocinadas; la comisión de la red ya la paga UMBRAL | Nadie tiene que instalar una billetera |
| 3 | De dólares digitales a pesos con un anchor local | Museos y artistas cobran en su moneda |
| 4 | Noches de los museos y galerías del Chaco y el NEA | Corrientes, Misiones y Formosa |
| 5 | La Bienal de las Esculturas, con la Fundación Urunday | Huellas a cada escultor mientras talla en vivo |
| 6 | Buenos Aires, Córdoba, Santa Fe y Mendoza | UMBRAL en los grandes polos del arte |
| 7 | Latinoamérica | Cada museo y galería con su propia moneda |

El paso a la red principal ya está preparado: [mainnet.md](mainnet.md).

### Ideas para un segundo Instaward

Quedan fuera del sprint aprobado. Las vamos anotando a medida que aparecen. La versión que se evalúa es la del README, en inglés.

| # | Idea | Qué cambio sería | Qué mejora | Qué efecto tiene |
|---|---|---|---|---|
| 1 | Informe por obra | Una pantalla o un informe que muestre cuánto generó cada obra, en vez de solo el saldo total del artista. Se calcula con las huellas registradas en la red para cada obra, sin cambiar el contrato. | El artista y el museo ven qué obras generan más, y el artista puede comprobar que le llegaron todas sus huellas. | Más confianza y números más claros. |
| 2 | UMBRAL cobra y envía cripto | En vez de que cada artista y cada museo retiren del contrato con su billetera, UMBRAL cobra y le envía a cada uno su parte en cripto, en XLM o en USDC. | Cobran también quienes no quieren usar billetera. | Pueden sumarse más museos. Antes hay que revisarlo legalmente, porque UMBRAL guardaría plata de otros antes de enviarla. |
| 3 | Una billetera por artista | Que cada artista tenga una sola billetera que reciba las huellas de todas sus obras, no una por obra. Hoy el contrato ya guarda un saldo por artista y por moneda de pago, y el artista lo cobra todo junto con `cobrar`. Falta comprobar que la web y el pago sigan la misma regla. | El artista maneja una sola cuenta. | Menos errores al cobrar. |
| 4 | Sacar el fondo del museo que paga huellas de visitantes | Sacar el código donde el museo carga un fondo (`patrocinar`) que paga la huella de quien registró, o el costo de exponer de un artista. | Los museos no usan billetera ni cargan fondos: es código sin uso que igual hay que revisar. | Menos funciones, menos riesgos y reglas más simples. |
| 5 | Aclarar "retirar mi huella" | Hoy el botón "Retirar mi huella" aparece igual en la obra del artista y en la huella del visitante. Que diga "Retirar mi obra" o "Retirar mi comentario", y que explique qué se borra. | Cada persona entiende qué retira y qué queda. | Menos confusión, y textos de privacidad que coinciden con lo que pasa. |
| 6 | El visitante escanea el QR de la entrada y UMBRAL entrega la moneda | Hoy el visitante muestra su QR y el museo lo escanea y firma el registro y la moneda. Cambiarlo para que el visitante escanee un QR en la entrada: si no tiene cuenta, la crea; si tiene, recibe la moneda. La moneda "Estuve ahí" es de UMBRAL, una edición especial en colaboración con cada museo, así que la entrega UMBRAL. | El museo no necesita una persona ni una billetera en la puerta. | Una entrada que funciona sin nadie atendiéndola. |
| 7 | En mainnet, solo UMBRAL abre salas | Hoy `abrir_sala` deja que cualquier cuenta abra una sala a su nombre. En mainnet, pedir la firma del administrador (la multifirma). | Nadie de afuera crea salas que parezcan oficiales. | UMBRAL controla las salas de mainnet. |
| 8 | Pasar el administrador del contrato de monedas a la multifirma | El contrato de monedas tiene su propio administrador. Pasarlo a la misma multifirma 2 de 3. | Si quedara con una sola clave, esa clave podría cambiar su código o su administrador. | Ningún contrato se puede cambiar con una sola persona. |

## 10. Equipo

**Facundo Ayala** (desarrollo) y **Lucía Paz** (diseño y arte), de Resistencia, Chaco, Argentina. Lucía dibujó la identidad y cada moneda.

## 11. Más material

| | |
|---|---|
| [README](../README.md) | La presentación del proyecto y cómo correrlo |
| [arquitectura.md](arquitectura.md) | Las piezas y las carpetas, en detalle |
| [contrato.md](contrato.md) | Todas las funciones del contrato, eventos y almacenamiento |
| [txs.md](txs.md) | Cada transacción en la red de pruebas, con su comprobante |
| [modelo-de-negocio.md](modelo-de-negocio.md) | Cliente, precios, reparto y escala |
| [mainnet.md](mainnet.md) | El paso a la red principal |
| [cuidado.md](cuidado.md), [terminos.md](terminos.md), [privacidad.md](privacidad.md) | Cómo cuidamos a las personas |
