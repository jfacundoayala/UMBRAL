# UMBRAL

> Más gente en los museos. Más arte que se sostiene. Un museo vivo sobre Stellar, pensado para museos, galerías y la Bienal. Los museos arman su UMBRAL ABIERTO en la sala y en el celular, el 80% de cada huella va al artista, y quien participa queda nombrado junto a la obra.

**El problema tiene dos caras.** A los artistas locales les falta financiamiento. Al 58% de los artistas visuales de Argentina no le alcanza lo que gana con su arte ([AVAA](https://artishockrevista.com/2021/01/11/avaa-avances-y-proyectos-para-el-2021)). En Resistencia, Capital Nacional de las Esculturas por la [Ley 26.157](https://servicios.infoleg.gob.ar/infolegInternet/anexos/120000-124999/121593/norma.htm), hay más de 600 esculturas en la calle ([Bienal del Chaco](https://bienaldelchaco.org/2026/en-el-dia-del-escultor-chaqueno-presentaron-museo-a-cielo-abierto-la-nueva-plataforma-digital-del-patrimonio-escultorico-de-resistencia/)) y sus autores cobraron una sola vez. Y el público mira pero no se acerca. Los museos necesitan concurrencia, y la Bienal [reunió a más de 1,6 millones de personas en 2026](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/), que se fueron sin dejar rastro.

**La solución.** UMBRAL se ofrece a las instituciones, no a cada persona. El museo o la galería organiza su UMBRAL ABIERTO y la gente entra gratis. Cada persona paga su propia huella y el 80% va al artista. El museo, a lo sumo, paga la comisión de la red para que participar sea más fácil. Con la Bienal soñamos algo más grande, donde la gente deja donaciones para los escultores. Lo presencial es el centro. Lo virtual es la vidriera: quien no puede ir apoya desde el celular. Cada persona deja su huella, unas palabras sobre la obra, y su nombre queda junto a ella. El 80% de cada huella va al artista en el mismo pago, y todo queda registrado en Stellar.

**UMBRAL ABIERTO.** Así se llama la colaboración de UMBRAL con un museo de Resistencia, como el Museo de Medios o el MUBA. Es una exposición presencial y corta, de una noche o pocos días, abierta a quien quiera ir y que también se vive desde el celular. Tiene sus obras, su moneda propia con el nombre del museo, la lista de quienes fueron, lo que la gente dejó frente a cada obra y lo que juntaron sus artistas.

**UMBRAL × Bienal, el sueño.** La Bienal es otra cosa, más grande. Durante sus días, cada persona que pasa frente a una escultura puede dejar su huella y una donación para quien la talla, desde el predio o desde cualquier país. El 80% llega directo al escultor.

**Hackathon Sin Coordenada · FLAT 2026 (BAF × Stellar)** · Eje I · Arte, cruzado con memoria y territorio

## En una mirada

| Criterio | Dónde está |
|---|---|
| Problema | Arriba, con fuentes. A los artistas les falta financiamiento y a los museos, gente |
| Modelo | [Modelo de negocio](#modelo-de-negocio). El público entra gratis y paga su huella, el artista cobra el 80% y el museo trae la gente |
| Integración con Stellar | [Por qué blockchain](#por-qué-blockchain). Dos contratos en Soroban, pagos en USDC y XLM, firma de mensajes (SEP-53) |
| Validación | [Validación con personas de afuera](#validación-con-personas-de-afuera) |
| Impacto | [Impacto](#impacto) |
| Innovación | La moneda "Estuve ahí" que solo da el museo cara a cara, y el pago que llega al artista en la misma transacción |
| Lo que funciona hoy y lo que sigue | [MVP y hoja de ruta](#mvp-y-hoja-de-ruta) |
| Seguridad | [Auditoría con Stellar Raven](docs/auditorias/2026-11-28-stellar-raven.md) y [Cómo usamos Stellar Raven](#cómo-usamos-stellar-raven) |

## Links

| | |
|---|---|
| **Demo en vivo** | **[umbralmuseo.vercel.app](https://umbralmuseo.vercel.app)**. Se mira gratis y sin cuenta |
| Contrato | [`CBE4RP5R…J4ZM`](https://stellar.expert/explorer/testnet/contract/CBE4RP5RRN7HKZLQKYZKNZFVCGDOFB74JPWGGWSIAUNNLR3R3IUXJ4ZM) en la red de pruebas de Stellar |
| Código verificado | El wasm en la red es idéntico al del repo. [Corrida pública](https://github.com/jfacundoayala/umbral/actions/runs/46139902038) que cualquiera puede repetir |
| NFT "Estuve ahí" | [`CCBMAJDX…I3H4`](https://stellar.expert/explorer/testnet/contract/CCBMAJDXWRI56O2L744KQ74XQ4F5IVWZPO4T5Q3NVZFJXA5QU7DRI3H4), segundo contrato, con [el primer NFT emitido](https://stellar.expert/explorer/testnet/tx/ea9bb875bafa255d3d6758c88e79080e9414d7a23c3f1e02d938a2c64e30960e) |
| Una moneda, sin billetera | [El NFT Nº 1](https://umbralmuseo.vercel.app/#/sello/1), del UMBRAL ABIERTO de ejemplo pensado para el Archivo Histórico. Desde ahí, "Ver su colección" abre [las monedas de esa cuenta](https://umbralmuseo.vercel.app/#/coleccion/GA3QGQSDTCTZCZHVV3KHSHX2KLLOPSGDJHGV4MWVXQQKP7X35EFG44QC) y las obras que acompañó |
| Transacciones | Cada pago y cada reparto con su comprobante en [docs/txs.md](docs/txs.md) |
| Guion de la demo | [docs/demo-jurado.md](docs/demo-jurado.md) |
| Modelo de negocio | Precios, repartos, diferencias y hoja de ruta en [docs/modelo-de-negocio.md](docs/modelo-de-negocio.md) |
| Qué es, para la Bienal y los museos | [umbralmuseo.vercel.app/#/que-es](https://umbralmuseo.vercel.app/#/que-es), el modelo contado para un anfitrión |
| Auditoría con Stellar Raven | Los dos contratos revisados punto por punto con la guía de seguridad de Raven, en [docs/auditorias/2026-11-28-stellar-raven.md](docs/auditorias/2026-11-28-stellar-raven.md) |
| Validación | Entrevistas del 28/11, sin nombres, en [docs/validacion.md](docs/validacion.md) |

## Para quién es

El cliente es la institución, que arma el UMBRAL ABIERTO y trae la gente. El público entra gratis y paga su huella. Empezamos en Resistencia, Chaco, la ciudad de las esculturas.

| Quién | Qué gana |
|---|---|
| **Museos de Resistencia** (primera pata). Pensado para el Museo de Medios, el MUBA René Brusau, el Museo Histórico Ichoalay, el Archivo Histórico Monseñor José Alumni, el Museo del Hombre Chaqueño Ertivio Acosta y el Museo de Ciencias Naturales Augusto Schulz | Concurrencia. Arman su UMBRAL ABIERTO gratis para el público, ven cuántas personas fueron y qué sintieron frente a cada obra, y pueden pagar la comisión de la red de cada huella |
| **Galerías de arte** | Suman público con su propio UMBRAL ABIERTO. Lo que deja la gente sostiene a los artistas |
| **La Bienal**, de la Fundación Urunday (el cliente grande) | El sueño. Que el público de la Bienal deje su huella y una donación a cada escultor |
| **Escultores y artistas** | Financiamiento. Cobran el 80% de cada huella, mientras la obra sigue en la calle o en la sala |
| **Público** | Ser parte. Su nombre queda junto a la obra, como al pie de una escultura, y en cada UMBRAL ABIERTO al que va se lleva un NFT único a su nombre, una moneda con el diseño del lugar que no se transfiere y arma su colección |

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
2. **Quien llega muestra su código** y la sala registra la llegada, cara a cara. Con esa firma le emite su **NFT "Estuve ahí"**, una moneda con el diseño del lugar, única para esa persona y ese UMBRAL ABIERTO, que no se transfiere y queda en "Mi colección". Cada UMBRAL ABIERTO lo habilita UMBRAL en el contrato.
3. **Deja su huella** frente a la obra. La paga cada persona, 1 USD, y el 80% va al artista en el mismo pago.
4. **Su nombre queda junto a la obra**, en la ficha y en la placa, en "Acompañaron esta obra".
5. **El artista cobra** el 80% cuando quiere, directo a su billetera, sin pedir permiso.

Cada UMBRAL ABIERTO se ve en la página [Exposiciones](https://umbralmuseo.vercel.app/#/exposiciones), con su moneda, cuánta gente fue y sus obras. Fuera de cada UMBRAL ABIERTO, la web es la vidriera: cualquiera mira gratis y quien no puede ir apoya desde el celular, dejando su huella por 1 USDC. Una escultura en la calle también la recibe con una placa con QR, firmada por quien expuso la obra.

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
| Quien va al UMBRAL ABIERTO | Entra gratis y paga su huella (1 USD) | La moneda "Estuve ahí" y su nombre junto a la obra |
| El museo o la galería | A lo sumo, la comisión de la red de cada huella (centavos), para que participar sea más fácil. Hoy está en la hoja de ruta | Gente nueva en la sala, la lista de quiénes fueron y qué dijeron frente a cada obra |
| Quien expone | 2 USD por obra | Su obra en la colección y el 80% de cada huella |
| Quien no puede ir | Su huella desde el celular (1 USD) o un apoyo libre | Su nombre junto a la obra |
| UMBRAL | | El 20% de cada pago, en la misma transacción |

En la Bienal, el sueño, la gente deja una donación a cada escultor. Si el 1% del público de 2026 donara 1 USD, serían 16.000 donaciones y 12.800 USD directo a los escultores. El detalle, con precios y diferencias, está en [docs/modelo-de-negocio.md](docs/modelo-de-negocio.md).

## Por qué blockchain

| Pregunta | Respuesta |
|---|---|
| ¿Quién desconfía de quién? | El artista no tiene por qué confiar en que una plataforma o un museo le liquide lo que le corresponde |
| ¿Qué dispara algo en la red? | Dejar una huella, apoyar una obra o registrar la llegada a un UMBRAL ABIERTO. Cada una es una transacción firmada |
| ¿Quién cobra, y cuánto? | El artista el 80% y UMBRAL el 20%. En la muestra de una sala, el artista nunca menos del 30%. Los porcentajes están en el contrato |
| ¿Qué pasa si alguien miente? | No se puede cobrar el saldo de otro, publicar sin pagar ni inventarse un NFT de un UMBRAL ABIERTO al que no fue. Una placa trucha se nota porque no está firmada |

Sin la cadena, el pago dependería de la palabra de una plataforma. Con ella, el reparto, el registro de cada huella y cada sello son públicos y nadie los reescribe. En Stellar cada acción cuesta centavos y llega en segundos, así que un pago de un dólar tiene sentido.

| Componente de Stellar | Para qué |
|---|---|
| Contrato en Soroban (soroban-sdk 30) | Registra huellas, cobra y reparte en una sola transacción |
| USDC y XLM | Los pagos |
| Stellar Wallets Kit | Cada persona elige su billetera |
| Firma de mensajes (SEP-53) | Entrar sin contraseña y firmar gratis la placa con QR |
| Segundo contrato en Soroban, los NFT "Estuve ahí" ([`CCBMAJDX…I3H4`](https://stellar.expert/explorer/testnet/contract/CCBMAJDXWRI56O2L744KQ74XQ4F5IVWZPO4T5Q3NVZFJXA5QU7DRI3H4)) | Una moneda única por persona y por UMBRAL ABIERTO, con el diseño y el nombre de cada anfitrión. Cada anfitrión tiene su propio diseño, dibujado por Lucía, y cada NFT lleva su número. En la web la moneda se agarra y se gira en 3D, con su canto y su dorso. UMBRAL habilita cada uno, solo la emite el museo de la sala y solo a quien la sala registró, y lo comprueba el contrato principal. No se transfiere, porque prueba que estuviste. Hay 7 exposiciones de ejemplo, 6 UMBRAL ABIERTO pensados para el Museo de Medios, el Archivo Histórico, el MUBA, el Museo Histórico Ichoalay, el Museo del Hombre Chaqueño y el de Ciencias Naturales, y una pensada para la Bienal, con 22 obras y 29 monedas, en [UMBRAL ABIERTO](https://umbralmuseo.vercel.app/#/umbral-abierto). [El primero, emitido en la red de pruebas](https://stellar.expert/explorer/testnet/tx/ea9bb875bafa255d3d6758c88e79080e9414d7a23c3f1e02d938a2c64e30960e) |

## MVP y hoja de ruta

### Funciona hoy, en la red de pruebas de Stellar

| Qué | Dónde se ve |
|---|---|
| Mirar todo gratis y sin cuenta | Portada, Obras, cada ficha y UMBRAL ABIERTO |
| Exponer una obra (2 USDC o 20 XLM) | Subí lo tuyo |
| Dejar una huella (1 USDC o 10 XLM). El 80% va al artista en el mismo pago | La ficha de cada obra |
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

### Lo que sigue

1. **Piloto** con un museo de Resistencia y personas reales, con la ayuda del Instituto de Cultura, que acompaña a varios museos.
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
- **App.** 139 pruebas y 21 recorridos en el navegador, en celular y escritorio.
- **Base de datos.** 30 pruebas de acceso. El navegador no publica sin pago ni cambia ni borra nada.
- **Web publicada.** Revisada con Lighthouse y axe-core ([auditoría web](docs/auditorias/2026-11-28-web.md)).
- **Seguridad.** Los dos contratos, revisados con la guía de seguridad de Stellar Raven ([auditoría con Raven](docs/auditorias/2026-11-28-stellar-raven.md)) y en una [revisión manual](docs/auditorias/2026-11-28-contrato.md).

## Validación con personas de afuera

Entrevistas hechas el 28/11. No anotamos nombres, solo el rol. El registro completo y la guía para seguir probando están en [docs/validacion.md](docs/validacion.md).

| # | Quién (rol) | Qué pasó | Qué dijo | Qué cambiamos o confirmamos |
|---|---|---|---|---|
| 1 | Trabajador del Centro Cultural Leopoldo Marechal, del Instituto de Cultura del Chaco, que acompaña la Noche de los Museos | Entendió la idea y respondió muy bien. Nos pasó el contacto de quienes coordinan el Museo del Hombre Chaqueño y el Museo Indígena Chelaalapi. En el celular las imágenes se veían poco | Textual: "Todas estas instituciones pertenecen al Instituto de Cultura de la provincia del Chaco" | Fotos grandes en el celular. El Instituto acompaña a varios museos y nos abre puertas, pero cada museo tiene su nombre y su identidad, y el acuerdo es con cada uno |
| 2 | Escultor, amigo del equipo, ganador de concursos | Charla sobre el problema y la idea | No es textual, lo contó Facundo. Le ayudaría mucho conseguir inversión. Muchos escultores que ganaron concursos la están pasando mal, él incluido. Serviría para juntar recursos económicos y visibilidad | Confirma el problema. Refuerza financiar entre todos una obra nueva y las donaciones a cada escultor en la Bienal |
| 3 | El jurado de BAF, en la mentoría | Nos recomendó ofrecerlo a los museos y a la Bienal, no a cada persona, y que la tecnología no se note | | Cambiamos el modelo. El cliente es la institución y la web no usa palabras técnicas |

## Impacto

- **Artistas.** Cobran cada vez que alguien deja su huella, no una sola vez. Al 58% de los artistas visuales de Argentina no le alcanza lo que gana con su arte.
- **Museos.** Ganan gente nueva y saben quiénes fueron y qué sintieron frente a cada obra.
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
- **Reparto.** La revisión con Raven encontró textos que decían mal el reparto de una muestra y los corregimos. La sala se lleva hasta el 40% del pago total y el artista conserva al menos el 30% ([bitácora, punto 21](docs/diseno/bitacora.md)).
- **Contratos.** Revisamos los dos contratos punto por punto contra la guía de seguridad de Raven, con firmas, reinicio, llamadas a otros contratos, desbordes, vencimiento de datos y bucles. Todo dio bien, y quedó la lista de lo que falta antes del dinero real ([auditoría con Raven](docs/auditorias/2026-11-28-stellar-raven.md)).
- **Verificación pública.** Siguiendo esa guía publicamos una [corrida pública](https://github.com/jfacundoayala/umbral/actions/runs/46139902038) que prueba que el código en la red es idéntico al del repo.

## Equipo

Facundo Ayala y Lucía Paz, de Resistencia, Chaco. El proceso de diseño y el cambio de rumbo hacia los museos están en la [bitácora](docs/diseno/bitacora.md) y su [continuación del 28/11](docs/diseno/bitacora-2026-11-28.md). Cuidado de las personas en los [términos de uso](docs/terminos.md) y la [política de privacidad](docs/privacidad.md).

© 2026 equipo UMBRAL. Todos los derechos reservados. El código se publica para revisión y evaluación. Ver [LICENSE](LICENSE).
