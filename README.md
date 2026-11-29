# UMBRAL

> Más gente en los museos. Más arte que se sostiene. Un museo vivo sobre Stellar, pensado para museos, la Bienal y galerías de arte. Los museos arman su UMBRAL ABIERTO en la sala y en el celular, el 80% de cada huella va al artista, y quien participa queda nombrado junto a la obra.

**El problema tiene dos caras.** A los artistas locales les falta financiamiento. Al 58% de los artistas visuales de Argentina no le alcanza lo que gana con su arte ([AVAA](https://artishockrevista.com/2021/01/11/avaa-avances-y-proyectos-para-el-2021)). En Resistencia, Capital Nacional de las Esculturas por la [Ley 26.157](https://servicios.infoleg.gob.ar/infolegInternet/anexos/120000-124999/121593/norma.htm), hay más de 600 esculturas en la calle ([Bienal del Chaco](https://bienaldelchaco.org/2026/en-el-dia-del-escultor-chaqueno-presentaron-museo-a-cielo-abierto-la-nueva-plataforma-digital-del-patrimonio-escultorico-de-resistencia/)) y sus autores cobraron una sola vez. Y el público mira pero no se acerca. Los museos necesitan concurrencia, y la Bienal [reunió a más de 1,6 millones de personas en 2026](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/), que se fueron sin dejar rastro.

**La solución.** UMBRAL se ofrece a las instituciones, no a cada persona. El museo o la galería organiza su UMBRAL ABIERTO y paga la participación de quien va. Con la Bienal soñamos algo más grande, donde la gente deja donaciones para los escultores. Lo presencial es el centro. Lo virtual es la vidriera: quien no puede ir apoya desde el celular. Cada persona deja su huella, unas palabras sobre la obra, y su nombre queda junto a ella. El 80% de cada huella va al artista en el mismo pago, y todo queda registrado en Stellar.

**UMBRAL ABIERTO.** Así se llama la colaboración de UMBRAL con un museo de Resistencia, como el Museo de Medios o el MUBA. Es una exposición presencial y corta, de una noche o pocos días, abierta a quien quiera ir y que también se vive desde el celular. Tiene sus obras, su moneda propia con el nombre del museo, la lista de quienes fueron, lo que la gente dejó frente a cada obra y lo que juntaron sus artistas.

**UMBRAL × Bienal, el sueño.** La Bienal es otra cosa, más grande. Durante sus días, cada persona que pasa frente a una escultura puede dejar su huella y una donación para quien la talla, desde el predio o desde cualquier país. El 80% llega directo al escultor.

**Hackathon Sin Coordenada · FLAT 2026 (BAF × Stellar)** · Eje I · Arte, cruzado con memoria y territorio

## Links

| | |
|---|---|
| **Demo en vivo** | **[umbralmuseo.vercel.app](https://umbralmuseo.vercel.app)**. Se mira gratis y sin cuenta |
| Contrato | [`CBE4RP5R…J4ZM`](https://stellar.expert/explorer/testnet/contract/CBE4RP5RRN7HKZLQKYZKNZFVCGDOFB74JPWGGWSIAUNNLR3R3IUXJ4ZM) en la red de pruebas de Stellar |
| Código verificado | El wasm en la red es idéntico al del repo. [Corrida pública](https://github.com/jfacundoayala/umbral/actions/runs/46139902038) que cualquiera puede repetir |
| NFT "Estuve ahí" | [`CCBMAJDX…I3H4`](https://stellar.expert/explorer/testnet/contract/CCBMAJDXWRI56O2L744KQ74XQ4F5IVWZPO4T5Q3NVZFJXA5QU7DRI3H4), segundo contrato, con [el primer NFT emitido](https://stellar.expert/explorer/testnet/tx/ea9bb875bafa255d3d6758c88e79080e9414d7a23c3f1e02d938a2c64e30960e) |
| Una moneda, sin billetera | [El NFT Nº 1](https://umbralmuseo.vercel.app/#/sello/1), del UMBRAL ABIERTO de ejemplo pensado para el Instituto de Cultura del Chaco. Desde ahí, "Ver su colección" abre [las monedas de esa cuenta](https://umbralmuseo.vercel.app/#/coleccion/GA3QGQSDTCTZCZHVV3KHSHX2KLLOPSGDJHGV4MWVXQQKP7X35EFG44QC) y las obras que acompañó |
| Transacciones | Cada pago y cada reparto con su comprobante en [docs/txs.md](docs/txs.md) |
| Guion de la demo | [docs/demo-jurado.md](docs/demo-jurado.md) |
| Modelo de negocio | Precios, repartos, diferencias y hoja de ruta en [docs/modelo-de-negocio.md](docs/modelo-de-negocio.md) |
| Qué es, para la Bienal y los museos | [umbralmuseo.vercel.app/#/que-es](https://umbralmuseo.vercel.app/#/que-es), el modelo contado para un anfitrión |

## Para quién es

El cliente que paga es la institución. El público entra gratis. Empezamos en Resistencia, Chaco, la ciudad de las esculturas.

| Quién | Qué gana |
|---|---|
| **Museos de Resistencia** (primera pata). Pensado para el Museo de Medios, el Instituto de Cultura del Chaco, el MUBA René Brusau, el Museo Histórico Ichoalay, el Archivo Histórico Monseñor José Alumni, el Museo del Hombre Chaqueño Ertivio Acosta y el Museo de Ciencias Naturales Augusto Schulz | Concurrencia. Arman su UMBRAL ABIERTO, pagan la participación de quien va y ven cuántas personas fueron y qué sintieron frente a cada obra |
| **La Bienal**, de la Fundación Urunday (el cliente grande) | El sueño. Que el público de la Bienal deje su huella y una donación a cada escultor |
| **Galerías de arte** | Suman público con su propio UMBRAL ABIERTO y cargan su fondo para que más gente participe. Lo que se aporta sostiene a los artistas |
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

1. **El museo arma su UMBRAL ABIERTO y abre su fondo** en el contrato. Es presencial y abierto a quien quiera ir. También puede cargar el fondo una galería.
2. **Quien llega muestra su código** y la sala registra la llegada, cara a cara. Con esa firma le emite su **NFT "Estuve ahí"**, una moneda con el diseño del lugar, única para esa persona y ese UMBRAL ABIERTO, que no se transfiere y queda en "Mi colección". Cada UMBRAL ABIERTO lo habilita UMBRAL en el contrato.
3. **Deja su huella** frente a la obra. La paga el fondo del museo y lleva el sello "ESTUVE AHÍ", que no se consigue desde la casa.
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
| Segundo contrato en Soroban, los NFT "Estuve ahí" ([`CCBMAJDX…I3H4`](https://stellar.expert/explorer/testnet/contract/CCBMAJDXWRI56O2L744KQ74XQ4F5IVWZPO4T5Q3NVZFJXA5QU7DRI3H4)) | Una moneda única por persona y por UMBRAL ABIERTO, con el diseño y el nombre de cada anfitrión. Cada anfitrión tiene su material, su borde y su color, y cada NFT lleva su número y un guilloché propio que sale de ese número, así no hay dos iguales. UMBRAL habilita cada uno, solo la emite el museo de la sala y solo a quien la sala registró, y lo comprueba el contrato principal. No se transfiere, porque prueba que estuviste. Hay 7 exposiciones de ejemplo, 6 UMBRAL ABIERTO pensados para el Museo de Medios, el Instituto de Cultura del Chaco, el MUBA, el Museo Histórico Ichoalay, el Museo del Hombre Chaqueño y el de Ciencias Naturales, y una pensada para la Bienal, con 22 obras y 29 monedas, en [UMBRAL ABIERTO](https://umbralmuseo.vercel.app/#/umbral-abierto). [El primero, emitido en la red de pruebas](https://stellar.expert/explorer/testnet/tx/ea9bb875bafa255d3d6758c88e79080e9414d7a23c3f1e02d938a2c64e30960e) |

## Real y simulado

| Real | De prueba o de ejemplo |
|---|---|
| Contrato desplegado, con sus repartos, pisos, fondos de sala y sellos | El dinero, USDC y XLM de la red de pruebas |
| Cada pago y cada cobro, con su comprobante en Stellar Expert | Los museos y salas de la demo. Los ejemplos son de la red de pruebas, pensados para esos lugares |
| Base de datos, reglas de acceso y funciones del servidor | |
| Las obras de la Colección 001, curada por Lucía | |
| La web entera: portada, Obras, Exposiciones, la ficha de cada obra, exponer, dejar huella, apoyar y cobrar | |
| Mi colección y la colección pública de cada cuenta, en `#/coleccion/` seguida de la cuenta | |
| La pantalla de la puerta de cada UMBRAL ABIERTO, donde la sala escanea el QR de quien llegó, registra su llegada y le da la moneda | Las 7 exposiciones y sus 29 monedas son de ejemplo |

## Calidad

- **Contratos.** 100 pruebas del contrato principal (repartos, piso del artista, muestras, firmas, montos absurdos) y 10 del de los NFT, contra el contrato principal real (solo UMBRAL ABIERTO habilitados, solo emite el museo, solo a quien la sala registró, uno por persona y por UMBRAL ABIERTO, no se transfiere).
- **App.** 138 pruebas y 19 recorridos en el navegador, en celular y escritorio.
- **Base de datos.** 30 pruebas de acceso. El navegador no publica sin pago ni cambia ni borra nada.
- **Web publicada.** Revisada con Lighthouse y axe-core ([auditoría web](docs/auditorias/2026-11-28-web.md)).

## Validación con personas de afuera

Cinco personas de afuera del equipo prueban la web solas, sin explicación, con la [guía de pruebas](docs/guia-pruebas.md).

| # | Quién (rol) | Qué logró | Dónde se trabó | Qué dijo, textual | Qué cambiamos |
|---|---|---|---|---|---|
| 1 | Trabajador del Centro Cultural Leopoldo Marechal, del Instituto de Cultura del Chaco, que acompaña la Noche de los Museos (entrevista del 28/11) | Entendió la idea y respondió muy bien. Nos pasó el contacto de quienes coordinan el Museo del Hombre Chaqueño y el Museo Indígena Chelaalapi | En el celular las imágenes se veían poco | "Todas estas instituciones pertenecen al Instituto de Cultura de la provincia del Chaco" | Fotos grandes en el celular. Y en el modelo, el Instituto de Cultura como puerta a varios museos a la vez |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |

## Lo que sigue

- Un piloto con un museo de Resistencia, y después la Bienal.
- Galerías de arte que organicen su propio UMBRAL ABIERTO.
- Financiar entre todos una obra nueva, con los nombres de quienes aportaron en la placa.
- El museo paga también la comisión de la red, así quien participa no necesita saldo.
- Cuenta con la huella digital del celular, sin palabras secretas.
- Beneficios en comercios para quien tiene el sello de un UMBRAL ABIERTO.
- La red principal de Stellar con USDC real, después de una revisión externa del contrato.
- Museos y galerías de todo el país y, más adelante, de afuera.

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

## Cómo usamos Raven

Lo consultamos para decidir cómo armar el proyecto sobre Stellar, para analizar proyectos parecidos, para curar la Colección 001 y para revisar el contrato, los permisos y el reparto. De esas consultas salieron cambios concretos, como la verificación pública del contrato.

## Equipo

Facundo Ayala y Lucía Paz, de Resistencia, Chaco. El proceso de diseño y el cambio de rumbo hacia los museos están en la [bitácora](docs/diseno/bitacora.md) y su [continuación del 28/11](docs/diseno/bitacora-2026-11-28.md). Cuidado de las personas en los [términos de uso](docs/terminos.md) y la [política de privacidad](docs/privacidad.md).

© 2026 equipo UMBRAL. Todos los derechos reservados. El código se publica para revisión y evaluación. Ver [LICENSE](LICENSE).
