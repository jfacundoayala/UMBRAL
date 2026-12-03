<p align="center">
  <img src="app/public/og-umbral-2026.png" alt="UMBRAL. Más allá de lo tangible" width="720" />
</p>

<p align="center">
  <a href="https://umbralmuseo.vercel.app"><img alt="Demo en vivo" src="https://img.shields.io/badge/demo-en%20vivo-3B3D28?style=for-the-badge" /></a>
  <a href="https://stellar.expert/explorer/testnet/contract/CBH2I2NESYR44FLP5IH7GW6GKX4OXW3RX7Z37HMCMZMWUT3JPPZLPDWZ"><img alt="Contrato en la red de pruebas de Stellar" src="https://img.shields.io/badge/Stellar-red%20de%20pruebas-D6CDB7?style=for-the-badge&labelColor=3B3D28" /></a>
  <a href="#verificalo-en-stellar-expert"><img alt="Dos contratos en Soroban" src="https://img.shields.io/badge/Soroban-2%20contratos-3B3D28?style=for-the-badge" /></a>
  <a href="#calidad"><img alt="Pruebas" src="https://img.shields.io/badge/pruebas-138%20app%20%C2%B7%20110%20contratos%20%C2%B7%2021%20recorridos-6E6A55?style=for-the-badge" /></a>
</p>

# UMBRAL

> Andá al museo. Dejá tu huella en el arte. El arte no termina cuando el artista termina su obra. Continúa en cada persona que lo vive, y con UMBRAL esa persona lo sostiene.

**El problema tiene dos caras.** A los artistas locales les falta financiamiento. Al 58% de los artistas visuales de Argentina no le alcanza lo que gana con su arte ([AVAA](https://artishockrevista.com/2021/01/11/avaa-avances-y-proyectos-para-el-2021)). En Resistencia, Capital Nacional de las Esculturas por la [Ley 26.157](https://servicios.infoleg.gob.ar/infolegInternet/anexos/120000-124999/121593/norma.htm), hay más de 600 esculturas en la calle ([Bienal del Chaco](https://bienaldelchaco.org/2026/en-el-dia-del-escultor-chaqueno-presentaron-museo-a-cielo-abierto-la-nueva-plataforma-digital-del-patrimonio-escultorico-de-resistencia/)) y sus autores cobraron una sola vez. Y el público mira pero no se acerca. Los museos necesitan concurrencia, y la Bienal [reunió a más de 1,6 millones de personas en 2026](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/), que se fueron sin dejar rastro.

**La solución.** UMBRAL se ofrece a las instituciones, no a cada persona. Un museo, una galería o la Bienal arma con nosotros su UMBRAL ABIERTO y la gente entra gratis. En la puerta recibe la moneda "Estuve ahí" del lugar, que no se vende ni se transfiere. Si una obra la mueve, deja su huella, unas palabras y 2 USD que paga ella. El pago se reparte en el momento entre el artista, la institución y UMBRAL, que tiene fijo el 20%. Por ejemplo, 50% al artista, 30% a la institución y 20% a UMBRAL. La parte de la institución se acuerda en cada exposición. Sumarse no le cuesta nada y se queda con su parte, gente nueva en la sala y la lista de quiénes fueron y qué sintieron. Lo presencial es el centro. Lo virtual es la vidriera, y quien no puede ir apoya desde el celular. Todo queda registrado en Stellar, y para el público la tecnología no se nota.

**UMBRAL ABIERTO.** Así se llama esa exposición. Dura al menos 5 o 6 horas, en una noche o en pocos días, con obras de uno o de varios artistas. La web muestra los seis que hubo en Resistencia entre octubre y noviembre de 2026, cada uno con su fecha, su horario, su moneda con el nombre del lugar y lo que la gente dejó frente a cada obra. La concurrencia de esos ejemplos es simulada.

**UMBRAL × Bienal, el sueño.** La Bienal es otra cosa, más grande. Durante sus días, cada persona que pasa frente a una escultura puede dejar su huella y una donación para quien la talla, desde el predio o desde cualquier país. La mayor parte llega directo al escultor.

**Hackathon Sin Coordenada · FLAT 2026 (BAF × Stellar)** · Eje I · Arte, cruzado con memoria y territorio

## La Noche de los Museos, un UMBRAL ABIERTO de toda la ciudad

El sábado 28 de noviembre de 2026 los museos de Resistencia abrieron toda la noche. Hubo salas llenas, familias y talleres. En la web la mostramos como un UMBRAL ABIERTO más, con una sola moneda para toda la ciudad. Las fotos son reales, de esa noche. La gente ya va a los museos, y con UMBRAL cada visita deja una moneda para quien fue, una huella que le paga al artista y la lista de quiénes vinieron para el museo.

<p align="center">
  <img src="app/public/noche/noche-1.webp" alt="Familias y chicos frente a una impresora 3D" width="32%" />
  <img src="app/public/noche/noche-2.webp" alt="Una sala de ciencias naturales, llena" width="32%" />
  <img src="app/public/noche/noche-3.webp" alt="Un taller abierto, con las mesas completas" width="32%" />
</p>

## En una mirada

| Criterio | Dónde está |
|---|---|
| Problema | Arriba, con fuentes. A los artistas les falta financiamiento y a los museos, gente |
| Modelo | [Modelo de negocio](#modelo-de-negocio). El cliente es la institución. El público entra gratis y paga su huella (2 USD). UMBRAL tiene fijo el 20%, la institución acuerda su parte y el artista recibe el resto. Sumarse no cuesta nada |
| Integración con Stellar | [Por qué blockchain](#por-qué-blockchain). Dos contratos en Soroban, pagos en USDC y XLM, firma de mensajes (SEP-53) |
| Validación | [Validación con personas de afuera](#validación-con-personas-de-afuera) |
| Impacto | [Impacto](#impacto) |
| Innovación | La moneda "Estuve ahí" que solo da el museo cara a cara, y el pago que llega al artista en la misma transacción |
| Lo que funciona hoy y lo que sigue | [MVP y hoja de ruta](#mvp-y-hoja-de-ruta) |
| Verificación en la red | [Verificalo en Stellar Expert](#verificalo-en-stellar-expert). Cada huella, cada moneda y cada reparto con su comprobante público |
| Seguridad | [Auditoría con Stellar Raven](docs/auditorias/2026-11-28-stellar-raven.md) y [Cómo usamos Stellar Raven](#cómo-usamos-stellar-raven) |

## Links

| | |
|---|---|
| **Demo en vivo** | **[umbralmuseo.vercel.app](https://umbralmuseo.vercel.app)**. Se mira gratis y sin cuenta |
| Contrato | [`CBH2I2NE…PDWZ`](https://stellar.expert/explorer/testnet/contract/CBH2I2NESYR44FLP5IH7GW6GKX4OXW3RX7Z37HMCMZMWUT3JPPZLPDWZ) en la red de pruebas de Stellar |
| Código verificado | El wasm en la red es idéntico al del repo. [Corrida pública](https://github.com/jfacundoayala/umbral/actions/runs/46139902038) que cualquiera puede repetir |
| NFT "Estuve ahí" | [`CCK4XLJQ…T4AU`](https://stellar.expert/explorer/testnet/contract/CCK4XLJQRXLWW2G3GD3HEOUBUTROXY6LEZLENZZXII4FOXDTSOZYT4AU), segundo contrato, con [el primer NFT emitido](https://stellar.expert/explorer/testnet/tx/6fd9258bbedd669110536f6dfc6be40197e7063bb6751392f8cf63f142cd9f6b) |
| Una moneda, sin billetera | [El NFT Nº 1](https://umbralmuseo.vercel.app/#/sello/1), del UMBRAL ABIERTO de ejemplo pensado para el Archivo Histórico. Desde ahí, "Ver su colección" abre [las monedas de esa cuenta](https://umbralmuseo.vercel.app/#/coleccion/GA3QGQSDTCTZCZHVV3KHSHX2KLLOPSGDJHGV4MWVXQQKP7X35EFG44QC) y las obras que acompañó |
| Transacciones | Cada pago y cada reparto con su comprobante en [docs/txs.md](docs/txs.md) |
| Guion de la demo | [docs/demo-jurado.md](docs/demo-jurado.md) |
| Modelo de negocio | Precios, repartos, diferencias y hoja de ruta en [docs/modelo-de-negocio.md](docs/modelo-de-negocio.md) |
| Qué es, para la Bienal y los museos | [umbralmuseo.vercel.app/#/que-es](https://umbralmuseo.vercel.app/#/que-es), el modelo contado para un anfitrión |
| Auditoría con Stellar Raven | Los dos contratos revisados punto por punto con la guía de seguridad de Raven, en [docs/auditorias/2026-11-28-stellar-raven.md](docs/auditorias/2026-11-28-stellar-raven.md) |
| Validación | Entrevistas del 28/11, sin nombres, en [docs/validacion.md](docs/validacion.md) |

## Para quién es

El cliente es la institución, un museo, una galería o la Bienal, que arma su UMBRAL ABIERTO. Los usuarios son el público común, y a ellos los invitamos a ir, a llevarse la moneda y a apoyar a los artistas locales. El público entra gratis y paga su huella. Empezamos en Resistencia, Chaco, la ciudad de las esculturas.

| Quién | Qué gana |
|---|---|
| **Museos de Resistencia** (primera pata). Pensado para el Museo de Medios, el MUBA René Brusau, el Museo Histórico Ichoalay, el Archivo Histórico Monseñor José Alumni, el Museo del Hombre Chaqueño Ertivio Acosta y el Museo de Ciencias Naturales Augusto Schulz | Gente nueva. Arman su UMBRAL ABIERTO gratis para el público y ven quiénes fueron y qué dijeron frente a cada obra. No pagan la huella de cada persona. Más adelante podrán pagar la comisión de la red de cada huella, que está en la hoja de ruta |
| **Galerías de arte** | Suman público con su propio UMBRAL ABIERTO. Lo que deja la gente sostiene a los artistas |
| **La Bienal de Resistencia**, de la Fundación Urunday (el cliente grande) | El sueño. Que el público de la Bienal deje su huella y una donación a cada escultor |
| **Escultores y artistas** | Financiamiento. Cobran la mayor parte de cada huella, mientras la obra sigue en la calle o en la sala |
| **Público** | Ser parte. Entra gratis y en cada UMBRAL ABIERTO al que va se lleva gratis un NFT único a su nombre, la moneda "Estuve ahí" con el diseño del lugar, numerada, que no se vende ni se transfiere, y arma su colección. Su nombre queda junto a la obra, como al pie de una escultura |

Está pensado para ellos. Los ejemplos son de la red de pruebas, pensados para esos lugares. Los museos provinciales de la ciudad, según el [Instituto de Cultura del Chaco](https://cultura.chaco.gob.ar/noticia-museos-provinciales-2024-06-14-10-26).

| Museo | Dirección |
|---|---|
| Museo de Bellas Artes René Brusau (MUBA) | Casa de las Culturas, Marcelo T. de Alvear y Mitre, 3er piso |
| Museo de Ciencias Naturales Augusto Schulz | Pellegrini 802 |
| Museo del Hombre Chaqueño Ertivio Acosta | Juan B. Justo 280 |
| Museo Histórico Regional Ichoalay | Necochea 456 |
| Museo de Medios de Comunicación Raúl D. Berneri | Carlos Pellegrini 213 |
| Casa Museo Luis Geraldi | Santa Fe 3100, Villa Elba |
| Museo Casa Jardín Botánico Augusto Schulz | Colonia Benítez |

## Qué hace

1. **El museo arma su UMBRAL ABIERTO** y abre su sala en el contrato. Es presencial, gratis y abierto a quien quiera ir.
2. **Quien llega muestra su código** y la sala registra la llegada, cara a cara. Con esa firma le emite gratis su **NFT "Estuve ahí"**, una moneda con el diseño del lugar, única para esa persona y ese UMBRAL ABIERTO, numerada, que no se vende ni se transfiere y queda en "Mi colección". Cada UMBRAL ABIERTO lo habilita UMBRAL en el contrato.
3. **Deja su huella** frente a la obra, unas palabras sobre lo que sintió. La paga cada persona, 2 USD (USDC, o 20 XLM en la red de pruebas). Se reparte en el mismo pago entre el artista, la institución y UMBRAL.
4. **Su nombre queda junto a la obra**, en la ficha y en la placa, en "Acompañaron esta obra".
5. **El artista cobra** su parte cuando quiere, directo a su billetera, sin pedir permiso.

Cada UMBRAL ABIERTO se ve en la página [Exposiciones](https://umbralmuseo.vercel.app/#/exposiciones), con su moneda, cuánta gente fue y sus obras. Fuera de cada UMBRAL ABIERTO, la web es la vidriera: cualquiera mira gratis y quien no puede ir apoya desde el celular, dejando su huella por 2 USDC. Una escultura en la calle también la recibe con una placa con QR, firmada por quien expuso la obra.

**Mirá una moneda, sin billetera**

1. Entrá a [Exposiciones](https://umbralmuseo.vercel.app/#/exposiciones) y elegí una.
2. En "Quiénes fueron y su moneda", tocá un número. Se abre ese NFT, con su UMBRAL ABIERTO, la sala que lo emitió y la fecha.
3. Tocá "Ver su colección" y aparecen las monedas de esa persona y las obras que acompañó.

**Probalo en 1 minuto, con billetera**

1. Entrá a [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app) y abrí una obra.
2. Escribí tu huella y tocá "Entrar con billetera".
3. Elegí la billetera de Stellar que uses. Si no tenés ninguna, elegí Albedo, que funciona en el navegador sin instalar nada. Si tu cuenta es nueva, la web te carga saldo de prueba gratis.
4. Firmá. Tu huella aparece en el hilo de huellas de la obra, con su comprobante.

## Modelo de negocio

El cliente es la institución, un museo, una galería o la Bienal, que arma el UMBRAL ABIERTO y trae la gente. El público entra gratis y cada persona paga su propia huella.

| Quién | Qué paga | Qué recibe |
|---|---|---|
| Quien va al UMBRAL ABIERTO | Entra gratis y paga su huella (2 USD) | La moneda "Estuve ahí" y su nombre junto a la obra |
| La institución (museo, galería o encuentro) | Nada. Sumarse es una colaboración | Su parte de cada huella, que se acuerda en cada exposición (por ejemplo 30%), gente nueva y la lista de quiénes fueron y qué dijeron frente a cada obra |
| El artista | Nada. Entra a través de una institución | El resto de cada huella (por ejemplo 50%), en el mismo pago |
| Quien no puede ir | Su huella desde el celular (2 USD) o un apoyo libre | Su nombre junto a la obra |
| UMBRAL | | El 20% de cada huella, fijo, en la misma transacción |

En la Bienal, el sueño, la gente deja una donación a cada escultor. Si el 1% del público de 2026 dejara una huella de 2 USD, serían 16.000 huellas y, con el reparto de ejemplo, 16.000 USD directo a los escultores. El detalle, con precios y diferencias, está en [docs/modelo-de-negocio.md](docs/modelo-de-negocio.md).

## Cómo funciona

```mermaid
flowchart LR
  P["Persona del público<br/>entra gratis"] -->|muestra su código en la puerta| S["La sala escanea el QR"]
  S -->|1. registra a quien llegó| U[("Contrato UMBRAL<br/>CBE4…J4ZM")]
  S -->|2. le da su moneda| M[("Contrato de monedas<br/>CCBM…I3H4")]
  M -.->|solo a quien la sala registró| U
  M -->|moneda Estuve ahí, numerada| P
  P -->|deja su huella y paga 2 USD| U
  U -->|su parte, en el mismo pago| A["Saldo del artista<br/>cobra cuando quiere"]
  U -->|20%| B["UMBRAL"]
  W["La web en el celular<br/>React en Vercel"] -.->|firma con Stellar Wallets Kit| U
  W -.->|textos y fotos| D[("Base de datos")]
  U -.->|guarda el código del texto| D
```

- **El contrato UMBRAL** cobra cada huella y la reparte en la misma transacción. Con una muestra abierta por una institución, UMBRAL se queda con el 20%, la institución con su parte acordada (hasta 40%) y el artista con el resto. Sin muestra, UMBRAL recibe el mismo 20% y el resto es del artista. Esta versión del contrato está en el código y pasa sus pruebas, pero todavía no está publicada en la red de pruebas: el contrato publicado cobra 1 USDC por huella y, en una muestra, deja 30% a UMBRAL. Guarda el saldo de cada artista, que cobra cuando quiere. Nadie retiene ese dinero y el administrador no puede tocarlo.
- **El contrato de monedas** emite la moneda "Estuve ahí". Solo la da la cuenta de la sala, solo a quien la sala registró al llegar, una por persona y por UMBRAL ABIERTO, y no se transfiere.
- **La web** es lo que ve el público. No usa palabras técnicas y firma con la billetera que cada uno elija.

## Verificalo en Stellar Expert

Todo lo que cuenta la demo pasa de verdad en la red de pruebas de Stellar. Cualquiera lo puede abrir sin cuenta.

| Qué se prueba | Dónde verlo | Qué vas a ver |
|---|---|---|
| Cada huella se paga y se reparte en el contrato | [Una huella pagada](https://stellar.expert/explorer/testnet/tx/3d5f74409bef45528dc5a40618fafbc708537e4f77a93187460414b3cbe8e141) | `comentar(…, CDLZ…CYSC, 100000000)`, que son 10 XLM (CDLZ…CYSC es el XLM de la red) |
| Todo lo que pasó en el contrato anterior (hasta el 3/12) | [Contrato UMBRAL](https://stellar.expert/explorer/testnet/contract/CBE4RP5RRN7HKZLQKYZKNZFVCGDOFB74JPWGGWSIAUNNLR3R3IUXJ4ZM), pestaña History | Cada obra expuesta, cada huella, cada apoyo y cada cobro |
| La sala le da la moneda a quien llegó | [Contrato de monedas anterior](https://stellar.expert/explorer/testnet/contract/CCBMAJDXWRI56O2L744KQ74XQ4F5IVWZPO4T5Q3NVZFJXA5QU7DRI3H4), pestaña History | Cada `emitir` es una moneda, firmada por la cuenta de la sala, a nombre de la persona |
| La primera moneda "Estuve ahí" | [El primer emitir](https://stellar.expert/explorer/testnet/tx/ea9bb875bafa255d3d6758c88e79080e9414d7a23c3f1e02d938a2c64e30960e) | La moneda Nº 1 a la cuenta de quien fue |
| Cada UMBRAL ABIERTO lo habilita UMBRAL | El mismo [historial del contrato de monedas](https://stellar.expert/explorer/testnet/contract/CCBMAJDXWRI56O2L744KQ74XQ4F5IVWZPO4T5Q3NVZFJXA5QU7DRI3H4) | `habilitar(…, "Ejemplo pensado para el Archivo Histórico: cartas de puertas abiertas", archivo)` |
| El código en la red es el del repo | [Corrida pública de verificación](https://github.com/jfacundoayala/umbral/actions/runs/46139902038) | El wasm compilado desde el repo es idéntico al de la red |

**Por qué Stellar Expert dice "Source code: Unavailable".** Stellar Expert no verifica el código por su cuenta. La prueba de que el código en la red es el de este repo está en la corrida pública de arriba, que cualquiera puede repetir.

**En la demo.** Después de dar la moneda en la puerta y después de dejar una huella, la web muestra "Ver el comprobante ↗". Ese link abre la transacción en Stellar Expert.

La guía completa, link por link, está en [docs/stellar-expert.md](docs/stellar-expert.md). Todos los comprobantes, uno por uno, están en [docs/txs.md](docs/txs.md).

## Por qué blockchain

| Pregunta | Respuesta |
|---|---|
| ¿Quién desconfía de quién? | El artista no tiene por qué confiar en que una plataforma o un museo le liquide lo que le corresponde |
| ¿Qué dispara algo en la red? | Dejar una huella, apoyar una obra o registrar la llegada a un UMBRAL ABIERTO. Cada una es una transacción firmada |
| ¿Quién cobra, y cuánto? | UMBRAL tiene fijo el 20%. La institución acuerda su parte en cada muestra, hasta 40%, y el artista firma viendo el porcentaje. Sin muestra, el artista recibe todo menos el 20% de UMBRAL |
| ¿Qué pasa si alguien miente? | No se puede cobrar el saldo de otro, publicar sin pagar ni inventarse un NFT de un UMBRAL ABIERTO al que no fue. Una placa trucha se nota porque no está firmada |

Sin la cadena, el pago dependería de la palabra de una plataforma. Con ella, el reparto, el registro de cada huella y cada sello son públicos y nadie los reescribe. En Stellar cada acción cuesta centavos y llega en segundos, así que un pago de un dólar tiene sentido.

| Componente de Stellar | Para qué |
|---|---|
| Contrato en Soroban (soroban-sdk 30) | Registra huellas, cobra y reparte en una sola transacción |
| USDC y XLM | Los pagos |
| Stellar Wallets Kit | Cada persona elige su billetera |
| Firma de mensajes (SEP-53) | Entrar sin contraseña y firmar gratis la placa con QR |
| Segundo contrato en Soroban, los NFT "Estuve ahí" ([`CCK4XLJQ…T4AU`](https://stellar.expert/explorer/testnet/contract/CCK4XLJQRXLWW2G3GD3HEOUBUTROXY6LEZLENZZXII4FOXDTSOZYT4AU)) | Una moneda única por persona y por UMBRAL ABIERTO, con el diseño y el nombre de cada anfitrión. Cada anfitrión tiene su propio diseño, dibujado por Lucía, y cada NFT lleva su número. En la web la moneda se agarra y se gira en 3D, con su canto y su dorso. UMBRAL habilita cada uno, solo la emite el museo de la sala y solo a quien la sala registró, y lo comprueba el contrato principal. No se transfiere, porque prueba que estuviste. Hay 7 exposiciones de ejemplo, 6 UMBRAL ABIERTO pensados para el Museo de Medios, el Archivo Histórico, el MUBA, el Museo Histórico Ichoalay, el Museo del Hombre Chaqueño y el de Ciencias Naturales, y una pensada para la Bienal, con 22 obras y 29 monedas, en [UMBRAL ABIERTO](https://umbralmuseo.vercel.app/#/umbral-abierto). [El primero, emitido en la red de pruebas](https://stellar.expert/explorer/testnet/tx/ea9bb875bafa255d3d6758c88e79080e9414d7a23c3f1e02d938a2c64e30960e) |

## MVP y hoja de ruta

### Funciona hoy, en la red de pruebas de Stellar

| Qué | Dónde se ve |
|---|---|
| Mirar todo gratis y sin cuenta | Portada, Obras, cada ficha y UMBRAL ABIERTO |
| Exponer una obra (2 USDC o 20 XLM) | Subí lo tuyo |
| Dejar una huella (2 USDC o 20 XLM con el contrato nuevo; 1 USDC o 10 XLM en el publicado hoy). Se reparte en el mismo pago | La ficha de cada obra |
| Apoyar con lo que quieras, con el mismo reparto | La ficha de cada obra |
| El artista cobra su saldo cuando quiere | Mis cobros |
| La puerta del UMBRAL ABIERTO. La sala escanea el código de quien llega, registra su llegada y le da su moneda | La pantalla de la puerta |
| La moneda "Estuve ahí", una por persona y por UMBRAL ABIERTO, numerada, que no se transfiere. Se agarra y se gira en 3D | Inicio, Mi colección y la página de cada moneda |
| Cada UMBRAL ABIERTO con cuánta gente fue, quiénes, qué dijeron y cuánto juntaron sus artistas | UMBRAL ABIERTO |
| La placa con QR firmada por quien expuso la obra | La ficha de cada obra |
| El reparto leído en vivo del contrato y un comprobante público de cada pago | Cuentas claras y Stellar Expert |

### Hoy es de ejemplo

- El dinero es de la red de pruebas. Nada se cobra con dinero real.
- Los museos y la Bienal son ejemplos pensados para esos lugares. No hay acuerdos firmados.
- Las 7 exposiciones, sus 22 obras y sus 29 monedas son de ejemplo.
- La cantidad de gente que fue a cada UMBRAL ABIERTO en la portada está simulada, y la portada lo avisa. Las cifras de la página UMBRAL ABIERTO salen de la red de pruebas.
- La moneda es un recuerdo que prueba que fuiste. No tiene precio y no se vende.
- Hoy ninguna sala de ejemplo paga las huellas. Cada persona paga la suya.

### Lo que sigue

1. **Piloto** con un museo de Resistencia y personas reales. El Instituto de Cultura del Chaco acompaña a varios museos y nos abrió el contacto, pero el acuerdo es con cada museo, que tiene su propia identidad.
2. **La moneda abre beneficios.** Prioridad para el próximo UMBRAL ABIERTO, descuentos en comercios de la zona y votar qué obra se financia.
3. **Financiar entre todos una obra nueva**, con los nombres de quienes aportaron en la placa.
4. **El sueño, la Bienal.** Durante sus días, la gente deja su huella y una donación a cada escultor.
5. **Una edición para coleccionistas**, aparte de la moneda de quien fue. Esa sí se podría vender, y cada reventa dejaría una parte al artista y al museo. Antes, revisión legal.
6. **El museo paga la comisión de la red** de cada huella, para que participar sea más fácil, y se entra con la huella digital del celular, sin palabras secretas.
7. **Red principal con USDC real**, después de una auditoría externa, con la llave de administrador en varias firmas y el código publicado con build verificado.
8. **UMBRAL ABIERTO en más ciudades, todo el país y el mundo.** Primero Corrientes, al otro lado del puente, y Mendoza, donde se hace el hackathon en el que nació UMBRAL. Después otras provincias y toda la Argentina, cada UMBRAL ABIERTO con la identidad de su lugar. Y por qué no, más adelante, museos, galerías y bienales de todo el mundo.

**Lo que no hacemos.** No lanzamos una moneda que cotice ni vendemos fracciones de obras. Una fracción de obra puede ser un valor negociable, y en Argentina eso lo regula la CNV.

## Calidad

- **Contratos.** 100 pruebas del contrato principal (repartos, piso del artista, muestras, firmas, montos absurdos) y 10 del de las monedas "Estuve ahí", contra el contrato principal real (solo UMBRAL ABIERTO habilitados, solo emite el museo, solo a quien la sala registró, una por persona y por UMBRAL ABIERTO, no se transfiere).
- **App.** 138 pruebas y 21 recorridos en el navegador, en celular y escritorio.
- **Base de datos.** 30 pruebas de acceso. El navegador no publica sin pago ni cambia ni borra nada.
- **Web publicada.** Revisada con Lighthouse y axe-core ([auditoría web](docs/auditorias/2026-11-28-web.md)).
- **Seguridad.** Los dos contratos, revisados con la guía de seguridad de Stellar Raven ([auditoría con Raven](docs/auditorias/2026-11-28-stellar-raven.md)) y en una [revisión manual](docs/auditorias/2026-11-28-contrato.md).

## Validación con personas de afuera

Entrevistas hechas el 28/11. No anotamos nombres, solo el rol. El registro completo y la guía para seguir probando están en [docs/validacion.md](docs/validacion.md).

| # | Quién (rol) | Qué pasó | Qué dijo | Qué cambiamos o confirmamos |
|---|---|---|---|---|
| 1 | Trabajador del Centro Cultural Leopoldo Marechal, del Instituto de Cultura del Chaco, que acompaña la Noche de los Museos | Entendió la idea y respondió muy bien. Nos pasó el contacto de quienes coordinan el Museo del Hombre Chaqueño y el Museo Indígena Chelaalapi. En el celular las imágenes se veían poco | Textual: "Todas estas instituciones pertenecen al Instituto de Cultura de la provincia del Chaco" | Fotos grandes en el celular. El Instituto acompaña a varios museos y nos abre puertas, pero cada museo tiene su nombre y su identidad, y el acuerdo es con cada uno |
| 2 | Escultor, amigo del equipo, ganador de concursos | Charla sobre el problema y la idea | Le ayudaría mucho conseguir inversión. Muchos escultores que ganaron concursos la están pasando mal, él incluido. Serviría para juntar recursos económicos y visibilidad | Confirma el problema. Refuerza financiar entre todos una obra nueva y las donaciones a cada escultor en la Bienal |
| 3 | El jurado de BAF, en la mentoría | Nos recomendó ofrecerlo a los museos y a la Bienal, no a cada persona, y que la tecnología no se note | | Cambiamos el modelo. El cliente es la institución y la web no usa palabras técnicas |

## Impacto

- **Artistas.** Cobran cada vez que alguien deja su huella, no una sola vez. Al 58% de los artistas visuales de Argentina no le alcanza lo que gana con su arte.
- **Museos.** Ganan gente nueva y ven quiénes fueron y qué dijeron frente a cada obra.
- **La ciudad.** Resistencia tiene más de 600 esculturas en la calle. Con la placa con QR, cada una puede recibir apoyo de quien pasa.
- **El público.** Entra gratis, queda nombrado junto a la obra y arma su colección de lugares a los que fue.

## Límites

- Funciona en la red de pruebas. Nada se cobra con dinero real.
- Los museos, las galerías y la Fundación Urunday son el cliente para el que está pensado UMBRAL. Los ejemplos son de la red de pruebas, pensados para esos lugares, y por eso sus nombres dicen "pensado para".
- El administrador puede cambiar precios hacia adelante y proponer cambios al código, con aviso público antes de aplicarlos. Antes de la red principal, esa llave pasa a varias firmas.
- El contenido vive en nuestra base de datos. A la red va su código SHA-256, que prueba que no se alteró.

## Cómo correrlo

```bash
(cd contrato && cargo test)               # 110 pruebas de los dos contratos
(cd app && npm install && npm run dev)
```

La base se crea con [supabase/esquema.sql](supabase/esquema.sql). Arquitectura en [docs/arquitectura.md](docs/arquitectura.md) y funciones del contrato en [docs/contrato.md](docs/contrato.md).

```
contrato/    Contrato Soroban (Rust) y sus pruebas
app/         Web en React + Vite + TypeScript, pruebas y recorridos
supabase/    Base de datos y funciones del servidor
docs/        Contrato, transacciones, arquitectura, negocio, diseño y legales
```

## Cómo usamos Stellar Raven

[Stellar Raven](https://raven.stellar.org) nos acompañó en todo el proyecto, desde la idea hasta la auditoría.

- **Idea y producto.** Lo consultamos para decidir qué construir sobre Stellar. De ahí salió repartir el pago dentro del contrato en la misma transacción, cobrar en USDC con montos chicos y firmar mensajes con SEP-53 para crear la placa sin gastar.
- **Proyectos parecidos.** Analizamos qué hicieron otros proyectos de arte y de lealtad, qué funcionó y qué no. Por eso no lanzamos una moneda que cotice ni vendemos fracciones de obras.
- **Colección 001.** Nos ayudó a ordenar la curaduría de las obras de ejemplo.
- **Reparto.** La revisión con Raven encontró textos que decían mal el reparto de una muestra y los corregimos. En las muestras que permite el contrato, la sala se lleva hasta el 40% del pago total, UMBRAL el 20% y el artista conserva al menos el 40% ([bitácora, punto 21](docs/diseno/bitacora.md)).
- **Contratos.** Revisamos los dos contratos punto por punto contra la guía de seguridad de Raven, con firmas, reinicio, llamadas a otros contratos, desbordes, vencimiento de datos y bucles. Todo dio bien, y quedó la lista de lo que falta antes del dinero real ([auditoría con Raven](docs/auditorias/2026-11-28-stellar-raven.md)).
- **Verificación pública.** Siguiendo esa guía publicamos una [corrida pública](https://github.com/jfacundoayala/umbral/actions/runs/46139902038) que prueba que el código en la red es idéntico al del repo.

## Equipo

Facundo Ayala y Lucía Paz, de Resistencia, Chaco. El proceso de diseño y el cambio de rumbo hacia los museos están en la [bitácora](docs/diseno/bitacora.md) y su [continuación del 28/11](docs/diseno/bitacora-2026-11-28.md). Cuidado de las personas en los [términos de uso](docs/terminos.md) y la [política de privacidad](docs/privacidad.md).

© 2026 equipo UMBRAL. Todos los derechos reservados. El código se publica para revisión y evaluación. Ver [LICENSE](LICENSE).
