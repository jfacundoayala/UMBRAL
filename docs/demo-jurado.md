# Demo para el jurado

Video de 2 a 3 minutos, con la voz de Facundo y sin música. Se graba sobre la web real, [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app), conectada a la red de pruebas de Stellar. El saldo es de prueba y no tiene valor real. Para el público la tecnología no se nota, y el video tiene que mostrarlo así.

Antes de grabar hace falta esto.

- Un UMBRAL ABIERTO de ejemplo habilitado, el pensado para el Museo de Medios. Como todas las salas de ejemplo, tiene el fondo en 0, así que cada persona paga su huella.
- En la compu, la cuenta del museo que abrió esa sala. La puerta solo funciona con esa cuenta.
- En el celular, la persona que llega, con una cuenta nueva y su código abierto en "Mi código para el UMBRAL ABIERTO". Si no tiene saldo de prueba, toca "Cargar saldo gratis".
- La cuenta de quien expuso la obra de la demo, para mostrar el cobro. Otra opción es exponer antes una obra propia, dejarle una huella desde el celular y grabar ese cobro.
- Una pestaña con Stellar Expert para el comprobante.
- Si se muestra una escultura de Resistencia, que sea con permiso de su escultor. En Argentina una obra en la calle sigue teniendo autor.

## Guion

| Minuto | Qué se ve | Qué se dice |
|---|---|---|
| 0:00 a 0:15 | Portada. La vitrina de UMBRAL ABIERTO, con la moneda de cada lugar. Se gira una moneda en 3D | "Los museos necesitan gente. Los artistas necesitan cobrar por su obra. UMBRAL junta las dos cosas." |
| 0:15 a 0:35 | Se entra a un UMBRAL ABIERTO, el ejemplo pensado para el Museo de Medios. Su moneda, sus obras, quiénes fueron y lo que dejaron frente a cada obra | "Cada museo, cada galería y la Bienal arma su UMBRAL ABIERTO. Es una exposición presencial y corta, de una noche o pocos días, con obras de uno o de varios artistas. El público entra gratis." |
| 0:35 a 1:00 | La puerta. En el celular, "Mi código para el UMBRAL ABIERTO". En la compu, la sala lo escanea y aparece "Recibió la moneda · Estuve ahí #N" | "Quien llega muestra su código y la sala lo escanea. Se lleva la moneda Estuve ahí de ese lugar. Es única y numerada, no se vende ni se transfiere, y prueba que fue. Llevársela es gratis." |
| 1:00 a 1:30 | En el celular, la ficha de una obra de ese UMBRAL ABIERTO, por ejemplo "Almuerzo al aire libre". Escribe unas palabras en "Dejar mi huella" y ve el precio, 20 XLM de prueba. Si no le alcanza, toca "Cargar saldo gratis". Firma y su nombre aparece en "Acompañaron esta obra" | "Frente a la obra deja su huella, unas palabras sobre lo que sintió. La paga cada persona, 2 USD, que en la red de pruebas son 20 XLM. Se reparte en el mismo pago: 50% al artista, 30% a la institución y 20% a UMBRAL. Y su nombre queda junto a la obra." |
| 1:30 a 1:50 | El artista entra a "Mis cobros" y ve su saldo, su parte de cada huella. Toca "Retirar a mi cuenta" y se abre el comprobante en Stellar Expert | "De los 20 XLM de esa huella, 10 son del artista. Los cobra cuando quiere, sin pedirle permiso a nadie. Y cada pago tiene su comprobante público." |
| 1:50 a 2:15 | "Qué es UMBRAL", en "Una noche en el museo, una moneda, gente nueva." y en "Cómo se sostiene" | "El cliente es la institución. El museo gana gente nueva y ve quiénes fueron y qué dijeron frente a cada obra. No paga la huella de cada persona. Quien expone paga 2 USD por obra. Y quien no puede ir también apoya desde el celular." |
| 2:15 a 2:40 | "Qué es UMBRAL", en "El problema" y en el sueño con la Bienal | "Al 58% de los artistas visuales de Argentina no le alcanza lo que gana con su arte. En Resistencia hay más de 600 esculturas en la calle y sus autores cobraron una sola vez. El sueño es la Bienal. Si el 1% de su público dejara una huella de 2 USD, serían 16.000 huellas y 16.000 USD para los escultores." |
| 2:40 a 3:00 | La hoja de ruta, en [MVP y hoja de ruta](../README.md#mvp-y-hoja-de-ruta) | "Hoy funciona en la red de pruebas de Stellar. Lo que sigue es un piloto con un museo de Resistencia y personas reales. Después, que la moneda abra beneficios, financiar entre todos una obra nueva y llegar a la Bienal. UMBRAL. Más gente en los museos. Más arte que se sostiene." |

Si el video tiene que durar 2 minutos, las dos filas de "Qué es UMBRAL" se juntan en una sola de 25 segundos.

Comprobantes de estos pasos en el contrato actual ([`CBE4RP5R…J4ZM`](https://stellar.expert/explorer/testnet/contract/CBE4RP5RRN7HKZLQKYZKNZFVCGDOFB74JPWGGWSIAUNNLR3R3IUXJ4ZM)) y en el de las monedas ([`CCBMAJDX…I3H4`](https://stellar.expert/explorer/testnet/contract/CCBMAJDXWRI56O2L744KQ74XQ4F5IVWZPO4T5Q3NVZFJXA5QU7DRI3H4)), todos en [docs/txs.md](txs.md).

| Paso | Comprobante |
|---|---|
| El museo le da la moneda Estuve ahí Nº 1 a quien llegó | [ea9bb875…](https://stellar.expert/explorer/testnet/tx/ea9bb875bafa255d3d6758c88e79080e9414d7a23c3f1e02d938a2c64e30960e) |
| Exponer "Entre raíces" | [9ccd61bd…](https://stellar.expert/explorer/testnet/tx/9ccd61bdfb2ca965202c59fe25570890a5e815f4a0f53abd0011a4d6925408bd) |
| Una huella sobre "Entre raíces", repartida en el mismo pago | [3d5f7440…](https://stellar.expert/explorer/testnet/tx/3d5f74409bef45528dc5a40618fafbc708537e4f77a93187460414b3cbe8e141) |

El 27/11/2026 se probó el camino entero desde la app en un contrato anterior (`CBPXN2SA…V3TP`), pagando en XLM. La artista cobró su saldo y quedó en 0.

| Paso | Comprobante |
|---|---|
| Exponer la obra | [62cc4bbc…](https://stellar.expert/explorer/testnet/tx/62cc4bbcc5e52bfb53544c2991ab0cec1b79ec6f07805039a5cb5a1a586da460) |
| Dejar una huella | [8e925f15…](https://stellar.expert/explorer/testnet/tx/8e925f15a5be66343e18cfa5b2a8a8d4fb713a3cbd788f5e9ffaadd49095eadc) |
| Apoyar con 5 XLM | [16c5e098…](https://stellar.expert/explorer/testnet/tx/16c5e098953a7d7bd21db7bc70142dc052cd7aa290c6609443b9086e64007da6) |
| La artista cobra | [a6400840…](https://stellar.expert/explorer/testnet/tx/a64008402fd261eb064b095d8d511f54c38c0fe361f58853bc1d93eba93ec497) |

## Plan B: si la red falla en vivo

1. No se improvisa. Se dice "La red de pruebas está lenta. Les mostramos las transacciones que ya hicimos."
2. Se abre [docs/txs.md](txs.md) y se recorre la misma historia con transacciones ya hechas, cada una con su comprobante.
   - La moneda Estuve ahí Nº 1, que el museo le dio a quien llegó, y [su página pública](https://umbralmuseo.vercel.app/#/sello/1), que se ve sin billetera.
   - Una huella sobre "Entre raíces", repartida en el mismo pago.
   - La artista que cobra su saldo desde la web y queda en 0.
3. Se cierra igual, con un comprobante abierto en Stellar Expert.
4. Si no hay internet, se muestran las capturas de la app y la tabla de `docs/txs.md` impresa.

## Las 6 preguntas más difíciles

**¿Por qué blockchain? ¿No alcanza con una base de datos?**
Por el cobro y la prueba. La parte del artista queda a su nombre en el contrato en el mismo pago, y la cobra él solo, cuando quiere. UMBRAL no puede quedársela ni demorarla. La moneda Estuve ahí prueba que la persona fue, y no se vende ni se transfiere. Cada huella tiene un comprobante público que nadie puede editar. El contenido (textos y fotos) no está en la red. En la red queda solo su huella digital (un código), y así se puede borrar el contenido sin romper el registro. No lanzamos una moneda que cotice ni vendemos fracciones de obras (eso lo regula la CNV en Argentina).

**¿Qué pasa si el público también quiere cobrar?**
No cobra, a propósito. Quien deja su huella paga para apoyar al artista y quedar nombrado junto a la obra, como una entrada. Si el público cobrara, se llenaría de huellas hechas para ganar dinero. Cobra solo quien expuso la obra. El contrato todavía permite responder a una huella, y ahí tampoco cobra el público.

**¿Qué controla el administrador?**
Puede fijar los precios, ajustar la parte del artista y retirar una huella por moderación. Con las reglas actuales no puede tocar el saldo de un artista ni cobrar en su nombre. Y no puede bajar la parte del artista por debajo del 30% de cada huella, porque ese piso está escrito en el contrato. Una moderación no borra el registro, queda dicho que fue por moderación. Lo que sí puede es cambiar el código del contrato, y un código nuevo podría cambiar esas reglas. Por eso los cambios sensibles van en dos pasos (por ejemplo `proponer_actualizacion` y después `aplicar_actualizacion`), con un día de aviso publicado que cualquiera puede leer. Antes de la red principal, y después de una auditoría externa, esa llave pasa a varias firmas. Todo esto está dicho también en la app, en la página "Cuentas claras" (pie de página), con el % leído en vivo del contrato.

**¿Y el contenido ofensivo?**
Tres capas. Antes de pagar, un filtro frena insultos de odio y amenazas en las huellas del público. Si el texto no pasa, no se llega a pagar. Después, el autor puede retirar su huella y el administrador puede moderar. Al retirar, el texto y las fotos se borran de la base. En la red queda solo un código que ya no se puede vincular con nada. El filtro es solo para el público. Las obras de los artistas no se filtran, las revisa una persona.

**¿El museo se lleva una parte de la huella?**
Sí, si lo acuerda con sus artistas. UMBRAL recibe siempre el 20% de cada huella. La institución acuerda su parte en cada exposición, hasta 40%, y el artista recibe el resto. Por ejemplo, 50% el artista, 30% la institución y 20% UMBRAL. El museo además gana gente nueva y sabe quiénes fueron y qué dijeron frente a cada obra. No paga la huella de cada persona. A lo sumo pagará la comisión de la red de cada huella, que son centavos, para que participar sea más fácil. Eso está en la hoja de ruta y hoy no funciona. El contrato sí permite abrir en una sala una muestra con fecha y una parte para la sala, de hasta 40%. Esa parte sale de la del artista, y el artista la tiene que aceptar firmando.

**¿Cuánto cuesta y cómo escala?**
Para el público, entrar y llevarse la moneda es gratis. La huella cuesta 1 USD y quien expone paga 2 USD por obra. Las comisiones de la red son mínimas. En nuestras pruebas, entre 0,001 y 0,2 XLM por acción (la más cara es dejar una huella, porque guarda un registro nuevo). Mirar y guardar favoritos es gratis y no toca la red. Los textos y las fotos viven en una base de datos común y la red guarda solo códigos, así que el costo no crece con el tamaño del contenido. Para más volumen se suman servidores de lectura. El contrato no cambia.
