<p align="center">
  <img src="app/public/og-umbral-2026.png" alt="UMBRAL. Más allá de lo tangible" width="720" />
</p>

<p align="center">
  <a href="https://umbralmuseo.vercel.app"><img alt="Demo en vivo" src="https://img.shields.io/badge/demo-en%20vivo-3B3D28?style=for-the-badge" /></a>
  <a href="https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72"><img alt="Contrato en la red de pruebas de Stellar" src="https://img.shields.io/badge/Stellar-red%20de%20pruebas-D6CDB7?style=for-the-badge&labelColor=3B3D28" /></a>
  <a href="#verifícalo-en-stellar-expert"><img alt="Dos contratos en Soroban" src="https://img.shields.io/badge/Soroban-2%20contratos-3B3D28?style=for-the-badge" /></a>
  <a href="#calidad-y-seguridad"><img alt="Pruebas" src="https://img.shields.io/badge/pruebas-158%20app%20%C2%B7%20121%20contratos%20%C2%B7%2027%20recorridos-6E6A55?style=for-the-badge" /></a>
</p>

# UMBRAL

> Ve al museo y deja tu huella en el arte. La obra no termina cuando el artista la termina. Sigue en cada persona que la vive, y con UMBRAL esa persona la sostiene.

**UMBRAL es una plataforma para que museos, galerías y bienales abran exposiciones que le pagan a sus artistas.** La gente entra gratis y se lleva una moneda digital única del lugar, que prueba que estuvo ahí. Quien quiere deja una huella frente a una obra, unas palabras sobre lo que sintió, y paga 5 dólares. Ese pago se reparte en el mismo momento entre el artista, la institución y UMBRAL, en un registro público que nadie puede reescribir.

**Hackathon Sin Coordenada · FLAT 2026 (BAF × Stellar)** · Eje I · Arte, cruzado con memoria y territorio · Hecho en Resistencia, Chaco, Argentina

## En una mirada

| | |
|---|---|
| **Solución** | Exposiciones presenciales con moneda de asistencia gratuita y micro-mecenazgo al artista. [La solución](#la-solución) |
| **Problema** | Los artistas cobran poco o una sola vez, los museos necesitan público e ingresos, y el público se va sin dejar rastro. [El problema](#el-problema) |
| **Arquitectura** | Web en React, dos contratos en Soroban y una base con funciones de servidor. [Arquitectura](#arquitectura) |
| **Cliente ideal** | Museos públicos y privados, galerías, centros culturales y la Bienal de las Esculturas. [Cliente ideal](#cliente-ideal) |
| **Diferencia** | Reparto automático y público al artista, moneda gratis que prueba la visita, sin app ni registro. [En qué nos diferenciamos](#en-qué-nos-diferenciamos) |
| **Incentivos** | [Para el público](#qué-gana-el-público), [para la institución](#qué-gana-la-institución) y [para el artista](#qué-gana-el-artista) |
| **Modelo** | UMBRAL se queda con el 30% dentro de una exposición y el 35% fuera de ella (desde el 5/12/2026). [Por qué ese porcentaje](#por-qué-umbral-se-queda-con-el-20-o-el-30) |
| **Stellar** | Dos contratos en Soroban, pagos en USDC, firma de mensajes (SEP-53). [Por qué Stellar](#por-qué-stellar) |
| **Verificación** | Cada pago, reparto y moneda con su comprobante público. [Verifícalo en Stellar Expert](#verifícalo-en-stellar-expert) |
| **Seguridad** | [Auditoría del 3/12 con Stellar Raven](docs/auditorias/2026-12-03-auditoria-stellar.md) y [revisiones anteriores](docs/auditorias/) |

## Links

| | |
|---|---|
| **App en vivo** | **[umbralmuseo.vercel.app](https://umbralmuseo.vercel.app)**. Se mira gratis y sin cuenta |
| **Video de la demo** | Se suma el link el día de la entrega |
| Repositorio | [github.com/jfacundoayala/umbral](https://github.com/jfacundoayala/umbral) |
| Contrato principal | [`CDYPDVAV…HK72`](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72) en la red de pruebas de Stellar |
| Contrato de monedas "Estuve ahí" | [`CBHTT5RS…ZIGB`](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB) |
| Código verificado | La versión anterior se verificó idéntica al repositorio en una [corrida pública](https://github.com/jfacundoayala/umbral/actions/runs/46139902038) que cualquiera puede repetir. Las versiones nuevas se recompilaron con su código fuente publicado ([contrato-5](https://github.com/jfacundoayala/umbral/releases/tag/contrato-5) para las monedas, el 04/12; [contrato-6](https://github.com/jfacundoayala/umbral/releases/tag/contrato-6) para el contrato principal, el 05/12) y se instalan al cumplirse el plazo de aviso de 24 horas (ver [docs/contrato.md](docs/contrato.md#compilar-igual-que-lo-desplegado)) |
| Una moneda, sin billetera | [La moneda Nº 1](https://umbralmuseo.vercel.app/sello/1) |
| Guion de la demo | [docs/demo-jurado.md](docs/demo-jurado.md) |
| Modelo de negocio en detalle | [docs/modelo-de-negocio.md](docs/modelo-de-negocio.md) |
| Para la Bienal y los museos | [umbralmuseo.vercel.app/que-es](https://umbralmuseo.vercel.app/que-es) |

## La solución

Un museo, una galería o la Bienal arma con UMBRAL su **UMBRAL ABIERTO**, una exposición presencial y corta, abierta a quien quiera ir.

1. **La gente entra gratis.** En la puerta muestra un código y la sala le entrega la moneda **"Estuve ahí"** del lugar. Es única para esa persona y esa exposición, está numerada, no se vende ni se transfiere, y queda en su colección.
2. **Frente a una obra, deja su huella.** Unas palabras sobre lo que sintió, por 5 dólares que paga ella.
3. **El pago se reparte en el acto.** En una exposición, 35% a la institución, 35% al artista y 30% a UMBRAL. El artista nunca recibe menos del 30%.
4. **Su nombre queda junto a la obra**, en la ficha y en la placa, en "Acompañaron esta obra".
5. **El artista cobra su parte cuando quiere**, directo a su cuenta, sin pedir permiso a nadie.

Lo presencial es el centro. La web es la vidriera, y quien no puede ir apoya desde el celular. Para el público la tecnología no se nota: no ve palabras técnicas y no instala nada para mirar.

## El problema

**Los artistas cobran poco, y muchas veces una sola vez.**
- Al 58% de los artistas visuales de Argentina no le alcanza lo que gana con su arte ([AVAA](https://artishockrevista.com/2021/01/11/avaa-avances-y-proyectos-para-el-2021)).
- Resistencia, Capital Nacional de las Esculturas por la [Ley 26.157](https://servicios.infoleg.gob.ar/infolegInternet/anexos/120000-124999/121593/norma.htm), tiene más de 600 esculturas en la calle ([Bienal del Chaco](https://bienaldelchaco.org/2026/en-el-dia-del-escultor-chaqueno-presentaron-museo-a-cielo-abierto-la-nueva-plataforma-digital-del-patrimonio-escultorico-de-resistencia/)). Sus autores cobraron una sola vez, aunque la obra se sigue mirando todos los días.

**Los museos necesitan público e ingresos propios.**
- En la encuesta de ICOM de 2020, el 82,6% de los museos esperaba reducir programas y el 12,8% temía cerrar para siempre ([ICOM](https://icom.museum/en/?p=38553)).
- La entrada gratuita trae gente pero no deja ingresos, y el museo no sabe quién fue ni qué sintió.

**El público mira y se va sin dejar rastro.**
- La Bienal de 2026 [reunió a más de 1,6 millones de personas](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/). Ninguna tuvo una forma simple de apoyar directamente al escultor que estaba mirando.

## Cliente ideal

**El cliente es la institución, no cada persona.** La institución trae el público, el lugar y las obras. UMBRAL le pone la moneda, el cobro y el reparto.

| Cliente | Por qué le sirve |
|---|---|
| **Museos públicos chicos y medianos** | Entrada gratuita, presupuesto ajustado, necesidad de público nuevo y de mostrar resultados. Pensado primero para los museos de Resistencia: MUBA René Brusau, Museo de Medios, Museo Histórico Ichoalay, Archivo Histórico, Museo del Hombre Chaqueño y Museo de Ciencias Naturales |
| **Galerías y centros culturales** | Suman público con su propia exposición y les dan a sus artistas un ingreso además de la venta |
| **La Bienal de las Esculturas** (Fundación Urunday) | El cliente grande. Millones de visitantes frente a escultores que tallan en vivo |
| **Eventos de toda una ciudad** | Ferias, festivales y encuentros con muchas obras y mucho público, con una sola moneda para todo el evento |

## Qué gana el público

- **Entra gratis** y se lleva un recuerdo propio de cada lugar: la moneda con el diseño del museo, numerada y a su nombre.
- **Arma su colección** de lugares a los que fue. Es una constancia de presencia que no se compra.
- **Su nombre queda junto a la obra**, como al pie de una escultura. Es parte de la historia de esa obra.
- **Sabe a dónde va su plata.** Antes de pagar ve el reparto, y después cualquiera lo puede comprobar.
- **Hoja de ruta.** La moneda va a abrir beneficios: prioridad en la próxima exposición, descuentos en comercios de la zona y votar qué obra se financia.

## Qué gana la institución

- **No paga nada para sumarse.** UMBRAL cobra solo una parte de lo que la gente decide pagar.
- **Hasta el 40% de cada huella** durante su exposición, en el mismo pago y sin facturar a nadie.
- **Público nuevo** que vuelve para sumar monedas a su colección.
- **Sabe quién fue y qué sintió frente a cada obra.** Hoy esa información se pierde.
- **Rinde cuentas sin esfuerzo.** Cada peso queda en un registro público, útil frente a socios, patrocinadores y el Estado.

## Qué gana el artista

- **Cobra cada vez que alguien deja su huella**, no una sola vez.
- **Nunca menos del 30%** dentro de una exposición, y el 65% fuera de ella. El piso lo garantiza el contrato y el artista firma viendo su porcentaje.
- **Cobra cuando quiere**, sin intermediarios que retengan el dinero.
- **Recibe las palabras** de quienes se emocionaron con su obra.

## En qué nos diferenciamos

| | Qué ofrece | Qué le falta frente a UMBRAL |
|---|---|---|
| **Smartify** | App de guía de museos, gratis para el visitante, con guías pagas de 0,99 a 2,99 USD | No publica cuánto recibe el museo y no le paga al artista |
| **Bloomberg Connects** | Guía gratuita para el museo y el visitante, financiada por una fundación | No genera ingresos para el museo ni para el artista |
| **Donaciones con QR o tarjeta** | El visitante dona en la sala | La donación va a la institución. El artista no cobra y el donante no queda nombrado |
| **POAP y similares** | Insignia de asistencia a un evento | No tiene pago ni reparto. Pide billetera cripto |
| **Stellar Passport, IRL** | Pasaporte de eventos y lealtad cultural sobre Stellar | No reparten el pago entre artista e institución |
| **Plataformas de NFT de arte** | Venta de obras digitales | Venden la obra. UMBRAL no vende la obra ni la moneda |

**Lo que solo junta UMBRAL:**
1. Moneda de asistencia gratis, que solo entrega el museo cara a cara.
2. Un mensaje pagado de 5 dólares, que es micro-mecenazgo y no propina anónima.
3. Reparto automático y público, con piso del 30% para el artista.
4. Sin app y sin registro para mirar.

Fuentes de la tabla: [Smartify](https://smartify.org/partners/about), [Bloomberg Connects](https://www.bloombergconnects.org/faq) y el directorio de proyectos financiados por el Stellar Community Fund.

## Modelo de negocio

| Quién | Qué paga | Qué recibe |
|---|---|---|
| Quien va al UMBRAL ABIERTO | Entra gratis. Si quiere, paga su huella (5 USD), una por cada obra | La moneda "Estuve ahí" y su nombre junto a la obra |
| La institución | Nada | El 35% de cada huella, público nuevo y la lista de quiénes fueron |
| El artista | Nada | El 35% de cada huella, en el mismo pago |
| Quien no puede ir | Su huella desde el celular (5 USD) | Su nombre junto a la obra |
| UMBRAL | | El 30% en una exposición, el 35% fuera de ella |

**Ejemplo con una huella de 5 dólares en una exposición:** 1,75 USD a la institución, 1,75 USD al artista y 1,50 USD a UMBRAL. Fuera de una exposición, 3,25 USD al artista y 1,75 USD a UMBRAL (desde el 5/12/2026; hasta entonces, 80% y 20%).

**Lo que deja un UMBRAL ABIERTO** (huellas de 5 USD, 35% institución, 35% artistas, 30% UMBRAL):

| Huellas | Institución | Artistas | UMBRAL | Total |
|---|---|---|---|---|
| 50 | 87,5 USD | 87,5 USD | 75 USD | 250 USD |
| 100 | 175 USD | 175 USD | 150 USD | 500 USD |
| 200 | 350 USD | 350 USD | 300 USD | 1.000 USD |
| 500 | 875 USD | 875 USD | 750 USD | 2.500 USD |

Una persona puede dejar varias huellas, una por cada obra que le mueve algo.

**Escala.** Si el 1% del público de la Bienal de 2026 dejara una huella, serían 16.000 huellas y 80.000 USD, de los cuales 28.000 USD irían directo a los escultores y 28.000 USD a la Bienal.

### Por qué UMBRAL se queda con el 20 o el 30%

**1. Está por debajo de lo que se lleva hoy un intermediario del arte.**

| Intermediario | Cuánto se queda | Fuente |
|---|---|---|
| Galería de arte | Entre 40% y 60% de cada venta, con 50% como lo más común | [Hyperallergic](https://hyperallergic.com/1034068/its-time-rethink-the-50-50-split-with-art-galleries/) |
| Bandcamp | 15% en ventas digitales, más el procesamiento del pago | [Bandcamp](https://get.bandcamp.help/hc/en-us/articles/23020665520663) |
| Kickstarter | 5%, más 3% a 5% de procesamiento | [Kickstarter](https://help.kickstarter.com/hc/en-us/articles/115005028634-What-are-the-fees) |
| **UMBRAL** | **30% en una exposición, de los que hasta 40 puntos van a la institución aparte. 35% fuera de ella** | El contrato |

La comparación justa es contra todo lo que se lleva el intermediario. En una galería, el artista se queda con la mitad. En UMBRAL se queda con el 50% en el ejemplo y nunca con menos del 30%, y además la institución cobra su parte sin que salga del bolsillo del artista.

**2. En pagos chicos, el costo fijo pesa mucho.** Una huella son 5 dólares. Un cargo fijo de 0,30 USD más un porcentaje, como el de los procesadores de tarjeta, se come cerca del 10% de ese pago. El 30% de UMBRAL cubre la moneda gratis que se entrega a cada visitante y no genera ingresos, los servidores, el alta y el acompañamiento de cada institución, el diseño de cada moneda y la seguridad del sistema. Sin anuncios y sin vender datos.

**3. Lo que se cobra incluye la transparencia.** En galerías y plataformas el reparto se negocia o no se publica. En UMBRAL el porcentaje de cada parte está en el contrato, el artista lo firma antes de entrar y cualquiera lo puede auditar en la red.

El reparto se revisa con los primeros pilotos. El detalle está en [docs/modelo-de-negocio.md](docs/modelo-de-negocio.md).

## Arquitectura

```mermaid
flowchart LR
  P["Persona del público<br/>entra gratis"] -->|muestra su código en la puerta| S["La sala escanea el QR"]
  S -->|1. registra a quien llegó| U[("Contrato UMBRAL<br/>CDYP…HK72")]
  S -->|2. le da su moneda| M[("Contrato de monedas<br/>CBHT…ZIGB")]
  M -.->|solo a quien la sala registró| U
  M -->|moneda Estuve ahí, numerada| P
  P -->|deja su huella y paga 5 USD| U
  U -->|su parte, en el mismo pago| A["Saldo del artista<br/>cobra cuando quiere"]
  U -->|su parte| I["Institución"]
  U -->|30%| B["UMBRAL"]
  W["La web en el celular<br/>React en Vercel"] -.->|firma con Stellar Wallets Kit| U
  W -.->|textos y fotos| D[("Base de datos")]
  U -.->|guarda el código del texto| D
```

- **El contrato UMBRAL** cobra cada huella y la reparte en la misma transacción. Guarda el saldo de cada artista y de cada institución, que cobran cuando quieren. El administrador no puede tocar esos saldos.
- **El contrato de monedas** entrega la moneda "Estuve ahí". Solo la entrega la cuenta de la sala, solo a quien la sala registró al llegar, una por persona y por exposición, y no se transfiere.
- **El servidor** publica una huella solo después de comprobar en la red que está pagada y que su contenido es el que se firmó.
- **La web** es lo que ve el público. Firma con la billetera que cada uno elija.

**Pruébalo en 1 minuto.** Entra a [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app), abre una obra, escribe tu huella y toca "Conecta tu billetera". Si no tienes ninguna, elige Albedo, que funciona en el navegador. Si tu cuenta es nueva, la web te carga saldo de prueba gratis.

## Por qué Stellar

| Pregunta | Respuesta |
|---|---|
| ¿Quién desconfía de quién? | El artista no tiene por qué confiar en que una plataforma o un museo le liquide lo que le corresponde |
| ¿Qué pasa en la red? | Dejar una huella, apoyar una obra y registrar la llegada a una exposición. Cada una es una transacción firmada |
| ¿Quién cobra y cuánto? | Está escrito en el contrato. El artista firma viendo su porcentaje y nunca recibe menos del 30% |
| ¿Qué pasa si alguien miente? | Nadie puede cobrar el saldo de otro, publicar sin pagar ni conseguir la moneda de una exposición a la que no fue |

Stellar cobra centavos por transacción y confirma en segundos, así que un pago de 5 dólares tiene sentido. Además tiene USDC emitido por Circle y una red de anchors para pasar de dólares digitales a moneda local en Latinoamérica.

| Componente | Para qué |
|---|---|
| Contrato en Soroban (soroban-sdk 30) | Cobra cada huella y la reparte en una sola transacción |
| Segundo contrato en Soroban | La moneda "Estuve ahí", única por persona y por exposición, con el diseño de cada lugar |
| USDC | El pago, en dólares digitales |
| Stellar Wallets Kit | Cada persona elige su billetera, con textos en español |
| Firma de mensajes (SEP-53) | Guardar favoritos y firmar la placa con QR sin gastar |

## Verifícalo en Stellar Expert

Todo lo que muestra la demo pasa de verdad en la red de pruebas de Stellar. Cualquiera lo puede abrir sin cuenta.

| Qué se prueba | Dónde verlo |
|---|---|
| Cada obra, huella, apoyo y cobro | [Contrato UMBRAL](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72), pestaña History |
| Una huella pagada y repartida en el mismo pago | [Comprobante](https://stellar.expert/explorer/testnet/tx/63e11a6634b0a6f2f8900169181bf7c24c1578d228ac08a74bffff69145294f8) |
| Cada moneda entregada, firmada por la sala | [Contrato de monedas](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB), pestaña History |
| El código en la red es el del repositorio | [Corrida pública de verificación](https://github.com/jfacundoayala/umbral/actions/runs/46139902038) |

Stellar Expert muestra "Source code: Unavailable" porque no verifica el código por su cuenta. La prueba de que es el mismo está en la corrida pública. La guía completa, enlace por enlace, está en [docs/stellar-expert.md](docs/stellar-expert.md).

## MVP y hoja de ruta

### Funciona hoy, en la red de pruebas

| Qué | Dónde se ve |
|---|---|
| Mirar todo gratis y sin cuenta | Portada, Obras, cada ficha y UMBRAL ABIERTO |
| Exponer una obra (10 USD o 100 de saldo de prueba) y dejar una huella (5 USD o 50 de saldo de prueba), repartida en el mismo pago | Cada ficha |
| Apoyar con lo que se quiera, con el mismo reparto | Cada ficha |
| El artista cobra cuando quiere | Mis cobros |
| La puerta de la exposición, que registra la llegada y entrega la moneda | La pantalla de la puerta |
| La moneda "Estuve ahí", que se agarra y se gira en 3D | Mi colección y la página de cada moneda |
| Cada exposición con cuánta gente fue, qué dijeron y cuánto juntaron sus artistas | UMBRAL ABIERTO |
| El reparto leído en vivo del contrato | Cuentas claras |

### Hoy es de ejemplo

- El dinero es de la red de pruebas. Nada se cobra con dinero real.
- Los museos y la Bienal son ejemplos pensados para esos lugares, todavía sin acuerdos firmados.
- Las 7 exposiciones, sus obras y sus 29 monedas son de ejemplo.

### Lo que sigue

1. **Piloto con un museo de Resistencia** y personas reales. El Instituto de Cultura del Chaco nos abrió el contacto con dos museos.
2. **Entrar con la huella digital del celular** (passkeys) y comisiones pagadas por UMBRAL, para que nadie tenga que instalar una billetera.
3. **Pasar de dólares digitales a pesos** con un anchor local para museos y artistas.
4. **La moneda abre beneficios** y se puede financiar entre todos una obra nueva.
5. **La Bienal**, con huellas a cada escultor durante sus días.
6. **Red principal con USDC real**, después de cerrar lo pendiente de la [auditoría](docs/auditorias/2026-12-03-auditoria-stellar.md), con la llave del administrador en varias firmas y una consulta legal.
7. **Más ciudades.** Primero Corrientes y Mendoza, después el resto del país y de Latinoamérica.

**Lo que no hacemos.** No lanzamos una moneda que cotice ni vendemos fracciones de obras.

## Calidad y seguridad

- **Contratos.** 103 pruebas del contrato principal (repartos, piso del artista, exposiciones, firmas, montos extremos, moderación, cambios en dos pasos) y 18 del de las monedas.
- **Web.** 158 pruebas y 27 recorridos en el navegador, en celular y escritorio.
- **Base de datos.** El navegador no puede publicar sin pago ni cambiar ni borrar nada.
- **Auditoría del 3/12/2026** con Stellar Raven, las guías de seguridad de Soroban y la documentación oficial de Stellar. Cubre los dos contratos, la web, el servidor y la base, y deja la lista de lo que falta antes del dinero real ([informe](docs/auditorias/2026-12-03-auditoria-stellar.md)).
- **Revisiones anteriores** del 28/11: [con Stellar Raven](docs/auditorias/2026-11-28-stellar-raven.md), [del contrato](docs/auditorias/2026-11-28-contrato.md) y [de la web](docs/auditorias/2026-11-28-web.md).

## Validación con personas de afuera

Entrevistas del 28/11. No anotamos nombres, solo el rol. El registro completo está en [docs/validacion.md](docs/validacion.md).

| Quién (rol) | Qué pasó | Qué cambiamos o confirmamos |
|---|---|---|
| Trabajador del Instituto de Cultura del Chaco | Entendió la idea, respondió muy bien y nos pasó el contacto de dos museos | Fotos más grandes en el celular. El acuerdo es con cada museo, que tiene su propia identidad |
| Escultor ganador de concursos | Contó que muchos escultores premiados la están pasando mal y que le serviría juntar recursos y visibilidad | Confirma el problema. Refuerza las huellas a cada escultor en la Bienal |
| Especialistas en arte y tecnología, en la mentoría del hackathon | Recomendaron ofrecerlo a museos y a la Bienal, no a cada persona, y que la tecnología no se note | Cambiamos el modelo. El cliente es la institución y la web no usa palabras técnicas |

## Cómo correrlo

**Requisitos:** Node 22 o más nuevo, Rust con el destino `wasm32v1-none` (la versión la fija `contrato/rust-toolchain.toml`) y [stellar-cli](https://developers.stellar.org/docs/tools/cli) 30 si quieres compilar o desplegar los contratos.

**1. La web, contra los contratos ya desplegados en la red de pruebas.** No hace falta configurar nada: `app/src/config.ts` trae la red, los contratos y la base pública por defecto.

```bash
cd app
npm install
npm run dev        # http://localhost:5173
npm test           # 158 pruebas
npm run build      # compila y revisa la política de seguridad
npx playwright install chromium && npm run e2e:web   # 27 recorridos en el navegador
```

Para apuntar a otros contratos o a otra base, crea `app/.env.local` con `VITE_CONTRATO_ID`, `VITE_SELLOS_ID`, `VITE_MONEDA_ID`, `VITE_SUPABASE_URL` y `VITE_SUPABASE_CLAVE_PUBLICA`.

**2. Los contratos.**

```bash
cd contrato
cargo test                     # 121 pruebas de los dos contratos
stellar contract build --locked
```

Cómo desplegarlos e inicializarlos está en [docs/contrato.md](docs/contrato.md), y el paso a la red principal en [docs/mainnet.md](docs/mainnet.md) y [contrato/mainnet.sh](contrato/mainnet.sh).

**3. La base y el servidor (opcional, para tener tu propia copia).** Crea un proyecto en Supabase, corre [supabase/esquema.sql](supabase/esquema.sql) y despliega las funciones de `supabase/functions/` (`publicar`, `retirar`, `limpiar`, `favoritos`) con `supabase functions deploy`. Las funciones leen `UMBRAL_CONTRATOS`, `UMBRAL_RPC` y `UMBRAL_FRASE` si quieres cambiar de red.

Más detalle de las piezas en [docs/arquitectura.md](docs/arquitectura.md).

```
contrato/    Contratos Soroban (Rust) y sus pruebas
app/         Web en React + Vite + TypeScript, pruebas y recorridos
supabase/    Base de datos y funciones del servidor
docs/        Contrato, transacciones, arquitectura, negocio, auditorías y legales
```

## Cómo usamos Stellar Raven

[Stellar Raven](https://raven.stellar.org) nos acompañó desde la idea hasta la auditoría.

- **Producto.** De ahí salió repartir el pago dentro del contrato en la misma transacción, cobrar en USDC con montos chicos y firmar mensajes con SEP-53.
- **Proyectos parecidos.** Revisamos proyectos de arte, asistencia y lealtad financiados en Stellar. Por eso no lanzamos una moneda que cotice ni vendemos fracciones de obras.
- **Auditoría del 3/12.** Revisamos los dos contratos con sus guías de seguridad, buscamos en la documentación oficial cómo pasar a la red principal (RPC, passkeys, comisiones patrocinadas, anchors, SEP-50) y comparamos con proyectos financiados por el Stellar Community Fund ([informe](docs/auditorias/2026-12-03-auditoria-stellar.md)).

## Equipo

Facundo Ayala y Lucía Paz, de Resistencia, Chaco. Lucía dibujó cada moneda. El proceso de diseño está en la [bitácora](docs/diseno/bitacora.md). Cuidado de las personas en los [términos de uso](docs/terminos.md) y la [política de privacidad](docs/privacidad.md).

© 2026 equipo UMBRAL. Todos los derechos reservados. El código se publica para revisión y evaluación. Ver [LICENSE](LICENSE).
