# Modelo de negocio y hoja de ruta

El detalle que el [README](../README.md) resume.

## Modelo de negocio

UMBRAL se ofrece a instituciones, no a cada persona: museos, la Bienal y galerías de arte. Está pensado para ellas. Los ejemplos son de la red de pruebas, pensados para esos lugares. Lo presencial es el centro y lo virtual es la vidriera, donde quien no puede ir apoya desde el celular. UMBRAL no cobra suscripción ni vende publicidad. Vive de una parte de cada participación.

**El reparto desde el 30/11/2026.** En una exposición, UMBRAL tiene fijo el 30% de cada huella. La institución acuerda su parte en cada exposición y el artista recibe el resto. El acuerdo de base es 35% para la institución, 35% para el artista y 30% para UMBRAL. Sumarse no le cuesta nada a la institución, es una colaboración y UMBRAL gana solo con su parte. Los artistas entran sobre todo a través de una institución, y también pueden exponer por su cuenta (10 USDC). El contrato de la red de pruebas ya permite este reparto con una muestra (`abrir_muestra` y `aceptar_muestra`). Los porcentajes se revisan con el estudio de comisiones de galerías, museos y plataformas.

La tabla de abajo es lo que cobra hoy el contrato. El 05/12/2026 corrió una exposición completa al 35/35/30, con el cobro del museo y del artista ([comprobantes](proyecto.md#3-cómo-funciona-paso-a-paso)).

| Acción | Precio | Artista | UMBRAL | Sala |
|---|---|---|---|---|
| Mirar y guardar favoritos | Gratis | — | — | — |
| Entrar al UMBRAL ABIERTO y llevarse la moneda "Estuve ahí" | Gratis | — | — | — |
| Exponer una obra en la web, fuera de un UMBRAL ABIERTO presencial (lo paga el artista) | 10 USDC | — | 100% | — |
| Exponer una obra en un UMBRAL ABIERTO presencial (el museo y sus artistas firmantes) | Gratis | — | — | — |
| Dejar una huella frente a una obra, fuera de una exposición (la paga cada persona) | 5 USDC | 65% (80% hasta el 5/12/2026) | 35% | — |
| Apoyar (aporte libre, sin texto) | Libre | 65% (igual que la huella fuera de una exposición) | 35% | — |
| Huella durante una exposición de una institución | 5 USDC | 35% (el contrato nunca baja del 30%) | 30% | 35% (el contrato permite hasta 40%) |

- **Los precios son en USDC.** Quien tiene XLM también puede pagar: hoy el contrato cobra un monto fijo en XLM (100 por exponer y 50 por cada huella), que se ajusta a mano.
- **Quien va entra gratis y paga su propia huella.** La colaboración del museo con UMBRAL se llama UMBRAL ABIERTO, una exposición presencial y corta, abierta a quien quiera ir. Al llegar, la sala registra la visita y la persona recibe gratis su NFT "Estuve ahí", uno por persona y por UMBRAL ABIERTO, que no se transfiere. Si deja una huella sobre una obra, la paga ella (5 USDC) y se reparte en el momento: 35% al museo, 35% al artista y 30% a UMBRAL. Cada UMBRAL ABIERTO tiene su moneda, con el diseño que Lucía dibujó para ese lugar (una cámara, una vasija, un rostro tallado, una rama, unas cartas, una hoja, arcos de piedra) y el nombre del anfitrión. Cada NFT lleva su número, y al darlo vuelta dice "Estuve ahí". La comisión de la red la paga UMBRAL, porque son centavos: ya funciona con una transacción patrocinada.
- **El público paga su huella y no cobra.** Cobra el artista que expuso la obra. El museo no paga la huella de cada persona.
- **Muestras de salas y museos:** UMBRAL abre la muestra a pedido de la sala, por hasta 180 días. Durante la muestra UMBRAL se queda con el 30%, la sala con su parte, que se fija por muestra según lo que aporta (difusión, lugar, público), y el artista con el resto. El artista firma viendo el porcentaje. Sin su firma, su obra no entra en la muestra. El contrato nunca lo deja por debajo del 30%. Si la sala no cobra nada (0%), rige el reparto de fuera de una exposición: 65% y 35%.

**El acuerdo de base con cada institución:** 35% para la institución, 35% para el artista y 30% para UMBRAL. La institución es el cliente principal, así que se lleva lo mismo que el artista.

**Lo que deja un UMBRAL ABIERTO** (huellas de 5 USD, 35% institución, 35% artistas, 30% UMBRAL):

| Huellas | Institución | Artistas | UMBRAL | Total |
|---|---|---|---|---|
| 50 | 87,5 USD | 87,5 USD | 75 USD | 250 USD |
| 100 | 175 USD | 175 USD | 150 USD | 500 USD |
| 200 | 350 USD | 350 USD | 300 USD | 1.000 USD |
| 500 | 875 USD | 875 USD | 750 USD | 2.500 USD |

Una persona puede dejar varias huellas, una por cada obra que le mueve algo.

**Una cuenta de ejemplo.** Una sala con 30 obras que juntan 300 huellas en un mes: dentro de una exposición, 525 USDC para la institución, 525 USDC para los artistas y 450 USDC para UMBRAL. Fuera de una exposición, 975 USDC para los artistas y 525 USDC para UMBRAL, más 300 USDC por exponer las 30 obras. Hoy los costos fijos son casi cero (base de datos y web en planes gratuitos, y cada acción paga a la red unos centavos, hasta 4 en la red de pruebas, que paga UMBRAL). Los primeros clientes a buscar son los museos de Resistencia. El grande es la Fundación Urunday, con el Museo de las Esculturas Urbanas del Mundo (MUSEUM) y la Bienal. Después vienen las galerías de arte, con su propio UMBRAL ABIERTO. El público pone el volumen con sus huellas y la institución pone la sala, las obras y la convocatoria.

## Qué ve el museo

Lo que busca el museo es concurrencia, y la tiene que poder medir. La página [Exposiciones](https://umbralmuseo.vercel.app/#/exposiciones) muestra esto para cada una, calculado en vivo y no escrito a mano.

| Qué ve | De dónde sale |
|---|---|
| Cuántas personas fueron y cuántas monedas se emitieron, desde qué fecha | El contrato de los NFT "Estuve ahí" |
| Quiénes fueron, por número de moneda. Cada número abre su NFT y desde ahí la colección pública de esa cuenta | El contrato de los NFT |
| Cuánto recaudaron sus obras y cuánto de eso fue para sus artistas | Las huellas publicadas en esas obras, por el precio de una huella y el reparto que lee del contrato principal |
| Qué dijo la gente frente a cada obra | Las huellas de cada ficha y su hilo |

En los 7 ejemplos de la red de pruebas se ve, por ejemplo, "4 personas fueron · 4 monedas entregadas", junto con lo que juntaron sus obras y cuánto de eso fue para sus artistas. Son datos de ejemplo, de la red de pruebas, pensados para esos lugares.

## El incentivo de quien participa

El público no cobra. Participa por ser parte, y eso tiene que valer algo concreto. Lo pensamos en dos capas.

**"Estuve ahí", para quien va.** Es la moneda de cada UMBRAL ABIERTO. Es gratis, única por persona y por UMBRAL ABIERTO, y no se vende ni se transfiere. Su valor no está en un precio, está en lo que da. Hoy es la constancia de que fuiste. Lo que puede dar todavía no está hecho y va en la [hoja de ruta](#lo-que-sigue), por ejemplo:

- el nombre de la persona en la placa de la obra,
- prioridad para el próximo UMBRAL ABIERTO,
- beneficios en comercios de la zona,
- votar qué obra nueva se financia.

**"Acompañé", para quien está lejos** (propuesta, todavía no está hecha). La mayor parte del público posible no puede ir a Resistencia. Quien está lejos aporta para financiar entre todos una obra nueva, y su nombre queda en la placa. Es mecenazgo, no inversión. No promete ganancias.

**Por qué no un NFT para revender.** Lo miramos y no conviene.

- Si se puede vender, deja de probar que la persona estuvo, porque se compra.
- El caso de museo más conocido salió mal. El Belvedere de Viena puso a la venta 10.000 fragmentos de "El beso" de Klimt a 1.850 € cada uno. Vendió unos 2.415 y juntó cerca de 4,8 millones de €. Hoy se revenden a unos 89 € ([musermeku](https://musermeku.org/museums-nft/)).
- Los programas de NFT apoyados solo en coleccionar cerraron. Starbucks Odyssey cerró en 2024 por complejo y con poco valor percibido ([Econsultancy](https://econsultancy.com/starbucks-nft-loyalty-lessons)). Nike cerró RTFKT en 2025 y los dueños se quedaron sin lo prometido ([Crypton](https://www.cryptonnft.com/case-studies/nike-rtfkt-shutdown-case-study/)).
- Las insignias de asistencia que funcionan, como POAP, son un recuerdo y no una inversión.
- Por eso la moneda de quien fue nunca se vende. Una edición para coleccionistas, aparte y con regalía para el artista, queda para más adelante, con revisión legal antes.

**Por qué no tokenizar obras, por ahora.** Vender fracciones de una obra con expectativa de ganancia probablemente sea un valor negociable. En Argentina la CNV regula a quienes prestan servicios con activos virtuales, y a los activos solo si son valores negociables ([CNV](https://www.argentina.gob.ar/cnv/advertencia-al-publico-sobre-inversiones-en-activos-virtuales)). El régimen de tokenización es un entorno de prueba de un año ([CNV, nuevo régimen](https://www.argentina.gob.ar/noticias/nuevo-regimen-de-tokenizacion)). Haría falta un intermediario registrado y asesoría legal. Queda como etapa futura.

## Qué nos diferencia

UMBRAL no es un marketplace ni un museo virtual para mirar. **No vende obras: vende participación.** Una huella no se compra para revenderla: no hay especulación, solo gente que dice algo sobre una obra y un pago que vuelve a quien la hizo.

| | Marketplaces de arte y NFT | Museos virtuales | Propinas y membresías | UMBRAL |
|---|---|---|---|---|
| Qué se paga | La obra, una vez | Nada, o una entrada | Apoyo a la persona | Continuar una obra concreta |
| Sirve para arte que no se vende (escultura en la calle, mural) | No | Solo para mirarlo | No queda ligado a la obra | **Sí: es el caso central** |
| Qué recibe el artista | Una venta | Nada | Propinas | **65% de cada huella y de cada apoyo, al momento** (35% si está en la exposición de un museo; nunca bajo 30%) |
| Qué queda de quien participa | Un dueño | Una visita | Un pago | **Su palabra, firmada y unida a la obra** |

1. **El arte de la calle empieza a cobrar.** Una escultura en una plaza no tiene comprador. Con la **placa con QR** pegada al lado, quien la tiene enfrente escanea, deja su huella desde el celular y el 65% va a quien la hizo.
2. **La placa no se puede falsificar.** La crea y la firma con su billetera quien expuso la obra. Al escanearla, UMBRAL comprueba la firma y muestra un código que tiene que coincidir con el de la placa. Si alguien pega una placa trucha, la ficha avisa que no está firmada. Y aunque copien el código, el contrato le paga siempre a la cuenta registrada de la obra.
3. **La obra muestra lo que hace sentir.** Cada huella sale de la que continúa y alrededor de la obra se arma un hilo de huellas. El artista ve qué generó su obra, no un número de "me gusta".
4. **Presencia real.** Cada UMBRAL ABIERTO es abierto, va quien quiera. Para el sello, la sala escanea al llegar el código de quien está ahí: quien llega abre "Mi código para el UMBRAL ABIERTO" (un QR con su cuenta) y la sala, desde "Registrar a quien llega", lo escanea y firma. Con ese registro, la persona recibe su NFT "Estuve ahí", comprobable en la red. Si deja una huella, la paga ella. Cada UMBRAL ABIERTO es una sala que UMBRAL habilita con su nombre, y el NFT solo se emite si la sala registró a esa persona, uno por persona y por UMBRAL ABIERTO. Como el registro se hace cara a cara, ni el sello ni el NFT se consiguen desde la casa. La página "Exposiciones" muestra el historial de cada uno: cuántas personas fueron, qué monedas se emitieron y qué obras quedaron.
5. **Cuentas claras.** La página "Cuentas claras" y cada ficha muestran el reparto leído en vivo del contrato, no escrito a mano: qué % va a quien hizo la obra, cuánto queda para UMBRAL, los precios, los enlaces al contrato y a la cuenta de UMBRAL, y lo que todavía puede cambiar. Lo contamos antes de que alguien lo encuentre en el código.
6. **Se entiende sin explicar.** La portada abre con una frase, "Abre una exposición con UMBRAL. La gente vuelve, tus artistas cobran y tu institución también.", los dos caminos (vengo a mirar o tengo un museo o una galería) y los UMBRAL ABIERTO, cada uno con su moneda y sus obras adentro. No hace falta saber qué es una blockchain.

## UMBRAL ABIERTO y la Bienal

> La exposición es temporal. La experiencia puede continuar.

UMBRAL ABIERTO es una colaboración de UMBRAL con un museo. Una exposición presencial y corta, de una noche o pocos días, abierta a quien quiera ir y que también se vive desde el celular. Tiene sus obras, su moneda propia con el nombre del museo, la lista de quienes fueron, lo que la gente dejó frente a cada obra y lo que juntaron sus artistas. También puede hacerlo una galería.

La Bienal es el sueño: una colaboración de UMBRAL con la Bienal, donde en los días de la Bienal la gente deja donaciones para los escultores.

Cada obra física lleva su placa con QR, y quien la escanea ve su hilo de huellas sin cuenta y puede dejar su huella. Cuando la muestra se desmonta, la colección y sus huellas siguen en el museo digital.

## Hoja de ruta

Qué funciona hoy en la red de pruebas y qué es de ejemplo está en el [README](../README.md#real-vs-de-ejemplo). En la portada, además, la gente que fue a cada UMBRAL ABIERTO está simulada (120, 86, 143…) para mostrar cómo se vería con concurrencia real, y la web lo aclara. En la red quedan solo las monedas que emitimos de verdad.

### Lo que sigue

Cada etapa abre la siguiente.

| Etapa | Qué es |
|---|---|
| 1. Piloto en dos museos | Un UMBRAL ABIERTO chico en cada uno, con personas reales y obras autorizadas, en dos museos de Resistencia, en la red principal y con topes. Nos ayuda el Instituto de Cultura del Chaco, que acompaña a varios museos de la provincia. El acuerdo se hace con cada museo, que tiene su nombre, su identidad y la autoridad sobre sus piezas. Nos gustaría empezar con el MUBA, el Museo de Medios de Comunicación o el Museo del Hombre Chaqueño. |
| 2. La comisión la paga UMBRAL (hecho) | Desde el 05/12/2026 UMBRAL paga la comisión de la red de las acciones del público y del cobro (huella, apoyo, moneda, cobrar) con una transacción patrocinada (fee bump), así nadie tiene que comprar XLM para comisiones. Una huella paga unos 4 centavos de dólar de comisión. La huella la sigue pagando cada persona. Falta la otra mitad: entrar con passkeys, sin billetera. |
| 3. Beneficios de la moneda | Que la moneda "Estuve ahí" dé algo concreto, como prioridad en el próximo UMBRAL ABIERTO, beneficios en comercios de la zona o votar qué obra se financia. Sigue siendo gratis y sin precio. |
| 4. Edición para coleccionistas | Una pieza aparte de la moneda de quien fue, que sí se puede vender y que le deja una regalía al artista en cada reventa. Antes, revisión legal, porque en Argentina la CNV regula a quienes prestan servicios con activos virtuales. |
| 5. Financiar entre todos una obra | "Acompañé". Quien está lejos aporta para una obra nueva y su nombre queda en la placa. Es mecenazgo, no inversión. |
| 6. El sueño, la Bienal | Ofrecerle UMBRAL a la Fundación Urunday para el MUSEUM y la próxima Bienal Internacional de Escultura del Chaco. En los días de la Bienal, la gente deja donaciones para los escultores. |
| 7. Dinero real | Red principal de Stellar con un piloto acotado en dos museos (plan de 30 días), con la llave del administrador en varias firmas y revisión de seguridad propia. La auditoría externa del Audit Bank viene antes de abrir sin topes. Ver [mainnet.md](mainnet.md). |
| Más ciudades, el país y el mundo | Más museos y galerías de Resistencia. Después Corrientes, al otro lado del puente, y Mendoza, donde se hace el hackathon en el que nació UMBRAL. Más adelante otras provincias y toda la Argentina, cada UMBRAL ABIERTO con la identidad de su lugar. Y por qué no, más adelante, museos, galerías y bienales de todo el mundo. |

No lanzamos una moneda que cotice ni vendemos fracciones de obras.

Con comunidades y saberes tradicionales, las decisiones se toman con quienes los portan: autoría, consentimiento y qué se publica se acuerdan antes.
