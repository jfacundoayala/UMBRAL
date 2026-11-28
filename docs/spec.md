# UMBRAL — Especificación

Qué es UMBRAL, qué se decidió y qué funciona hoy. Si otro documento dice otra cosa, vale lo que dice acá.
Cada cambio se anota al final, con fecha y motivo.

Última actualización: 27/11/2026.

## Núcleo: lo que no se contradice

1. Leer es gratis y sin cuenta, siempre.
2. Participar se paga: dejar una huella y continuarla.
3. El artista que expuso la obra cobra en cada continuación de toda la cadena, nunca menos del 30%. El público paga por ser parte y no cobra: el dinero va a quien creó la obra, a la sala y a UMBRAL.
4. El dinero de cada artista queda anotado a su nombre en el contrato y lo retira él, sin pedirnos permiso.
5. A la red va un código del contenido, nunca el contenido.
6. Sirve para cualquier artista o museo: obras, objetos, esculturas, artesanías; artistas conocidos, locales, artesanos o under. Las esculturas de Resistencia son el ejemplo de la demo.
7. La identidad visual es la de [docs/identidad/identidad.jpg](identidad/identidad.jpg).
8. No prometemos lo que no hacemos: lo simulado se avisa.

## 1. Qué somos

UMBRAL — "Más allá de lo tangible". Un museo vivo en internet: un artista o un museo expone una obra, la gente la continúa con lo que sintió al verla, y todo queda unido en una constelación. Cada participación mueve dinero hacia quien creó.

## 2. Qué problema resolvemos

- El artista cobra una sola vez (o nunca) y no se entera de lo que provoca su obra.
- Lo que la gente siente o recuerda frente a una obra no queda en ningún lado.
- Las redes muestran la obra un día y la entierran; el artista depende de que una plataforma le liquide.

## 3. Cómo lo resolvemos

1. Leer es gratis y sin cuenta.
2. Dejar una obra (una "huella") cuesta 2 USDC. Quien paga con XLM paga hoy 20 XLM.
3. Continuar una huella cuesta 1 USDC (hoy 10 XLM si se paga con XLM). Una parte va al artista que expuso la obra, siempre.
4. Quien quiera apoya con el monto que elija.
5. El contrato anota a nombre del artista lo que le toca; el artista lo retira cuando quiere.
6. La constelación muestra todo lo que una obra provocó.

## 4. Para quién

| Quién | Por qué le sirve |
|---|---|
| Cliente ideal: artista independiente o museo/sala chica con obra a la vista del público | Cobra por lo que su obra provoca y ve el mapa de eso |
| El público: quien visita, mira y acompaña a un artista | Lee gratis; si participa, queda dentro de la obra |
| Instituciones (más adelante) | Eventos de sala con números a la vista |

Caso de la demo: las esculturas de Resistencia, Chaco. Es el ejemplo, no el límite del producto.
No decimos que hay ni que no hay acuerdo con ninguna institución.

## 5. Por qué blockchain y por qué Stellar

- Las reglas del reparto son públicas y el saldo del artista no depende de que nosotros le paguemos.
- El registro (quién, de qué huella nació, cuándo) lo comprueba cualquiera.
- Stellar: cada acción paga a la red unos centavos (2 a 3 en la red de pruebas, aparte del precio) y llega en segundos.
- Para la gente no tiene que ser técnico: se entra eligiendo una billetera en una ventana (Stellar Wallets Kit), y más adelante con correo. Las palabras son "huella", "continuar", "apoyar", "cobrar".

## 6. Modelo de negocio (decidido)

| Acción | Precio | UMBRAL | Autores |
|---|---|---|---|
| Leer | Gratis | — | — |
| Dejar una huella | 2 USDC | 100% | — |
| Continuar la obra original | 1 USDC | 20% | 80% al artista |
| Continuar una respuesta | 1 USDC | 20% | 80% al artista original. Quien respondió no cobra |
| Apoyar cualquier huella | Libre | 20% | 80% al artista de esa obra |

### La muestra con fecha de una sala (programada en el contrato; nombre a confirmar)

Nombre provisorio: convocatoria, apertura o temporada.

- Una sala convoca a dejar huellas alrededor de una muestra, con una consigna y fechas de inicio y de fin.
- La sala no paga por abrir: carga un fondo (mínimo 20 USDC) que paga las huellas de quienes la sala registra en sus encuentros.
- Cualquiera puede sumar al fondo: un comercio, un vecino, una marca. Es un padrino: gana visibilidad (su nombre aparece en la muestra), no dinero.
- Mientras dura, la sala recibe una parte de cada continuación hecha ahí. Esa parte se acuerda para cada muestra, entre 0% y 40%, según el peso del museo, su público y su alcance. Sale de la parte del artista, que nunca baja del 30%. Ejemplos: muestra común, 50% artista, 20% sala, 30% UMBRAL; museo de mucho peso, 30% artista, 40% sala, 30% UMBRAL.
- Al cerrar, la constelación queda sellada como la obra colectiva de esa muestra, con su comprobante público.
- Lo que no se usó del fondo lo puede retirar la sala que lo cargó (`retirar_fondo`).

Programado en el contrato: UMBRAL abre la muestra a pedido de la sala, dura como mucho 180 días, una sala no tiene dos a la vez, y la parte de la sala (de 0% a 40%, publicada al abrir la muestra) sale de la parte del artista sin bajarlo nunca del 30%. El reparto de la muestra vale para las obras de un artista solo si ese artista lo aceptó con su firma, viendo el porcentaje; sin su firma, ese artista queda afuera de la muestra: su obra no aparece ahí, no lleva el sello y no recibe la difusión de la sala; sigue en UMBRAL con el reparto de siempre. Una obra entra a una muestra cuando la sala la eligió y el artista firmó. El acuerdo entre la sala y UMBRAL es anterior y no depende de cada artista. El cierre sellado y el fondo mínimo no están programados.

Cómo se elige la parte de la sala, por lo que la sala aporta:

| La sala aporta | Su parte |
|---|---|
| Solo difusión o espacio virtual | hasta 10% |
| Lugar físico y difusión | hasta 20% |
| Lugar, difusión y público comprobado | hasta 30% |
| Todo lo anterior en una institución con convocatoria grande | hasta 40% |

La transmisión en vivo se define en conjunto, caso por caso.

Los precios son una hipótesis: no están validados con gente real.

### Idea a futuro: una escultura nueva hecha entre todos (no entra en esta entrega)

- La comunidad junta fondos para encargar una escultura nueva. Cada aporte es una huella: la constelación de la obra empieza antes de que la obra exista.
- El dinero queda en custodia y se libera al escultor por etapas (boceto, avance, emplazamiento). Para eso sirve Trustless Work.
- Los padrinos ganan visibilidad, no dinero.
- Emplazarla en la calle depende del municipio y de quien cuida el patrimonio escultórico. Sin ese permiso no se promete un lugar.
- Los aportes son donaciones para una obra, no una inversión.

## 7. Qué es real hoy

| Parte | Estado |
|---|---|
| Contrato (Soroban, soroban-sdk 30) | Hecho. 56 pruebas pasan. Desplegado en la red de pruebas: `CBPXN2SA3RPEUXQIOSWVBSQQ2ENJCZWT2E4ZPUEG3SR34RMANEMFV3TP`. |
| App real (`app/`) | Hecha: portada, cielo de obras, constelación, ficha, exponer, continuar, apoyar, cobrar y favoritos. Probada de punta a punta en la red de pruebas el 27/11/2026 (abrir 20 XLM, continuar 10, apoyar 5, la artista cobró 10,5 y su saldo quedó en 0). Guion en `docs/demo-jurado.md`, guía para quienes prueban en `docs/guia-pruebas.md`. También: audio, sello "Estuve ahí", placa con QR firmada y constelación en 3D. 103 pruebas de la app y 17 recorridos en el navegador. |
| Servidor: retirar | Hecho: borra el contenido de una huella solo si en la red figura retirada. Probado. |
| Base de datos (Supabase, proyecto `umbral`) | Hecha: `supabase/esquema.sql` aplicado. 30 pruebas de reglas de acceso pasan. |
| Servidor: publicar | Hecho: publica una huella solo si el pago está en la red y el contenido coincide con el código. Probado con un pago real en la red de pruebas. |
| Servidor: favoritos | Hecho: guarda o quita un favorito solo con la firma de la billetera (SEP-53). Probado. |
| Comprobantes en la red de pruebas | Hechos: 19 transacciones en `docs/txs.md`. |
| Web publicada | Hecha: [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app), publicada el 27/11/2026. Con 19 obras y sus huellas en la red de pruebas. |
| Prueba con gente real | Falta. |
| Video y entrega | Vence el sábado 28/11/2026 a las 23:59. |

## 8. Identidad

- Identidad propia, cerrada el 28/11.
- Colores: Marfil #F2EDE3, Tinta #1E1B18, Petróleo #314B49 (acción y logo), Musgo #5E6654, Gris mineral #626B6A, Niebla #D5D9D3, Grafito #243330, Noche #0B1613.
- Letras: Manrope para todo lo funcional; Cormorant Garamond solo en títulos, nombres de obras y frases destacadas (en prueba).
- Logo: "resonancia orgánica", tres trazos curvos y un punto en el centro (app/src/Isotipo.tsx). El nombre va en mayúsculas espaciadas.
- Constelación: se puede arrastrar y girar, y muestra el nombre o la frase de cada huella al tocarla.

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

## 10. Próximas decisiones

1. Pantalla y nombre de la muestra con fecha. Ya está programada en el contrato.
2. Ingreso con correo para quien nunca usó una billetera.
3. Cómo se vive el encuentro presencial en una sala real y qué gana quien va en persona.

## 11. Lo que no hacemos en esta entrega

Mainnet, dinero real, NFT que se vendan o se transfieran, reventa, app de celular, menores de 18.
