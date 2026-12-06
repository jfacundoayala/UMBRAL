# UMBRAL · Statement of Work (SOW) para el Instaward

**Qué pedimos:** 5.000 USD, pagados en XLM, para llevar UMBRAL de la demo en testnet a **un primer UMBRAL ABIERTO con personas reales en un museo de Resistencia, Chaco**: contratos listos para dinero real, usar UMBRAL sin instalar una billetera, una prueba de cobro en pesos con un anchor y la identidad y el diseño web del proyecto. Todo el monto es trabajo de desarrollo y diseño con entregables que se pueden comprobar.

**Plazo:** 30 días desde la aprobación.

**Equipo:** UMBRAL, de Resistencia, Chaco, Argentina.

**Proyecto:** [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app) · [repositorio (MIT)](https://github.com/jfacundoayala/umbral) · [Stellar Apex](https://stellarapex.org/projects/0d994f67-f13f-47eb-8e7d-9ab767ea9150)

## Por qué ahora

- **El producto ya funciona.** Dos contratos en Soroban en testnet, 7 exposiciones de ejemplo, 29 monedas "Estuve ahí" entregadas, 124 pruebas de contratos, 159 de la web y 27 recorridos en el navegador.
- **La puerta está abierta.** El Instituto de Cultura del Chaco nos pasó el contacto de dos museos de Resistencia, y un escultor premiado nos confirmó el problema.
- **Lo que falta para tener personas reales y dólares reales** es justo lo que cubre este pedido: contratos listos para dinero real, usar UMBRAL sin instalar una billetera, una prueba de cobro en pesos y el piloto en la sala.

## Qué gana Stellar

- **Pagos reales en USDC** hechos por gente que no es del mundo cripto: cada huella son 5 dólares que se reparten en el acto entre artista, museo y UMBRAL.
- **Cuentas nuevas en Stellar** desde la puerta del museo: cada visitante que recibe su moneda "Estuve ahí" tiene una cuenta, y con passkeys no necesita instalar una billetera.
- **Un caso que se puede mostrar y copiar:** museos, galerías y la Bienal de las Esculturas, que reunió a más de 1,6 millones de personas en 2026. Al 1% serían 16.000 pagos y 80.000 USDC.

## Entregables y evidencia

| # | Entregable | Cómo se comprueba |
|---|---|---|
| 1 | **Contratos listos para dinero real.** Administrador con varias firmas, parte del artista fija en cada obra desde que se expone y cambios con aviso de 7 días en la red principal | Release en GitHub con el código, pruebas que pasan en CI y transacciones en testnet con la configuración nueva |
| 2 | **Usar UMBRAL sin instalar una billetera.** La persona entra con la huella digital o la cara de su celular (passkeys), y UMBRAL paga el costo de red de cada operación, que son centavos, para que nadie tenga que comprar XLM antes de dejar su huella | Video del recorrido, código en el repositorio y transacciones en la red |
| 3 | **Prueba de paso a pesos con un anchor** (SEP-24, en testnet), para que el artista y el museo vean cómo cobrarían en su moneda | Transacciones y capturas del flujo en `docs/` |
| 4 | **Revisión de seguridad propia y correcciones**, con las guías de Soroban, como paso previo a pedir la auditoría al Audit Bank | Informe en `docs/auditorias/` y commits que cierran cada hallazgo |
| 5 | **Branding, identidad y diseño web.** Manual de identidad de UMBRAL, sistema de diseño de la web, plantillas de moneda y de placa QR para cualquier museo o galería, y mejoras de la experiencia en el celular | Manual en `docs/identidad/`, componentes en el repositorio y la web publicada |
| 6 | **Piloto con usuarios reales: un UMBRAL ABIERTO en un museo de Resistencia** | Acuerdo con el museo, monedas entregadas y huellas, cada una con su comprobante en la red |
| 7 | **Informe público de resultados** con números reales | [Cuentas claras](https://umbralmuseo.vercel.app/cuentas) con datos del piloto, video corto e informe en `docs/` |

**Metas del piloto:** 1 museo con acuerdo, 10 artistas que aceptan exponer, 100 monedas entregadas a personas reales y 30 huellas.

**Red del piloto:** testnet con personas reales. El paso a la red principal con USDC real llega después de la auditoría del Audit Bank.

## Presupuesto

Calculado por horas de trabajo, como piden las guías del SCF. Tarifa de 40 USD la hora.

| Entregable | Horas | USD |
|---|---|---|
| 1. Contratos: varias firmas, parte fija por obra, pruebas y release verificable | 35 | 1.400 |
| 2. Usar UMBRAL sin instalar una billetera (passkeys y costo de red pagado por UMBRAL) | 35 | 1.400 |
| 3. Prueba de cobro en pesos con un anchor (SEP-24, testnet) | 15 | 600 |
| 4. Revisión de seguridad propia y correcciones | 15 | 600 |
| 5. Branding, identidad y diseño web | 25 | 1.000 |
| **Total** | **125** | **5.000** |

El piloto (entregable 6) y el informe (entregable 7) usan lo construido en los entregables 1 a 5 y no suman horas aparte.

### Lo que no pedimos al Instaward y cómo lo cubrimos

Las [guías de presupuesto del SCF](https://stellar.gitbook.io/scf-handbook/scf-awards/build-award/budget-and-deliverable-guidelines) dejan afuera el marketing y la adquisición de usuarios, las auditorías (las cubre el Audit Bank), los honorarios legales, los gastos operativos y los premios. Por eso:

| Gasto | Cómo lo cubrimos |
|---|---|
| Auditoría externa de los contratos | [Soroban Audit Bank](https://stellar.org/grants-and-funding/soroban-audit-bank), cuando el proyecto entre al SCF |
| Difusión, prensa y lanzamiento | Con el capítulo de embajadores de Stellar en Argentina y con los ingresos propios de UMBRAL |
| Lugar, bebidas o catering | Los pone el museo anfitrión, que es quien organiza su exposición |
| Hosting, impresión de placas QR y gastos del día del piloto | Ingresos propios de UMBRAL |
| Consulta legal antes del dinero real | Fondos propios |

## Calendario

| Semana | Qué se hace | Qué queda como evidencia |
|---|---|---|
| 1 | Varias firmas y parte fija por obra en los contratos. Acuerdo con el museo | Release, pruebas y acuerdo |
| 2 | Usar UMBRAL sin billetera. Prueba con anchor en testnet | Código y transacciones |
| 3 | Revisión de seguridad y correcciones. Branding, identidad y diseño web | Informe, commits, manual y web publicada |
| 4 | Piloto con personas reales en la sala, medición e informe | Monedas y huellas en la red, Cuentas claras e informe |

## Qué viene después

- **La Bienal de las Esculturas.** Con este financiamiento llegamos a la Fundación Urunday, que organiza la Bienal, con un proyecto serio: contratos listos, un piloto medido en un museo y la identidad del proyecto terminada. Es lo que necesitamos para proponerles UMBRAL en la próxima Bienal, con huellas a cada escultor mientras talla en vivo frente a más de un millón de personas.
- **Noches de los museos y eventos de galerías.** Son las fechas en que más gente sale a ver arte en una sola noche, y cada museo o galería puede tener su UMBRAL ABIERTO con su propia moneda.
- **De Resistencia al Chaco y al NEA.** Después del piloto, sumamos museos y galerías del interior del Chaco y de la región NEA de Argentina: Corrientes, Misiones y Formosa.
- **Los grandes polos del arte argentino.** Después de la Bienal, Buenos Aires, Córdoba, Santa Fe y Mendoza: las provincias con más artistas, galerías y espacios culturales del país. Después, Latinoamérica.
- **Todo el mundo.** Cualquier museo, galería, bienal o feria de arte del mundo puede abrir su UMBRAL ABIERTO con su propia moneda. El modelo no depende de un socio local: el pago es en USDC sobre Stellar, que ya cruza fronteras, y cada artista cobra en su moneda con el anchor de su país.
- **El SCF.** Con el piloto medido, pedimos la auditoría al Audit Bank y preparamos el Build Award del Stellar Community Fund para pasar a la red principal con USDC real y sostener ese crecimiento.
