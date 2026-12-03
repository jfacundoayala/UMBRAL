# Cómo fue cambiando la idea de UMBRAL

UMBRAL se armó en dos días para el Hackathon Sin Coordenada, FLAT 2026 (BAF × Stellar), en el Eje I, Arte, cruzado con memoria y territorio. La idea cambió varias veces. Cada cambio buscó tres cosas, entrar mejor en el eje del hackathon, usar mejor Stellar y que la propuesta se entienda y le sirva a alguien real.

Este relato sale de la historia del repo (`git log`) y de los documentos de `docs/`. Las horas son de Argentina. La evolución visual (nombre, letra, color, logo, portada) está en la [bitácora de diseño](diseno/bitacora.md) y no se repite acá.

## 1. Un museo vivo en Stellar · 27/11 08:32

**Qué era.** Un museo en la web donde un artista expone una obra y la gente le deja una huella, unas palabras más un pago. Quien quiere apoya con el monto que elige y el artista cobra cuando quiere. Las obras no se venden ni se especulan.

**Cómo usaba Stellar.** Un contrato en Soroban (los programas que corren en la red de Stellar) reparte cada pago en la misma transacción y deja anotado a nombre del artista lo que le toca. Arrancamos en la red de pruebas.

**Qué cambió en el día.**
- 27/11 09:15. Después de una auditoría, los arreglos salieron el mismo día y desplegamos un contrato nuevo. Firma exacta en las muestras, retiro del fondo de una sala y un comprobante público por cada acción.
- 27/11 09:46. Un pago nunca se pierde. Si la red no confirma, la app lo guarda y lo publica sola al volver.
- 27/11 16:31. Placa con QR para la obra física, firmada por quien la expuso. Hoy esa firma usa SEP-53, la firma de mensajes de Stellar, que no cuesta nada y prueba que la placa es verdadera.
- 27/11 19:57. Exponer, continuar, apoyar y cobrar desde la web, confirmado en la red de pruebas.

**Por qué.** Queríamos que Stellar no fuera un adorno. El reparto tenía que estar en el contrato, a la vista de todos, y el saldo del artista no podía depender de que nosotros le pagáramos.

## 2. El encuentro en persona · 27/11 20:38

**Qué cambió.** Sumamos el encuentro en persona. Quien llega muestra su código QR en la puerta, la sala lo escanea y la persona recibe el sello Estuve ahí, la prueba de que estuvo. La portada pasó a contar para quién es, artistas, salas y público (27/11 20:42).

**Por qué.** Un museo solo en la web se parece a cualquier red. Lo que no se copia es estar ahí, frente a la obra. Y eso conecta con el territorio, que es la mitad del eje del hackathon.

## 3. Identidad, reparto claro y contrato verificado · 28/11 01:56 a 10:14

**Qué cambió.**
- 28/11 01:56. Llegó la identidad de Lucía y la Colección 001, obras de ejemplo con sus comprobantes en la red (28/11 02:03).
- 28/11 02:43. Cuentas claras. El reparto se lee en vivo del contrato, en la ficha de cada obra y en una página propia.
- 28/11 04:34. UMBRAL pasa a recibir el 20% de cada huella. El resto es para quien hizo la obra.
- 28/11 06:36 y 07:46. Tercera versión del contrato. Los cambios sensibles van en dos pasos con aviso público, y el encuentro en persona también le paga a quien hizo la obra.
- 28/11 07:48 a 08:52. Contrato final verificado con SEP-58. Quiere decir que cualquiera puede compilar de nuevo nuestro código y comprobar que es el mismo que corre en la red.
- 28/11 09:04. Los comprobantes del contrato final quedan públicos en el README y en [txs.md](txs.md).

**Por qué.** Para un jurado técnico no alcanza con decir que el reparto es justo. Tiene que poder comprobarlo solo, sin creernos.

La tarde del 28/11 (15:23 a 17:54) fue de diseño, con la identidad nueva y el logo. Está contada en la [bitácora](diseno/bitacora.md).

## 4. Pivot a museos · 28/11 19:21

**Qué cambió.** El foco pasó a los museos. Cada lugar tiene su moneda Estuve ahí, con un diseño propio según su tema (escultura, cámara, radio, fósil, pintura). Aparecieron las páginas Encuentros y Mi colección, donde cada persona ve sus monedas.

**Cómo usa Stellar.** Un segundo contrato en Soroban emite la moneda. Es un NFT, una pieza digital única en la red, una por persona y por encuentro, que no se vende ni se transfiere. Lo emite el museo a quien registró en la puerta.

**Por qué.** En las charlas de soporte del jurado nos preguntaron dos cosas, qué gana quien participa y quién paga. La moneda responde lo primero. El museo como anfitrión empieza a responder lo segundo.

## 5. UMBRAL ABIERTO y la Bienal · 28/11 19:49 a 21:59

**Qué cambió.**
- 28/11 19:49 a 21:19. Exposiciones pensadas para museos, galerías y la Bienal, cada una con su moneda única.
- 28/11 21:43. UMBRAL ABIERTO, que era hoja de ruta desde el 28/11 01:56, pasa a ser lo que arma un museo, una exposición presencial y corta, de una noche o pocos días. La Bienal queda como el sueño, donde la gente deja donaciones para los escultores. La web deja de usar palabras técnicas.
- 28/11 21:52. Ocho anfitriones de ejemplo de Resistencia, la ciudad de las esculturas, y todas las pantallas en lenguaje simple. Después de la validación quedaron seis lugares y la Bienal.

**Por qué.** Resistencia ya tiene la Bienal y el Museo de las Esculturas Urbanas del Mundo. Ahí el arte, la memoria y el territorio se cruzan solos. Y la gente que va a un museo no tiene por qué saber qué es una billetera.

## 6. La validación · 28/11 22:02

**Qué pasó.** Hablamos con un trabajador del Instituto de Cultura del Chaco, que acompaña la Noche de los Museos. La respuesta fue muy buena y nos abrió el contacto con dos museos. El detalle está en [validacion.md](validacion.md).

**Qué aprendimos.** El Instituto no es un museo. Acompaña a los museos, y cada museo tiene su nombre y su identidad propia. El acuerdo se hace con cada uno. Por eso sacamos al Instituto de los ejemplos y en su lugar quedó el Archivo Histórico (28/11 22:38). También vimos que en el celular las obras se veían chicas.

Un escultor que ganó concursos nos confirmó el problema de fondo. Hay muchos escultores premiados que no consiguen financiamiento.

## 7. El cliente es la institución · 28/11 22:15 en adelante

**Qué cambió.**
- El cliente que paga es la institución, un museo, una galería o la Bienal. No la persona suelta. El público entra gratis.
- 28/11 22:15. La portada arranca con los UMBRAL ABIERTO, cada uno con su moneda y sus obras adentro.
- La moneda es solo un recuerdo que prueba que fuiste, una constancia de presencia. No tiene precio y no se vende. Una moneda con valor queda para después.
- 28/11 22:18. Los avisos de error también en lenguaje simple.
- 28/11 22:38. Las monedas en 3D, que se agarran y se giran. Al darlas vuelta dicen ESTUVE AHÍ.
- 28/11 22:45. Cada UMBRAL ABIERTO de ejemplo muestra cuánta gente fue (120, 86, 143…). Para la demo esa concurrencia está simulada y la web lo aclara. En la red quedan solo las monedas que emitimos de verdad.

**Por qué.** La validación nos mostró a quién le sirve primero. Un museo quiere más gente en la sala y un registro público de quién fue. Si la moneda tuviera precio se podría comprar, y dejaría de probar que alguien estuvo.

## Lo que se mantuvo

- UMBRAL recibe el 20% de cada huella, desde el 28/11 04:34. El resto es del artista y, si hay exposición, de la institución.
- Mirar es gratis y sin cuenta, siempre.
- El nombre de quien participa queda junto a la obra.
- Todo tiene comprobante público en la red de Stellar.

## Lo que sigue

- Un piloto con un museo real, con la ayuda del Instituto de Cultura del Chaco.
- Beneficios concretos para quien tiene la moneda, como prioridad en el próximo UMBRAL ABIERTO o ventajas en comercios de la zona.
- Una edición para coleccionistas, con revisión legal antes.
- Dinero real recién después de una auditoría externa de los contratos. Ver [mainnet.md](mainnet.md).
- UMBRAL ABIERTO en más ciudades. Primero Corrientes y Mendoza, donde se hace el hackathon. Después otras provincias y toda la Argentina, y por qué no, el mundo.
