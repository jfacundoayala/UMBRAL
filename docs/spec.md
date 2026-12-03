# UMBRAL — Especificación

Qué es UMBRAL, qué se decidió y qué funciona hoy. Si otro documento dice otra cosa, vale lo que dice acá.
Cada cambio se anota al final, con fecha y motivo.

Última actualización: 28/11/2026.

## Núcleo: lo que no se contradice

1. Leer es gratis y sin cuenta, siempre.
2. Entrar al UMBRAL ABIERTO y llevarse la moneda es gratis. Dejar una huella se paga, 2 USD, y la paga cada persona.
3. El artista que expuso la obra cobra su parte de cada huella en el mismo pago: todo menos el 20% de UMBRAL y, si hay exposición, la parte de la institución. El público no cobra. El museo no paga la huella de cada persona, a lo sumo pagará la comisión de la red (hoja de ruta).
4. El dinero de cada artista queda anotado a su nombre en el contrato y lo retira él, sin pedirnos permiso.
5. A la red va un código del contenido, nunca el contenido.
6. Pensado para museos, la Bienal y galerías de arte como anfitriones, y para artistas y público como quienes usan la interfaz. Sirve para obras, objetos, esculturas y artesanías, de artistas conocidos, locales, artesanos o under. Empezamos en Resistencia, Chaco, la ciudad de las esculturas.
7. Lo presencial es el centro. Quien va a un UMBRAL ABIERTO se lleva una moneda única, "Estuve ahí". Lo virtual es la vidriera para quien no puede ir.
8. No prometemos lo que no hacemos: lo simulado se avisa.

## 1. Qué somos

UMBRAL — "Más allá de lo tangible". Más gente en los museos y más arte que se sostiene. Un museo o una galería arma con UMBRAL su UMBRAL ABIERTO, una exposición presencial y corta, de una noche o pocos días. En la Bienal, el sueño, la gente deja donaciones para los escultores. El público entra gratis y en la puerta se lleva gratis la moneda "Estuve ahí" del lugar, única y numerada. Frente a la obra deja su huella, unas palabras sobre lo que sintió. Cada huella la paga quien la deja, su nombre queda junto a la obra y el pago se reparte entre quien creó, la institución y UMBRAL.

## 2. Qué problema resolvemos

- El artista cobra una sola vez (o nunca) y no se entera de lo que provoca su obra.
- Lo que la gente siente o recuerda frente a una obra no queda en ningún lado.
- Las redes muestran la obra un día y la entierran; el artista depende de que una plataforma le liquide.

## 3. Cómo lo resolvemos

1. Leer es gratis y sin cuenta.
2. Exponer una obra cuesta 2 USDC. Quien paga con XLM paga hoy 20 XLM.
3. Dejar una huella frente a una obra cuesta 2 USDC (20 XLM si se paga con XLM). UMBRAL recibe el 20% y el resto va al artista que expuso la obra y, si hay exposición, a la institución.
4. Quien quiera apoya con el monto que elija.
5. El contrato anota a nombre del artista lo que le toca y el artista lo retira cuando quiere.
6. La ficha de cada obra muestra quiénes la acompañaron y qué dijeron.
7. En cada UMBRAL ABIERTO, el museo registra a quien llegó y le da una moneda "Estuve ahí": un NFT en Stellar que no se vende ni se transfiere. Las monedas de cada persona quedan en Mi colección.

## 4. Para quién

| Quién | Qué hace | Por qué le sirve |
|---|---|---|
| Anfitriones: museos, la Bienal y galerías de arte | Museos y galerías arman su UMBRAL ABIERTO, presencial y corto. La Bienal suma a sus escultores en sus días | Más gente en la sala, y un registro público de cuántos fueron y qué dejaron |
| Artistas | Exponen su obra | Cobran su parte de cada huella y ven el mapa de lo que su obra provoca |
| El público | Mira, va al UMBRAL ABIERTO y deja su huella | Lee gratis. Si va, se lleva la moneda y su nombre queda junto a la obra |

Empezamos en Resistencia, Chaco, la ciudad de las esculturas, pensado para sus museos, el Museo de las Esculturas Urbanas del Mundo (MUSEUM) y la Bienal. Después, Corrientes, Mendoza (donde se hace el hackathon), otras provincias, toda la Argentina y, por qué no, el mundo.
Los 7 ejemplos de la web (6 UMBRAL ABIERTO y la Bienal) son de la red de pruebas, pensados para esos lugares.

## 5. Por qué blockchain y por qué Stellar

- Las reglas del reparto son públicas y el saldo del artista no depende de que nosotros le paguemos.
- El registro (quién, de qué huella nació, cuándo) lo comprueba cualquiera.
- Stellar: cada acción paga a la red unos centavos (2 a 3 en la red de pruebas, aparte del precio) y llega en segundos.
- Para la gente no tiene que ser técnico: se entra eligiendo una billetera en una ventana (Stellar Wallets Kit), y más adelante con correo. Las palabras son "huella", "continuar", "apoyar", "cobrar".

## 6. Modelo de negocio (decidido)

| Acción | Precio | UMBRAL | Autores |
|---|---|---|---|
| Leer | Gratis | — | — |
| Llevarse la moneda "Estuve ahí" en la puerta | Gratis | — | — |
| Exponer una obra | 2 USDC | 100% | — |
| Dejar una huella frente a una obra | 2 USDC | 20% | El resto al artista (y a la institución, si hay exposición) |
| Responder una huella (el contrato lo permite, no es el centro) | 2 USDC | 20% | El resto al artista original. Quien respondió no cobra |
| Apoyar cualquier huella | Libre | 20% | El resto al artista de esa obra |

### La muestra con fecha de una sala (programada en el contrato; nombre a confirmar)

Nombre provisorio: convocatoria, apertura o temporada.

- Una sala convoca a dejar huellas alrededor de una muestra, con una consigna y fechas de inicio y de fin.
- La sala no paga por abrir. El contrato le permite cargar un fondo que pague las huellas de quienes registra, pero en el modelo actual no lo usamos: cada persona paga su huella y el museo, a lo sumo, pagará la comisión de la red (hoja de ruta).
- Cualquiera puede sumar al fondo: un comercio, un vecino, una marca. Es un padrino: gana visibilidad (su nombre aparece en la muestra), no dinero.
- Mientras dura, la sala recibe una parte de cada continuación hecha ahí. Esa parte se acuerda para cada muestra, entre 0% y 40%, según el peso del museo, su público y su alcance. Sale de la parte del artista, que con ese tope nunca baja del 40%. UMBRAL sigue en 20%. Ejemplos: muestra común, 50% artista, 30% sala, 20% UMBRAL; museo de mucho peso, 40% artista, 40% sala, 20% UMBRAL.
- Al cerrar, el hilo de huellas queda sellado como la obra colectiva de esa muestra, con su comprobante público.
- Lo que no se usó del fondo lo puede retirar la sala que lo cargó (`retirar_fondo`).

Programado en el contrato: UMBRAL abre la muestra a pedido de la sala, dura como mucho 180 días, una sala no tiene dos a la vez, y la parte de la sala (de 0% a 40%, publicada al abrir la muestra) sale de la parte del artista, y UMBRAL sigue en 20%. El reparto de la muestra vale para las obras de un artista solo si ese artista lo aceptó con su firma, viendo el porcentaje; sin su firma, ese artista queda afuera de la muestra: su obra no aparece ahí, no lleva el sello y no recibe la difusión de la sala; sigue en UMBRAL con el reparto de siempre. Una obra entra a una muestra cuando la sala la eligió y el artista firmó. El acuerdo entre la sala y UMBRAL es anterior y no depende de cada artista. El cierre sellado y el fondo mínimo no están programados.

Cómo se elige la parte de la sala, por lo que la sala aporta:

| La sala aporta | Su parte |
|---|---|
| Solo difusión o espacio virtual | hasta 10% |
| Lugar físico y difusión | hasta 20% |
| Lugar, difusión y público comprobado | hasta 30% |
| Todo lo anterior en una institución con convocatoria grande | hasta 40% |

La transmisión en vivo se define en conjunto, caso por caso.

Los precios son una hipótesis: no están validados con gente real.

### La moneda de cada UMBRAL ABIERTO

- Cada UMBRAL ABIERTO tiene su moneda, con el diseño que Lucía dibujó para ese lugar (app/public/monedas) y el nombre del anfitrión. Un tema sin diseño propio se dibuja con su forma, su borde, su metal y su color (app/src/Moneda.tsx).
- Cada NFT lleva su número. La moneda se agarra y se gira en 3D, y su dorso dice "Estuve ahí, constancia de presencia".
- Una por persona y por UMBRAL ABIERTO. La firma el museo, que vio llegar a la persona. UMBRAL habilita antes cada UMBRAL ABIERTO.
- No se vende ni se transfiere, porque prueba que esa persona estuvo ahí. No es una inversión.
- Más adelante, una segunda capa para quien no puede ir, "Acompañé", que financia una obra nueva. Es una propuesta y no está programada. El detalle está en [modelo-de-negocio.md](modelo-de-negocio.md).

### Idea a futuro: una escultura nueva hecha entre todos (no entra en esta entrega)

- La comunidad junta fondos para encargar una escultura nueva. Cada aporte es una huella: el hilo de huellas de la obra empieza antes de que la obra exista.
- El dinero queda en custodia y se libera al escultor por etapas (boceto, avance, emplazamiento). Para eso sirve Trustless Work.
- Los padrinos ganan visibilidad, no dinero.
- Emplazarla en la calle depende del municipio y de quien cuida el patrimonio escultórico. Sin ese permiso no se promete un lugar.
- Los aportes son donaciones para una obra, no una inversión.

## 7. Qué es real hoy

| Parte | Estado |
|---|---|
| Contrato principal (Soroban, soroban-sdk 30) | Hecho. 100 pruebas pasan. Desplegado en la red de pruebas: `CBE4RP5RRN7HKZLQKYZKNZFVCGDOFB74JPWGGWSIAUNNLR3R3IUXJ4ZM`. |
| Contrato de los NFT "Estuve ahí" | Hecho. 10 pruebas pasan, contra el contrato principal real. Desplegado en la red de pruebas: `CCBMAJDXWRI56O2L744KQ74XQ4F5IVWZPO4T5Q3NVZFJXA5QU7DRI3H4`. 7 ejemplos (6 UMBRAL ABIERTO y la Bienal), con 22 obras y 29 monedas emitidas. |
| App real (`app/`) | Hecha: portada, Obras, Exposiciones, hilo de huellas, ficha, exponer, continuar, apoyar, cobrar, favoritos, Mi colección y la pantalla de la puerta (escanear el QR, registrar y dar la moneda). Probada de punta a punta en la red de pruebas el 27/11/2026 (abrir 20 XLM, continuar 10, apoyar 5, la artista cobró 10,5 y su saldo quedó en 0). Guion en `docs/demo-jurado.md`, guía para quienes prueban en `docs/guia-pruebas.md`. También: audio y placa con QR firmada. 138 pruebas de la app y 21 recorridos en el navegador. |
| Servidor: retirar | Hecho: borra el contenido de una huella solo si en la red figura retirada. Probado. |
| Base de datos (Supabase, proyecto `umbral`) | Hecha: `supabase/esquema.sql` aplicado. 30 pruebas de reglas de acceso pasan. |
| Servidor: publicar | Hecho: publica una huella solo si el pago está en la red y el contenido coincide con el código. Probado con un pago real en la red de pruebas. |
| Servidor: favoritos | Hecho: guarda o quita un favorito solo con la firma de la billetera (SEP-53). Probado. |
| Comprobantes en la red de pruebas | Hechos: los dos contratos, los ejemplos y las monedas, en `docs/txs.md`. |
| Web publicada | Hecha: [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app), publicada por primera vez el 27/11/2026 y actualizada el 28/11. Con las obras de ejemplo, sus huellas y 7 ejemplos en la red de pruebas. |
| Prueba con gente real | Empezó: una entrevista el 28/11. La prueba y lo que vamos anotando están en `docs/validacion.md`. |
| Video y entrega | Vence el sábado 28/11/2026 a las 23:59. |

## 8. Identidad

- Identidad de Lucía, con el ajuste de paleta del 28/11 a la noche. Los colores viven en app/src/App.css.
- Colores: fondo marfil #F2EDE1, texto tinta #211E19, oliva profundo #3B3D28 (secciones oscuras, botones y acento), oliva mineral #7A7A60 (acentos secundarios), piedra cálida #D6CDB9, bronce envejecido #A38B65 y texto secundario #5E5850.
- Letras: Manrope para todo lo funcional e Instrument Serif, normal y cursiva, en títulos, nombres de obras y frases destacadas.
- Logo nuevo de UMBRAL (app/src/logo.ts e Isotipo.tsx), en el encabezado, el ícono, la imagen para compartir y el dorso de la moneda. El nombre va en mayúsculas espaciadas.
- Hilo de huellas: las huellas alrededor de la obra, cada una unida a la que continúa. Muestra el nombre o la frase de cada huella al tocarla.
- Sin temática espacial (decisión del 28/11): nada de cielo, constelaciones ni estrellas. El lenguaje es el del mundo del arte (sala, muestra, obra, cartela).

## 9. Reglas del contrato

- Solo cobra en monedas que el administrador habilitó.
- Quien paga firma. Nadie puede cobrar el saldo de otro.
- El artista que expuso la obra cobra en toda la cadena de continuaciones.
- Los cambios de precios o porcentajes valen solo hacia adelante y dejan un aviso público.
- A la red va un código del contenido, nunca el contenido.
- El contrato calcula el identificador de cada huella con la cuenta del autor y el código del contenido. Nadie puede ocupar el de otro.
- La parte del artista en una continuación nunca baja del 30%. Ni el administrador puede.
- Quien paga firma también el precio máximo que acepta. Si el precio subió, la acción falla en vez de cobrar de más.
- Un precio no puede ser cero.
- El aviso de una huella retirada dice si la retiró su autor o la moderación.
- Cada vez que el fondo de una sala paga una huella, queda un aviso público.
- El fondo de una sala solo paga la huella de las cuentas que el museo de esa sala registró, una vez por cuenta.
- El administrador puede reemplazar el código del contrato sin perder huellas, saldos ni fondos, en dos pasos (`proponer_actualizacion` y `aplicar_actualizacion`): el cambio queda publicado y recién se puede aplicar cuando pasa el plazo de aviso (1 día en la red de pruebas). Lo mismo vale para la parte del artista, el tesoro y el administrador. En la red principal esa llave pasa a varias firmas.

Contrato de los NFT "Estuve ahí":

- Solo emite en los UMBRAL ABIERTO que UMBRAL habilitó.
- La moneda la firma el museo dueño de la sala, y solo para una cuenta que esa sala registró en el contrato principal.
- Una moneda por persona y por UMBRAL ABIERTO.
- No se transfiere. Cualquier intento falla.
- Cualquiera puede renovar la vigencia de una moneda (`renovar`), para que no se borre de la red.

## 10. Próximas decisiones

1. Pantalla y nombre de la muestra con fecha. Ya está programada en el contrato.
2. Ingreso con correo para quien nunca usó una billetera.
3. Probar un UMBRAL ABIERTO real con un museo o una galería de Resistencia, con la versión corta de la prueba de `docs/validacion.md`.
4. Qué beneficios da la moneda a quien fue (por ejemplo, prioridad en el próximo UMBRAL ABIERTO). Los decide cada anfitrión.

## 11. Lo que no hacemos en esta entrega

Mainnet, dinero real, NFT que se vendan o se transfieran, reventa, app de celular, menores de 18.

## Cambios

- 2/12/2026: la huella pasa a 2 USDC y UMBRAL queda fijo en 20%, también en las muestras (antes 30%). Ejemplo con una institución: 50% artista, 30% institución, 20% UMBRAL. El contrato con este cambio está en el repositorio y pasa sus pruebas; está publicado en la red de pruebas como contrato aparte de demostración (`CBH2I2NE…PDWZ`), con una exposición 50/30/20 y sus comprobantes en `docs/txs.md`; la web publicada sigue leyendo el contrato anterior. Motivo: decisión de Facundo.
- 28/11/2026, 23:00: cada persona paga su huella (1 USDC en ese momento). El museo ya no paga la huella de quien va: a lo sumo pagará la comisión de la red, que queda en la hoja de ruta. Entrar y llevarse la moneda sigue siendo gratis. Motivo: decisión de Facundo.
- 28/11/2026, 22:00 a 23:00: el cliente es la institución (museo, galería o la Bienal), no la persona suelta. La portada muestra los UMBRAL ABIERTO con su moneda y sus obras adentro, y la gente que fue a cada uno está simulada para la demo, con aviso. Las monedas pasan a los diseños de Lucía. El Instituto de Cultura del Chaco sale de los ejemplos porque no es un museo, acompaña a los museos, y su lugar lo toma el Archivo Histórico. Motivo: la entrevista de validación y el pedido de Facundo. El recorrido completo está en [evolucion-de-la-idea.md](evolucion-de-la-idea.md).
- 28/11/2026, noche: cada moneda pasa a ser única. Forma, borde, metal y color por anfitrión, con su nombre en el borde, y un guilloché que sale del número de cada NFT. Se suman los ejemplos de la Bienal, el Museo del Hombre Chaqueño y una galería (7 en total). Motivo: pedido de Facundo, que cada token tenga identidad propia.
- 28/11/2026: el foco pasa a los museos, la Bienal y las galerías como anfitriones, con lo presencial como centro. Se suman el contrato de los NFT "Estuve ahí", la página Exposiciones y Mi colección. Se corrigen el contrato desplegado, las pruebas y los colores. Motivo: lo que nos dijeron en las charlas de soporte del jurado sobre el incentivo de quien participa y el modelo de negocio.
