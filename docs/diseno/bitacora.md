# UMBRAL — Bitácora de diseño, decisiones y aprendizajes

**Más allá de lo tangible**  
**Responsable de dirección creativa y experiencia:** Lucía Paz · Cofundadora  
**Equipo:** Lucía Paz y Facundo Ayala · Hackathon Sin Coordenada / FLAT 2026 · BAF × Stellar  
**Período documentado:** del 26 al 28 de noviembre de 2026, hora argentina. Primera parte, la jornada del 27/11 y sus antecedentes. Segunda parte, la segunda vuelta del 28/11, día de la entrega.  
**Versión:** 2.0 — registro de diseño completo, en orden de fechas.

> No solo diseñamos una interfaz: buscamos una forma de hacer visible lo que una experiencia despierta en otras personas.

## 0. Cómo leer esta bitácora

Este registro explica el camino de diseño: qué alternativas consideramos, qué cambios pedí como responsable creativa, qué descartamos, cómo resolvimos tensiones y qué aprendimos. Se armó a partir de los bocetos del proceso y los documentos del equipo. Las decisiones y la curaduría son de Lucía; los renders son exploraciones, no capturas de funcionalidades terminadas.

- **Aprobado (A):** dirección elegida por Lucía; no implica que esté programada.
- **Explorado (E):** variante considerada, incluidos bocetos intermedios.
- **Descartado (D):** alternativa que ya no debe implementarse como identidad vigente.
- **Pendiente (P):** decisión conjunta, recurso, ajuste o verificación aún necesaria.
- **Documentado (T):** funcionamiento técnico a cargo de Facundo; su detalle está en la especificación y en las pruebas.

El orden es cronológico por etapas y dependencias de diseño; no pretende fechar cada render individual. El [archivo de evidencias visuales](evidencias/) reúne los bocetos del proceso, numerados para identificarlos. No incluye referencias de terceros sin permiso. El manual final de identidad es la fuente de implementación visual; la bitácora conserva también lo que dejó de estar vigente. La [especificación del proyecto](../spec.md) sigue siendo la referencia técnica.

Cómo cambió la idea del producto, por etapas y con fecha y hora, está en la [evolución de la idea](../evolucion-de-la-idea.md).

## 1. Punto de partida: de una idea cultural a un producto

El proyecto nace de dos ideas: recibir algo significativo de un desconocido y preservar lo cotidiano antes de que desaparezca. La exposición original se llamaba **Lo que no queremos perder** y preguntaba qué aspecto de nuestra vida actual querríamos que siguiera existiendo dentro de cien años. El horizonte 2026–2126 es una pregunta curatorial, no una garantía tecnológica. Una memoria, una fotografía, una voz, una receta, una reflexión o una creación podían convertirse en el origen de otras expresiones.

La constelación humana surge para representar esa continuidad. No es un mapa de popularidad: muestra qué aporte inspiró otro. El proyecto pasó por nueve rondas de discusión de producto, con 90 decisiones documentadas en el Documento Maestro; no se deben confundir esas decisiones con resultados de entrevistas. La dirección artística ya había comenzado a alejarse de la estética espacial dominante para acercarse a una expresión orgánica, humanista y editorial.

El nuevo rumbo técnico discutido con Facundo agregó una economía de participación, artistas y salas, pagos y un registro verificable en Stellar. Como diseñadora me preocupaba que el dinero desplazara la motivación cultural. Se mantuvo como base el acceso de lectura gratuito sin cuenta, la posibilidad de conocer interpretaciones ajenas, el protagonismo de la obra y una tecnología que aparece al participar. El debate de producto continuó durante la revisión de la colección (ver §18).

**Aprendizaje:** diseño no es solo resolver colores. El lenguaje, las acciones disponibles y sus costos determinan a quién invita o excluye el museo.

## 2. Antecedentes nominales y conceptuales (26–27/11)

### 2.1. Nombre

Se buscaron nombres no obvios, preferentemente de una palabra. Entre las alternativas documentadas: Trama, Vestigio, Raigambre, Latencia, Resonancia, Perenne, Vínculo, Cauce, Tránsito; también expresiones como Todavía, En otros y Lo que sigue, y exploraciones de raíz antigua como Limen, Origo y Nodus. No son propuestas comerciales vigentes ni etimologías verificadas.

Se eligió **UMBRAL** por su capacidad de expresar el paso de un estado a otro: del recuerdo privado al compartido, de lo físico a lo digital, del presente al futuro y de la contemplación a la participación. El nombre por sí solo habla más de un comienzo que de la continuidad: por eso las resonancias y la constelación completan su significado. Se pasa de pruebas de marca en minúscula (`umbral.`) y configuraciones serif a UMBRAL en mayúscula, con aire editorial. El nombre se usa para el hackathon; disponibilidad definitiva de marca pendiente.

### 2.2. Lema, tono y concepto rector

Se exploraron «Museo vivo de la experiencia humana» como descriptor, «Donde una experiencia se convierte en el comienzo de otra» y «El arte de dejar huella». El lema elegido es **Más allá de lo tangible**, sin sustituirlo por un nuevo eslogan. La humanidad de lo intangible funciona como concepto de diseño, no como segundo lema obligatorio. La pregunta de los cien años permanece como recurso curatorial, especialmente en la carta de la colección, pero no ocupa necesariamente el hero.

**Aprendizaje:** una marca puede ser sugerente sin explicar todas sus funciones en el nombre. El subtítulo, el recorrido y los contenidos completan su significado.

## 3. Inspiración y exploraciones iniciales

Durante la exploración busqué un lenguaje arquitectónico, moderno, refinado, creativo y sensible. Las referencias visuales aportadas incluían sitios culturales/editoriales con fondos claros, tipografía expresiva, retículas, composiciones de imagen y texto asimétricas, materialidad arquitectónica, piedra, madera, vegetación y fotografías documentales. También instalaciones inmersivas: corredores iluminados, proyecciones, telas translúcidas, visitantes en espacios de luz y arte digital. Observé recursos de constelaciones en la web de Stellar y planteé que la página pudiera reaccionar al desplazamiento o al tacto.

Estas referencias se emplearon para abstraer criterios, no para copiar identidades. Sus autores y licencias no están recuperados con precisión: no se incluyen sus imágenes en el paquete público. La referencia a Stellar describe una observación de diseño, no una afiliación visual o aval.

### 3.1. Rutas exploradas

| Ruta | Qué buscaba | Qué conservamos | Qué no conservamos |
|---|---|---|---|
| Cósmica / tecnológica | Conexiones, datos, profundidad, redes | Puntos, relaciones y luz | Cielo estrellado literal, ciencia ficción y protagonismo de blockchain |
| Humanismo digital (mezcla de mockups 6, 7 y 9) | Persona, interacción, huella tecnológica | Sensibilidad humana y tecnología expresiva | Exceso de oscuridad, efectos futuristas y metáforas demasiado literales |
| Orgánica editorial | Calidez, memoria, papel, materia, siluetas | Aire, texturas sutiles, curaduría | Texturas excesivas, apariencia de archivo antiguo |
| Raíz contemporánea / memoria viva | Institución cultural, escala humana, fotografía | Relación con territorio, composición editorial | Dependencia de arquitectura física, exceso de estética nostálgica |
| Luz ritual | Inmersión, iluminación, sensación de atravesar un espacio | Luz interactiva y atmósfera | Dorados y bronces dominantes, teatralidad, oscuridad uniforme |
| Neoeditorial clara | Blanco/marfil, tinta, acento tecnológico; tipografía como jerarquía | Claridad, contemporaneidad, estructura | Azul cobalto y combinación serif/sans de la etapa anterior |
| Resonancia orgánica minimalista | Lo intangible hecho visible mediante formas y relaciones | Dirección gráfica definitiva | Símbolos demasiado geométricos, literales o decorativos |

Los nombres de ruta describen familias de bocetos; no todas recibieron una votación formal. Mi preferencia en la etapa previa había sido por las composiciones claras con texto oscuro y acentos azules, simples pero diseñadas, antes que las figuras humanas tocando huellas literales. Luego se probó combinar el lenguaje editorial con una experiencia viva, sin limitarla a un edificio museístico.

Evidencias: [raíces y materialidad](evidencias/14-moodboard.jpg), [luz ritual](evidencias/17-luz-ritual.jpg), [raiz contemporánea](evidencias/23-raiz-contemporanea.jpg), [sistema museístico](evidencias/28-sistema-editorial.jpg). Estas imágenes son exploraciones históricas, no plantillas finales.

**Aprendizaje:** lo humano no necesita representarse con manos y rostros en cada página; puede aparecer mediante voz, materia, luz, contenido, gestos de interacción y las relaciones entre personas.

## 4. Revisión de la base recibida de Facundo

Al retomar el proyecto el 27/11, Facundo tenía documentada la portada opción 19, con huella de anillos, los verbos Explorá, Creá, Conservá y Conectá, nodos de distintos tipos de obra, Bodoni Moda e Inter, marfil/tinta/cobalto y una aplicación de prueba publicada. En la etapa previa se había quitado una estrella de cuatro puntas por parecerse demasiado a un logo conocido. Su lista de tareas me pedía decidir portada, capitalización, logo, lema, muestra, aviso de reparto y forma de mostrar las obras, además de revisar pantallas, sello y accesibilidad.

La revisión mantuvo los requisitos de obra al centro, lectura libre, textos simples, reparto visible y uso móvil. Se acordó trabajar pantalla por pantalla y no volver a abrir decisiones aprobadas sin una razón. No se cambian precios, permisos o contratos por razones de estética.

Como antecedente técnico, Facundo informó una constelación 3D más legible, controles táctiles, navegación con teclado, reducción de peso de imágenes, placa firmada y pruebas en Testnet. Estas mejoras motivaron la revisión, pero el presente registro no las certifica.

**Aprendizaje:** una interfaz atractiva debe apoyarse en el recorrido que existe y no inventar nuevas capacidades para que el render parezca completo.

## 5. Evolución tipográfica

| Etapa | Familias consideradas | Estado y motivo |
|---|---|---|
| Humanismo digital | Space Grotesk / General Sans + Inter | Exploración tecnológica; no definitiva |
| Orgánica editorial | Source Serif 4, Cormorant Garamond o Playfair, con Inter/Manrope/DM Sans | Se buscaba una voz institucional con contraste tipográfico |
| Portada anterior / opción 19 | Bodoni Moda + Inter; pruebas de lema en cursiva | Identidad previa documentada; reemplazada |
| Tableros de identidad | Manrope y otras configuraciones de wordmark serif/sans | Comparación de jerarquías y legibilidad |
| Identidad actual | **Manrope** para toda la interfaz | Aprobada: contemporánea, limpia y coherente |

El cambio no implica renunciar al carácter editorial: lo trasladamos de la mezcla tipográfica a la jerarquía, el interlineado, los pesos, las alineaciones y el espacio negativo. El nombre UMBRAL queda en mayúsculas espaciadas. Los titulares ya no necesitan una serif ornamental; el lema no requiere cursiva. Reservamos mayúsculas espaciadas para rótulos breves, evitamos negritas excesivas y texto diminuto.

Especificaciones orientativas finales: 48–64 px H1 escritorio, 32–40 móvil; 28–36 H2 escritorio, 24–28 móvil; cuerpo 16–18; metadatos 12–14 con buen contraste; pesos 400/500/600, 700 con moderación; interlineado 1,5–1,65. No son medidas verificadas del CSS desplegado.

**Aprendizaje:** una sola familia con jerarquías bien construidas puede ofrecer tanto carácter institucional como una combinación de varias tipografías y facilita la consistencia.

## 6. Evolución del color

### 6.1. Paletas históricas documentadas (no vigentes)

| Exploración | Colores de referencia |
|---|---|
| Humanismo digital | `#090D14`, `#172233`, `#58738C`, `#A2DDD9`, `#B0AFDC`, `#F0F2F5` |
| Papel / lino / salvia / arcilla | `#F1EDE4`, `#DBCFBC`, `#A6AD9F`, `#AE8B77`, `#715748`, `#49453E` |
| Archivo humano | `#F1EDE4`, `#DBCFBC`, `#49453E`, `#715748`, `#A6AD9F` |
| Mineral digital | `#F0F2EF`, `#DCE3E0`, `#243638`, `#476C70`, `#90B4B1` |
| Tierra y señal | `#F3ECE5`, `#E5D7CB`, `#392F2C`, `#965C4D`, `#607C78` |
| Umbral nocturno | `#172322`, `#243332`, `#F1EDE4`, `#B7C8AE`, `#82B7B4` |
| Neoeditorial / opción 19 | marfil `#F2EFE6`, tinta `#191919`, cobalto `#2445C7` |
| Resonancia intermedia | marfil `#F2EDE3`, tinta `#1E1B18`, musgo `#5E6654`, petróleo frío `#314B49`, granate `#963E42` en evaluación; bronce en algunas exploraciones |

En el Documento Maestro, Mineral digital era una recomendación, no una decisión definitiva. La etapa cobalto hizo visible lo digital y lo interactivo; la revisión posterior prefirió una continuidad mineral y vegetal menos contrastante con la materialidad de las obras. Se exploró una identidad de mayor calidez mediante bronce y granate, pero se decidió retirar esos acentos. Se compararon portadas con distintos colores de acción y tableros con combinaciones tierra/verde/azul. Se optó por **gris mineral** en sustitución del granate para no incorporar un acento expresivo que compita con el contenido. El bronce queda fuera; no asignamos códigos a muestras que no quedaron documentadas de forma fiable. El petróleo frío es color de acción, no un fondo pastel dominante.

Evidencias: [comparación de portada y paleta](evidencias/33-comparacion-paletas.jpg), [tablero intermedio](evidencias/20-identidad-portada.jpg), [comparación de atmósferas](evidencias/29-atmosferas.jpg).

### 6.2. Paleta definitiva aprobada

| Nombre | HEX | Función |
|---|---|---|
| Marfil | `#F2EDE3` | Superficie principal, formularios, placa, texto claro |
| Tinta | `#1E1B18` | Texto principal sobre claro |
| Musgo | `#5E6654` | Naturaleza, comunidad y acento territorial |
| Petróleo frío | `#314B49` | Acciones, selección, enlaces y logo |
| Gris mineral | `#626B6A` | Información secundaria y líneas en superficies claras, según contraste |
| Niebla mineral | `#D5D9D3` | El cielo, superficies de transición |
| Grafito verdoso | `#243330` | Ficha de obra |
| Verde noche | `#0B1613` | Detalle de huella |

No aplicar el color institucional como filtro obligatorio a las obras. Una pintura puede ser cromáticamente intensa y seguir perteneciendo al museo. Comprobar el contraste de pares reales antes de implementar. Los tonos de renders son ilustrativos; los códigos de esta tabla son los de referencia.

**Aprendizaje:** la paleta es también un sistema funcional. La cantidad de acentos importa tanto como su elección; un museo debe dejar que los contenidos aporten sus propios colores.

## 7. Evolución del logotipo

### 7.1. Exploraciones

- Wordmarks serif y sans, minúscula y mayúscula: diferenciar marca editorial de marca tecnológica. Se opta por mayúsculas espaciadas, sin nombre gigante.
- Puerta, vano, marco o arco arquitectónico: visualizaban el umbral físico. Descartados como símbolo central porque podían reducir el museo a arquitectura o a un edificio.
- Huella dactilar: representaba identidad humana y rastro. Descartada en su forma literal porque parece biometría, vigilancia o autenticación, funciones que el registro no garantiza.
- Ondas paralelas: sugerían propagación; demasiado genéricas si no tenían un centro y relaciones.
- Círculos concéntricos / geometría perfecta: transmitían orden y expansión, pero la forma de diana resultaba rígida, distante y demasiado previsible.
- Órbitas, trazos de contorno y punto central: recuperaban resonancia, conexiones y organicidad. Se compararon rutas geométrica, orgánica y minimalista.
- Fusión de las alternativas preferidas: **Resonancia orgánica minimalista, opción 1 de la fusión**. Aprobada: tres contornos finos, asimétricos, parcialmente cruzados y punto central. No reemplazar por un símbolo distinto de un render.

Evidencias: [familias de símbolos](evidencias/01-exploracion-simbolos.jpg), [wordmarks y arcos](evidencias/04-alternativas-logo.jpg), [resonancia](evidencias/25-resonancia.jpg), [orgánica](evidencias/30-identidad-organica.jpg), [minimalista](evidencias/32-resonancia-minimalista.jpg), [geométrica](evidencias/34-identidad-geometrica.jpg), [fusión](evidencias/05-fusion-organica.jpg). Los rótulos de los renders no sustituyen la elección expresada; algunos tableros muestran un símbolo o color ya descartado.

### 7.2. Sentido y configuración final

El punto simboliza una presencia, una obra o el origen de una experiencia; las líneas son las resonancias que se generan a su alrededor. La asimetría reconoce que los vínculos humanos no son perfectos ni se expanden de manera idéntica. Las líneas no deben cruzar el wordmark ni otros textos.

Se prevén versiones horizontal, vertical, símbolo aislado y monocroma invertida. Fondo marfil y marca petróleo; sobre fondos profundos, marfil. Sin sombras, biseles, degradados ni neón. El dibujo de construcción SVG del manual es un boceto, no el maestro vectorial final. Pendiente vectorizar fielmente la imagen aprobada, definir zonas de seguridad y probar tamaños pequeños.

**Aprendizaje:** la sutileza orgánica representa mejor nuestra idea que una metáfora literal. La consistencia de un símbolo vale más que producir variantes nuevas cada vez que cambia una pantalla.

## 8. Profundidad: del museo claro al interior de una huella

Se compararon atmósferas de fondo mineral, petróleo, gris nocturno y verdes profundos. Los primeros intentos alternaban fondos cálidos y fríos de forma decorativa; luego se convirtió esa diferencia en una narrativa de navegación. La profundidad debía aumentar al acercarnos a una experiencia concreta, no convertir todo el sitio en modo oscuro.

| Nivel | Fondo aprobado | Acción emocional |
|---|---|---|
| Inicio | Marfil `#F2EDE3` | Descubrir |
| El cielo | Niebla mineral `#D5D9D3` | Explorar |
| Ficha de obra | Grafito verdoso `#243330` | Contemplar |
| Detalle de huella | Verde noche `#0B1613` | Conectar |

Exponer, Cobrar y UMBRAL ABIERTO recuperan superficies claras por legibilidad y uso práctico. Se descarta el petróleo pastel como gran fondo y se evita usar verde oscuro de manera uniforme. Las transiciones son suaves y opcionales para movimiento reducido. Ver [comparativa](evidencias/29-atmosferas.jpg).

**Aprendizaje:** el color puede comunicar un cambio de estado o de atención, como atravesar salas de una exposición, sin depender de una animación espectacular.

## 9. Portada — de la opción 19 a la opción 2

Se exploraron hero con figura humana, huella translúcida, imagen escultórica lateral, composición con bloques editoriales, versiones inmersivas oscuras y variantes centradas. Las primeras rutas de arte utilizaban imágenes de personas y materialidad; otras recuperaban la obra central con relaciones finas. El pedido fue evitar lo demasiado literal y una marca sobredimensionada. No queríamos una portada de empresa tecnológica, ni una sala virtual reducida a imágenes arquitectónicas.

Se aprobó la **opción 2 centrada, limpia**: obra suspendida protagonista, conexiones orgánicas sutiles, aire y un único CTA principal hacia El cielo («Explorá el museo» como texto orientativo). El lema conserva su jerarquía sin ocupar toda la pantalla. La luz y las conexiones expresan interacción, no se confunden con huellas verificadas. La portada debe explicar que mirar es gratuito y no requiere cuenta.

Secuencia editorial: inicio → Nuestra esencia («Cada obra deja algo en nosotros. Cada huella deja algo en la obra») → El cielo → cómo participar → UMBRAL ABIERTO → economía y transparencia → pie legal. La economía sostiene la experiencia, pero no es el hero. Se rechaza la franja verde ondulada como recurso repetido; no se reintroduce en otros niveles.

Evidencias: [hero cálido](evidencias/07-hero-calido.jpg), [hero alternativo](evidencias/08-hero-alternativo.jpg), [portada oscura](evidencias/19-portada-oscura.jpg), [portada clara con secciones](evidencias/21-portada-editorial.jpg), [portada centrada](evidencias/24-portada-centrada.jpg), [sistema previo](evidencias/15-sistema-previo.jpg). La última referencia centrada orienta la elección; sus elementos secundarios no son todos definitivos.

**Aprendizaje:** el protagonismo no se gana haciendo la marca más grande; la claridad del recorrido y la obra construyen identidad de manera más memorable.

## 10. El cielo — evolución de galería a Atlas vivo

La plataforma anterior mostraba obras expuestas. Evaluamos una galería convencional, una distribución de objetos/nodos flotantes y la combinación de ambas. La galería es clara, pero una grilla por sí sola no comunica el carácter de descubrimiento y continuidad. Un mapa espacial sin alternativa puede ser desorientador.

Se aprueba **opción C, Atlas vivo** con dos vistas equivalentes:

- Explorar: mapa espacial de obras, desplazamiento y selección; cada pieza actúa como universo con sus propias conexiones.
- Galería: grilla editorial, imágenes, títulos, expositor y tipo, con filtros solo si están soportados.

El fondo pasa a niebla mineral. Se elimina la franja verde ondulada inferior. La experiencia espacial no debe ser una obligación; conservar un modo legible para móvil, teclado y personas que prefieren listados. No confundir Atlas (distintas obras) con constelación (huellas vinculadas a una obra). Implementación del Atlas pendiente de coordinación, no una afirmación sobre la app actual.

Evidencias: [galería](evidencias/09-galeria-onda.jpg), [galería revisada](evidencias/06-galeria-limpia.jpg), [galería alternativa](evidencias/22-galeria-alternativa.jpg), [atlas](evidencias/18-atlas.jpg), [atlas con franja descartada](evidencias/26-atlas-onda.jpg).

**Aprendizaje:** el modo inmersivo y el modo convencional no compiten; dan libertad de elección y reducen barreras.

## 11. Ficha de obra y constelación de huellas

Se pasó de una ficha clara con imagen y distribución de información a una experiencia de contemplación sobre grafito verdoso. Se compararon variantes oscuras y se hizo explícita la necesidad de no confundir nodos de distintas obras con las respuestas de una sola pieza. La obra ocupa el centro de la constelación tridimensional; los nodos representan huellas reales y las líneas sus continuaciones. La selección de un punto revela nombre o seudónimo y frase; la huella se ve en el verde noche. La imagen puede ampliarse; audio cuando corresponda, con controles y transcripción. Mantener título, expositor y opción de volver/compartir.

Se conservan **Continuar** y **Apoyar** como acciones distintas. Se evita el brillo exagerado, fondos recargados, ondas ornamentales y jerarquías basadas en montos. Facundo había informado que los nodos con más continuaciones pueden crecer; esto no debe interpretarse como calidad cultural ni pago. La interfaz debe permitir acceso a una lista equivalente, y usar los datos reales para representar conexiones, no una constelación decorativa.

La dirección conceptual y cromática fue aceptada; el render exacto no quedó completamente validado porque varias versiones mostraban la pantalla incorrecta. Se decidió seguir con las otras funciones sin reabrir el trabajo; revisar la ficha implementada y su composición final con Lucía.

Evidencias: [ficha clara intermedia](evidencias/16-ficha-clara.jpg), [atmósferas oscuras](evidencias/29-atmosferas.jpg). Los diagramas de huellas de la sesión de diseño son esquemáticos; no representan una prueba de render 3D.

**Aprendizaje:** la visualización tiene significado solo si cada relación corresponde a una contribución real. El fondo debe servir al contenido y la legibilidad.

## 12. Continuar y Apoyar

Se exploraron dos formularios independientes en diálogo con la ficha oscura: contexto de obra visible y superficie de formulario marfil. Se aprobó distinguir participación escrita y aporte económico sin texto. No se obliga a quien quiera apoyar a redactar un testimonio.

**Continuar:** «Dejá tu huella» / «¿Qué despertó esta obra en vos?». Texto breve, nombre o seudónimo; límite documentado 300 caracteres; mostrar texto de origen cuando se responde a otra huella. Precio y reparto antes de confirmar; billetera solo en el momento necesario. Tras confirmación real, aparece un nuevo nodo; propuesta de mensaje «Ahora sos parte de esta historia». No crear el nodo antes de la confirmación ni ocultar errores.

**Apoyar:** «Apoyá esta obra» / «Tu aporte ayuda a sostener a quien la creó». Elegir monto y moneda; mostrar importe, reparto y destino; sin escribir una huella obligatoriamente. No presentar conversiones ilustrativas como cotización real. Los importes preseleccionados y controles son sugerencias de UI, no restricciones del contrato.

El reparto habitual del 70% al expositor y 30% a UMBRAL debe actualizarse en pantalla si hay una sala. XLM y USDC son alternativas, no equivalencias al tipo de cambio; usar la configuración efectiva. La interfaz tiene que informar los estados: revisión, firma, procesamiento, confirmación, cancelación o fallo.

Evidencias: [formularios variante 1](evidencias/11-continuar-apoyar.jpg) y [variante 2](evidencias/12-continuar-apoyar-alternativa.jpg). Algunos importes y elementos del render son ilustrativos, no evidencia de cobros ni especificaciones técnicas.

**Aprendizaje:** apoyar y responder son acciones diferentes; unirlas obligatoriamente puede confundir el valor cultural con el económico.

## 13. Exponer — de formulario técnico a gesto de museo

Se conserva el verbo **Exponer**, elegido frente a «Abrir una obra». Se probaron formularios con carga de archivo, vista previa lateral y una distribución vertical por pasos. Se aprobó un fondo marfil, jerarquía sencilla y un recorrido de tres momentos: Tu obra → Vista previa → Confirmar. Mostrar título, descripción, imagen y/o audio, permisos, revisión, costo y confirmación. El marco debe sentirse cultural, no como una carga de NFT.

El documento técnico indica título hasta 20 palabras, descripción hasta 400 caracteres, medios hasta 5 MB; verificar límites efectivos y si son por archivo. Texto solo también está contemplado por una pieza de ejemplo. En renders aparecen otros límites y campos; son propuestas no vinculantes. No agregar video, textos largos, categorías obligatorias ni nuevas validaciones por estética sin coordinar. Precios documentados: 2 USDC o 20 XLM. Los permisos y la firma deben ser claros, con estados de publicación reales.

Evidencias: [formulario de dos columnas](evidencias/35-exponer-escritorio.jpg), [exponer vertical](evidencias/03-exponer-vertical.jpg), [exponer alternativa](evidencias/13-exponer-alternativa.jpg).

**Aprendizaje:** llamar «exponer» a una acción comunica pertenencia al museo, pero no debe sugerir que hace falta ser un profesional reconocido para usarla. La amplitud del rol de expositor está pendiente de confirmación conjunta.

## 14. Cobrar — claridad sin estética financiera dominante

Se aprobó la pantalla clara «El valor de tu arte» con aviso visible «Entorno de prueba · Sin dinero real». Se exploraron dos tarjetas de saldo independientes (XLM y USDC), selección de moneda, revisión del monto, confirmación de retiro a billetera e historial de movimientos. No se suman monedas diferentes, no se muestran gráficos de especulación, ni se priorizan precios sobre la obra. El historial queda condicionado a los datos disponibles. Cifras como 120 XLM y 24,50 USDC en renders son ejemplos, no fondos reales. Mostrar el reparto habitual y la excepción por sala.

Los renders de Cobrar reaparecieron por error cuando ya estábamos diseñando UMBRAL ABIERTO. Pedí explícitamente no repetir pantallas aprobadas; se corrigió el método de revisión y se avanzó con bocetos focalizados. No son nuevas iteraciones aprobadas por el hecho de aparecer dos veces.

Evidencias: [Cobrar](evidencias/02-cobrar.jpg), [duplicado de Cobrar](evidencias/10-cobrar-duplicado.jpg).

**Aprendizaje:** un proceso de diseño con muchas iteraciones requiere control de versiones y revisión atenta. Un resultado visualmente pulido puede ser irrelevante si responde a otra tarea.

## 15. UMBRAL ABIERTO — dimensión comunitaria

El equipo exploró nombres como encuentro, convención, ronda, juntada, visita, función, peña y noche de huellas. Se eligió **UMBRAL ABIERTO**: comunica apertura y extiende la experiencia digital a un espacio compartido, sin identificarla con una institución ajena.

La sección recupera fotografía documental de personas, marfil, musgo y petróleo. Encabezado propuesto «Hay experiencias que merecen ser compartidas», invitación a descubrir encuentros y listado con modalidades Todos/Presenciales/Virtuales. Una ficha de encuentro debería comunicar fecha, lugar o modalidad, sala responsable y condiciones de patrocinio. «Con el apoyo de» se reserva para aliados reales y debe ser discreto. «Organizá un encuentro» depende del flujo disponible. Los nombres de encuentros y logos institucionales de los renders no son una agenda ni patrocinios confirmados.

Flujo presencial informado: persona muestra su QR de cuenta, sala lo escanea y emite invitación de uso único, fondo cubre la acción y aparece el sello en el registro confirmado. Se conserva como propuesta un flujo virtual con código rotativo para encuentros en vivo; queda para después de la entrega si no está operativo. Un código puede compartirse y el registro no certifica infaliblemente la presencia física o virtual. No confundir el QR de cuenta con la placa de una obra. La estética debe acompañar el propósito de bajar barreras de participación.

Evidencia: [UMBRAL ABIERTO](evidencias/27-umbral-abierto.jpg). Es un render hecho fuera de la secuencia correcta; la dirección se aprobó en el boceto de la sesión de diseño. No tomar los nombres de socios o eventos del render como reales.

**Aprendizaje:** el museo digital puede devolver actividad al territorio y no reemplazarlo. Las instituciones y el patrocinio pueden facilitar acceso, pero no deben convertirse en publicidad dominante.

## 16. Sello Estuve ahí y placa física

### 16.1. Sello

Se discutió si la modalidad virtual debía tener otro mensaje («Estuve en vivo»). Preferí el mismo texto **Estuve ahí** en ambas, con identificación de modalidad Presencial o Virtual. Se diseñaron tres variantes:

| Opción | Revisión | Resultado |
|---|---|---|
| 1. Sello circular | Doble círculo, composición radial | Descartado: no me gusta lo perfectamente circular |
| 2. Resonancia abierta | Trazos exteriores abiertos y asimétricos | Preferida; señalé que una línea atravesaba las letras de UMBRAL ABIERTO. Se abrió el espacio superior para que ninguna línea interfiera con texto |
| 3. Firma de presencia | Símbolo lateral, división fina, texto alineado | Preferida; sobria y adaptable a espacios reducidos |

Se aprobó conservar 2 y 3 como **dos configuraciones del mismo sello**, no dos identidades: Resonancia abierta principal para recuerdos y encuentros; Firma de presencia compacta para huellas, perfiles y móvil. Colores marfil/petróleo y versión invertida; musgo y petróleo como acentos propuestos para modalidad, nunca única señal. Vectorización definitiva pendiente. El sello corresponde a participación invitada registrada, no un NFT ni una certificación absoluta de presencia. Las primeras imágenes de branding contienen sellos circulares descartados; no reutilizarlos. Las versiones refinadas fueron bocetos SVG de la sesión de diseño; todavía no hay una exportación gráfica final.

### 16.2. Placa QR

Se comparó formato A vertical (12 × 18 cm sugeridos) y B horizontal (20 × 11 cm sugeridos). Aunque la recomendación inicial fue la horizontal, elegí **vertical** por su carácter contemplativo. Se mantiene la estética de señalética museística: símbolo, UMBRAL, lema, título de obra, expositor, QR centrado y textos «Descubrí lo que no se ve» / «Escaneá y explorá sus huellas». Mirar sin cuenta; sin criptomonedas ni precios impresos.

Se exploraron aluminio esmaltado marfil, acero inoxidable cepillado, metal verde petróleo y cartulina mate. Aluminio marfil mate es recomendación de material definitivo, cartulina mate para prototipo, no decisiones de fabricación confirmadas. Dimensiones propuestas, no ensayos de escala. El QR debe ser el firmado que corresponda a la obra y tener contraste y zona libre; probar lectura real. Una firma identifica una cuenta firmante, no prueba por sí sola identidad del escultor ni autoría legal. No usar los QR ficticios de bocetos.

**Aprendizaje:** una misma identidad puede adoptar configuraciones según el soporte. La lectura del texto y la funcionalidad de un QR tienen prioridad sobre las líneas decorativas. El diseño físico vuelve tangible nuestro concepto sin competir con la obra.

## 17. Sistema de iconografía, movimiento y respuesta

### 17.1. Iconos (aprobado)

Se definió combinar símbolos propios y convencionales. Los propios expresan significado: El cielo (órbitas/nodos), Huella (contornos y punto), Continuar (rama), Memoria (capas), Encuentros (dos formas relacionadas), Constelación (nodos vinculados). La biblioteca funcional propuesta es Lucide para Galería, Exponer, Apoyar, Cobrar, Mi cuenta, Compartir, Buscar, Filtrar, Presencial, Virtual, QR, Verificar, Escuchar, Ampliar, Volver y Menú. Los nombres accesibles y textos acompañan las acciones principales; no obligar a interpretar símbolos nuevos.

Retícula base 24 × 24, trazo 1,5 px, terminaciones suaves, iconos 24 px o 32–48 cuando corresponda, objetivos táctiles de 44 × 44 px. Sobre claro, petróleo; sobre profundo, marfil. SVG propios aún requieren construcción final. No usar iconos de funciones ausentes como controles activos.

### 17.2. Animación (dirección aprobada)

El museo debe responder a nuestra presencia, pero no sentirse inquieto. Pedí explorar la posibilidad de dejar una estela al desplazarse o tocar, y la transformamos en una resonancia visual temporal. Las líneas se expanden y desaparecen; no se registra una huella por cada clic. La luz interactiva sugiere presencia mediante puntos que responden al cursor o tacto, sin neón. Se propuso arte generativo que varía según la cantidad y estructura de huellas reales, no valores económicos. Tras confirmar una huella aparece su nodo y una breve resonancia. La transición cromática refuerza el paso de Inicio → El cielo → Obra → Huella.

| Efecto | Tiempo propuesto | Prioridad orientativa |
|---|---:|---|
| Resonancia al tacto | 900 ms | Alta |
| Iluminación de nodos | 250 ms | Alta |
| Transición de atmósfera | 450 ms | Alta |
| Aparición confirmada de huella | 1200 ms | Alta |
| Movimiento contemplativo | 20–30 s/ciclo | Media |
| Arte generativo | Dinámica según datos | Media |
| Transición entre obras | 600 ms | Media |

Todas son propuestas aprobadas como dirección, no implementaciones medidas. Detener movimiento continuo, respetar `prefers-reduced-motion`, evitar destellos y no condicionar lectura a una animación. No sacrificar el rendimiento ni el flujo de pago por efectos.

**Aprendizaje:** la mejor interacción tiene una razón, responde a un estado real y puede omitirse sin perder contenido. Un visitante debe poder navegar sin efectos.

## 18. Curaduría: volver a la esencia del museo

### 18.1. Tres versiones de la colección

La colección de prueba recibida de Facundo tenía seis obras inventadas y gráficos abstractos en los colores de UMBRAL: Viento en el parque, El río que canta, Mujer que mira el río, Mural de los oficios, Carta a la plaza y Círculos de la estación. Permitía probar fotos, texto, audio y cadenas de huellas, pero faltaba una narrativa común.

Primero se propuso **Lo que permanece**, ampliando las disciplinas y refinando los títulos: La memoria del río, El río que canta, Lo que el viento deja, Las manos que recuerdan, Carta a la plaza y Resonancias del tiempo. Eran propuestas de textos e imágenes, no sustituciones efectuadas en la app.

Pedí recuperar el contexto de Resistencia, Capital Nacional de las Esculturas, su Bienal, los escultores, pintores, museos y artistas emergentes. Consideramos seleccionar obras reales, pero no contábamos con autorizaciones para el cierre de la entrega. Se decidió trabajar con piezas propias o ficticias rotuladas como demostrativas, sin imitar obras identificables. El caso territorial se inspira en el museo urbano y las instituciones existentes, sin afirmar acuerdos con Fundación Urunday, la Bienal, MUBA, Fogón de los Arrieros, Casa de las Culturas, Museo de Medios ni municipio. No competimos con el catálogo de esculturas: buscamos sumar resonancias humanas y participación.

En ese momento planteé que el giro hacia el arte profesional me hacía perder de vista el proyecto original. Pregunté si podría publicar una receta de mi abuela, la voz real de una persona y una foto de la ciudad de antes. Para mí, no debe exigirse título profesional, trayectoria ni fama para ser artista dentro del museo. Propuse que cualquier adulto con contenido propio o autorizado pueda asumir el rol de expositor; el uso del término artista dentro de UMBRAL no es una acreditación. Esta postura queda pendiente de confirmación de Facundo, no se presenta como regla técnica ya pactada. No se modifica unilateralmente el modelo de pagos.

La colección definitiva aprobada, **Una ciudad que resuena**, recupera tres dimensiones: Arte (lo que creamos), Memoria (lo que conservamos), Experiencias (lo que vivimos y compartimos). No son necesariamente categorías implementadas en la app. Resistencia es el origen, no el límite. La colección puede hablar del patrimonio material y del intangible con igual dignidad.

| Etapa | Colección de seis piezas |
|---|---|
| Base de Facundo | Viento en el parque; El río que canta; Mujer que mira el río; Mural de los oficios; Carta a la plaza; Círculos de la estación |
| Lo que permanece (explorada) | La memoria del río; El río que canta; Lo que el viento deja; Las manos que recuerdan; Carta a la plaza; Resonancias del tiempo |
| Una ciudad que resuena (primera selección) | Entre raíces; Colores del monte; Un poquito a ojo; La ciudad que fuimos; Cuando las puertas quedaban abiertas; Carta a quienes todavía no llegaron |
| Una ciudad que resuena (aprobada) | Entre raíces; Colores del monte; **La sopa paraguaya de Mirta**; La ciudad que fuimos; Cuando las puertas quedaban abiertas; Carta a quienes todavía no llegaron |

### 18.2. Piezas y dirección de arte aprobadas

Texto curatorial: «Una ciudad no está hecha solamente de sus calles, sus edificios y sus esculturas. También está hecha de las voces, los recuerdos y las experiencias de quienes la habitan».

| Pieza | Expositor | Medio / intención visual | Huellas de muestra |
|---|---|---|---:|
| Entre raíces | Julián R. (ficticio) | Escultura de piedra clara, dos formas orgánicas entrelazadas, espacio verde inspirado en Resistencia | 4 |
| Colores del monte | Emilia S. (ficticia) | Pintura de artista emergente, pinceladas expresivas, quebracho y tierras rojizas, verdes, amarillos y azules | 3 |
| La sopa paraguaya de Mirta | Lucía P. (auténtica) | Receta familiar, fotografía propia o ilustración identificada, texto editorial legible | 0 |
| La ciudad que fuimos | Ernesto D. (ficticio) | Foto monocromática recreada de ciudad de mediados del siglo XX, no documento histórico | 4 |
| Cuando las puertas quedaban abiertas | Beatriz L. (ficticia) | Audio dramatizado, patio chaqueño, dos sillas vacías, puerta abierta, luz de tarde | 3 |
| Carta a quienes todavía no llegaron | Victoria A. (ficticia) | Texto, cubierta tipográfica opcional, reflexión hacia generaciones futuras | 4 |

Se pasó de una intención de 22 huellas de ejemplo a 18 al retirar las cuatro ficticias de la receta. Las respuestas de las otras cinco piezas se rotularán como ficción. Se pensaron expresiones espontáneas, emotivas, críticas y continuaciones entre desconocidos, no solo frases poéticas. No utilizar las imágenes de búsqueda del chat como recursos de producción sin derechos; las imágenes originales y el audio no se habían creado al cerrar la jornada. Los textos completos de las otras cinco piezas y sus relaciones están en el manual final.

### 18.3. Mi aporte auténtico: La sopa paraguaya de Mirta

Decidí reemplazar las tortas fritas ficticias por una receta de mi abuela y figurar como **Lucía P.**. No quería que la pieza fuera una imitación de memoria familiar: quería aportar un contenido real. Compartí la nota de la receta y precisé cuatro huevos, queso duro, queso blando y ricota en lugar de «3 quesos», además de manteca y los demás ingredientes. Se mantuvieron las cantidades de harina, harina de maíz, cebolla y manteca; no se inventaron las cantidades de quesos o leche ni el final de cocción. La nota original es incompleta; queda por cerrar la preparación. No se incluye la captura privada en este repositorio.

En el texto inicial se hablaba de preservar saberes familiares de forma general. Expliqué que mi abuela llegó de Paraguay a los diez años y que la sopa significa felicidad, encuentro, festividad y regreso a mi infancia. La primera redacción fue demasiado cercana a mi explicación oral; pedí que sonara natural y coherente, no una transcripción literal. La segunda versión quedó aprobada:

> Esta es la receta de mi abuela Mirta, quien llegó desde Paraguay a los diez años. Su sopa paraguaya se convirtió en una tradición familiar, presente en cada cumpleaños, celebración y encuentro. Siempre intento recrear ese sabor tan especial, porque en él encuentro la felicidad de mi infancia, el cariño de mi abuela y la alegría de estar en familia.

La obra se ubica en Memoria / patrimonio gastronómico familiar. Su constelación empieza vacía, sin testimonios inventados: «Esta historia está esperando su primera huella». La fotografía y la presentación final de la receta quedan pendientes; si el texto supera los límites del formulario, considerar imagen editorial legible y alternativa accesible. No simular que un manuscrito o foto ilustrativa es de la abuela. Revisar el consentimiento familiar antes de publicación pública de material identificable.

**Aprendizaje:** una pieza auténtica permite comprobar si el concepto original es comprensible, más allá de la etiqueta de «artista». La curaduría no puede convertirse en un filtro de prestigio ni confundir ficción, archivo histórico y experiencia real.

## 19. Móvil y accesibilidad

La prioridad es una experiencia web responsive, no una app nativa. Pensamos en el visitante que encuentra una escultura, escanea una placa y entra desde el teléfono sin registro previo. Se propuso barra inferior con El cielo, Encuentros, Exponer y Mi cuenta (Cobrar accesible desde cuenta); podría ocultarse durante contemplación si hay salida clara. En El cielo mantener selector Explorar/Galería. En la ficha, foto/título/expositor arriba, descripción desplegable cuando corresponda, constelación táctil con alternativa en lista y acciones separadas. El estado vacío de la receta auténtica se incluyó en el boceto móvil.

| Decisión | Criterio recomendado |
|---|---|
| Lectura | Manrope, cuerpo 16 px o más, escalable, interlineado suficiente |
| Contraste | 4,5:1 para texto normal; verificar combinaciones reales y foco |
| Tacto | 44 × 44 px de objetivo, márgenes laterales orientativos de 20 px |
| Navegación | Vertical/horizontal, zoom, teclado, foco visible, alternativa a gestos espaciales |
| Imagen | Texto alternativo adecuado; decoración no anunciada |
| Audio | Controles simples, transcripción, sin reproducción automática |
| Movimiento | Reducción y pausa de animaciones, alternativa estática |
| Pagos | Precio y reparto legibles antes de firmar; errores claros; billetera cuando corresponda |
| QR | Acceso directo para mirar; lectura gratuita sin cuenta |

Facundo informó pruebas previas a 375 y 390 px y mejoras de contraste y teclado. La adaptación aprobada es una propuesta, no certificación de accesibilidad. Retestar después de los cambios: tamaños 320/375/390/768 y escritorio, teclado, lectores de pantalla, aumento de texto, conexión lenta y rechazo de billetera. No adjudicar una puntuación Lighthouse previa a una interfaz que acaba de cambiar. La experiencia intergeneracional es parte del propósito, no solo una lista de requisitos técnicos.

**Aprendizaje:** la accesibilidad es especialmente importante para un museo de memorias: excluir a personas mayores o a quien no sabe usar un mapa 3D contradice la idea misma de UMBRAL.

## 20. UX writing: del lenguaje técnico al cultural

| Concepto | Texto/criterio aprobado u orientativo |
|---|---|
| Lema | Más allá de lo tangible |
| Esencia | Cada obra deja algo en nosotros. Cada huella deja algo en la obra. |
| CTA inicial | Explorá el museo |
| Atlas | Cada obra, un universo por descubrir. |
| Participar | Dejá tu huella / ¿Qué despertó esta obra en vos? |
| Confirmación | Ahora sos parte de esta historia. |
| Estado sin huellas | Esta historia está esperando su primera huella. |
| Apoyo | Apoyá esta obra / Tu aporte ayuda a sostener a quien la creó. |
| Exponer | Tu obra / Vista previa / Confirmar |
| Cobrar | El valor de tu arte / Retirá tus ingresos |
| Encuentro | Hay experiencias que merecen ser compartidas. |
| Sello | Estuve ahí · Presencial / Virtual |
| Placa | Descubrí lo que no se ve. / Escaneá y explorá sus huellas. |
| Entorno | Entorno de prueba · Sin dinero real |

Español rioplatense, cercano, claro, sin dramatizar ni forzar emociones. Hablar de dinero/fondos, no «plata» en la interfaz. Evitar tecnicismos hasta que sean necesarios, sin ocultar condiciones económicas. No prometer ser el primer o único museo, permanencia indefinida, seguridad absoluta, descentralización total o ingresos actuales. No confundir una verificación de registro con veracidad del relato. No convertir el aporte en propiedad sobre la obra.

## 21. Revisión de producto vinculada al diseño (no cambios de contrato)

El trabajo de revisión con Stellar Raven y las aclaraciones de Facundo ayudaron a identificar textos y promesas que debían corregirse. Las comparaciones con otros proyectos sirven internamente para entender qué es diferencial; no se incorporan nombres de competidores al pitch por decisión comunicada del equipo. No afirmar ser «los primeros». Se mantiene la frase de producto «No vende obras: vende participación».

La corrección del reparto fue importante: antes aparecía «40% de la parte del artista»; Facundo aclaró que es **hasta 40% del pago total**, sale de la parte del expositor y este conserva al menos 30%. Mostrar el reparto efectivo y las condiciones de sala. El modelo es experimental y no está validado comercialmente.

| Acción | Funcionamiento documentado |
|---|---|
| Mirar/escuchar/explorar | Gratis sin cuenta |
| Favoritos | Gratis con cuenta |
| Exponer | 2 USDC o 20 XLM, 100% UMBRAL |
| Continuar obra o huella | 1 USDC o 10 XLM; habitualmente 70% expositor, 30% UMBRAL |
| Apoyar | Monto libre; habitualmente 70/30 |
| Muestra de sala | 0–40% total para sala; 70–30% expositor, 30% UMBRAL, según acuerdo firmado |
| Invitación | Costo cubierto por fondo de sala cuando corresponda |

El público que responde no cobra por hacerlo; el reparto corresponde al expositor de la obra original. Los precios no son equivalencias cambiarias. Se usa Testnet; no se muestran saldos de prueba como ingresos reales. Facundo informó el contrato actualizado, 55 pruebas de contrato y recorrido de prueba con exponer/continuar/apoyar/cobrar; estas evidencias deben consultarse en el repositorio (`docs/txs.md`). La bitácora no ejecutó pruebas. El contenido vive en una base de datos; Stellar registra códigos, relaciones y pagos. La persistencia del registro no equivale a preservar indefinidamente los medios. No agregar NFT, reventa, mainnet, tarjeta ni transferencia como promesas de diseño.

## 22. Registro compacto de decisiones y estado al cierre

| Área | Antes / alternativas | Resultado | Estado |
|---|---|---|---|
| Nombre | Nombres largos, palabras y raíces antiguas | UMBRAL | A, marca legal P |
| Capitalización | umbral., serif y variantes | UMBRAL en mayúsculas | A |
| Lema | Descriptores y frases alternativas | Más allá de lo tangible | A |
| Concepto | Humanismo digital, huella literal, museo de arte | Humanidad de lo intangible, arte/memoria/experiencias | A creativo; alcance P |
| Logo | Arcos, huella, geometría, ondas | Resonancia orgánica minimalista, opción 1 fusión | A; vector P |
| Tipografía | Serif + Inter, familias digitales | Manrope única | A |
| Color | Cobalto, bronce, granate, paletas cálidas/frías | Marfil/tinta/musgo/petróleo/gris mineral | A |
| Profundidad | Fondo único, petróleo pastel | Niebla → grafito → verde noche | A |
| Portada | Opción 19, héroes laterales/oscuros | Opción 2 centrada | A |
| El cielo | Galería, atlas y franja decorativa | Atlas vivo C + Galería, sin onda | A; implementación P |
| Ficha | Clara y variantes profundas | Grafito, obra y huellas reales | A dirección; render exacto P |
| Huella | Nodo en ficha | Detalle verde noche, texto y relación | A dirección |
| Continuar | Formulario | Contexto oscuro, superficie clara, precio/reparto previo | A |
| Apoyar | Acción económica | Monto libre, texto no obligatorio | A |
| Exponer | Formulario directo / dos columnas | Tres momentos, vista previa y permisos | A |
| Cobrar | Tablero de saldos | El valor de tu arte, monedas separadas | A |
| Encuentros | Nombres múltiples | UMBRAL ABIERTO | A; escaneo P |
| Sello | Circular y alternativas | Principal abierta + firma compacta | A; vector P |
| Placa | Horizontal vs. vertical | Vertical | A; material/QR P |
| Iconografía | Convencional vs. propia | Sistema híbrido | A; SVG P |
| Movimiento | Huella al desplazarse, estela | Resonancia temporal, luz, arte generativo | A dirección; implementación P |
| Curaduría | Muestras previas, Lo que permanece | Una ciudad que resuena | A; recursos P |
| Receta | Tortas fritas ficticias | La sopa paraguaya de Mirta, Lucía P. | A; preparación P |
| Móvil | Revisión responsive anterior | Barra, alternativas, foco y lectura | A; prueba P |
| Handoff | Documentos dispersos | Manual final + bitácora | A de diseño; revisión conjunta P |

## 23. Lecciones de la jornada y próxima iteración

1. Aprendí que un museo vivo necesita una idea rectora antes que una identidad estética. El sistema económico puede fortalecerlo, pero no sustituir su misión.
2. La calidez puede venir de la experiencia, no necesariamente de una paleta marrón o de figuras humanas literales. La combinación de editorial, mineral y orgánico permite una estética refinada y contemporánea.
3. Una identidad coherente requiere eliminar variantes. El descarte del círculo perfecto, cobalto, bronce, granate y franjas onduladas es tan importante como la selección de Manrope o el petróleo.
4. Las decisiones de diseño tienen que quedar trazables: qué cambió, por qué, quién aprobó y qué sigue pendiente. No repetir pantallas ya aprobadas sin motivo; no aceptar un render incorrecto por su calidad gráfica.
5. La inmersión debe ser opcional. La galería, la lista de huellas, el texto accesible y los controles claros deben sobrevivir a la ausencia de animación.
6. Una interfaz debe decir la verdad: distinguir boceto, registro confirmado, dinero de prueba, ficción curatorial, alianza futura y contenido auténtico. Un punto ornamental nunca debe aparentar una participación real.
7. Diseñar para Resistencia aporta un caso de uso concreto y permite trabajar con una identidad cultural existente sin limitar el proyecto a las esculturas ni a la región.
8. El aporte de una persona sin trayectoria profesional puede ser significativo. La receta de mi abuela plantea una prueba concreta de esa convicción.
9. La colaboración con Facundo requiere un lenguaje común: el manual traduce decisiones creativas a especificaciones; la especificación y las pruebas determinan lo que efectivamente funciona.

### Prioridad de cierre (no tareas ejecutadas por esta bitácora)

- Confirmar en conjunto si cualquier adulto puede ser expositor y cómo comunicarlo.
- Vectorizar símbolo, sellos, placa e iconos; aplicar tokens y Manrope sin romper la app.
- Producir imágenes originales y audio dramatizado; terminar receta auténtica y obtener permisos necesarios; distinguir piezas y huellas ficticias.
- Verificar formularios, pagos, retiros y comprobantes de Testnet, precios y reparto de sala; retestar móvil y accesibilidad.
- Comprobar QR firmado, invitación presencial y sello. Dejar el flujo virtual y efectos complejos para después si el tiempo no alcanza.
- Conseguir pruebas externas, comentarios y evidencia auténtica; actualizar README y demo solo con lo que funcione. No se han registrado aquí entrevistas o pruebas externas realizadas por Lucía.

# Segunda parte · 28/11/2026, la segunda vuelta

## 24. Por qué una segunda vuelta

Mostramos la primera versión a otras personas y la respuesta se repitió. Funcionaba, pero no transmitía, se veía sobria para un proyecto de arte y en partes parecía generada. Decidimos que todo lo que se ve tenía que acercarse a la gente y a lo que trae, y que la estética tenía que animarse más.

## 25. La portada, antes y después

**Antes (27/11).** Una portada prolija, con la foto de un museo arriba y bloques explicativos.

[![Primera versión de la portada](evidencias/40-portada-primera-version.png)](evidencias/40-portada-primera-version.png)

**Después (28/11).**
- Título "Subí algo que no querés perder.", con dos caminos, "Vengo a mirar" y "Quiero exponer mi obra".
- La tira muestra seis obras distintas y de la vida de la gente, una escultura, la calle, una receta de familia, un perro, una carta y la lluvia. Salió la foto del museo, porque el museo somos nosotros y lo que tiene que verse es lo que trae la gente.
- Ninguna obra se repite entre la tira, "Obras que ya tienen huellas" y el resto de la página.
- La sección "Estuve ahí" salió de la portada. Funciona en el contrato y la medalla se ve en la obra que la tiene, pero como sección distraía de la idea central.

## 26. El logo, de las primeras opciones al final

Se partió de los tres trazos de la identidad del 27/11 y se probaron diez caminos, después mezclas entre los mejores y por último seis variantes finas.

[![Primeras opciones del logo](evidencias/41-logo-primeras-opciones.png)](evidencias/41-logo-primeras-opciones.png)
[![Mezclas entre opciones](evidencias/42-logo-mezclas.png)](evidencias/42-logo-mezclas.png)
[![Opciones finales del logo](evidencias/36-logo-opciones-finales.png)](evidencias/36-logo-opciones-finales.png)

**Final (A).** Los tres trazos quedan abiertos abajo a la izquierda y una constelación entra por esa abertura hasta una estrella. Se usa en el encabezado, la pestaña, los íconos del celular, la imagen para compartir y la medalla "Estuve ahí".

## 27. Para quién es, cinco versiones

1. **Tarjetas ilustradas en pastel (D).** Desentonaban con la identidad nueva.
2. **Opción B, solo texto (D).** Clara pero fría.
3. **Opción C, fondo petróleo (E).** Tenía fuerza, pero sumaba otra franja oscura antes del cierre.
4. **Opción A2, obras de la colección (E).** Gustaba mucho, pero dos de las tres eran ilustraciones y podían leerse como generadas.
5. **Final, fotos reales sobre crema (A).** Tres fotos de archivos públicos con licencia libre y su crédito debajo. Un escultor tallando en una Bienal, gente frente a un cuadro en un museo y dos personas saliendo a sacar fotos. Tarjetas iguales y una constelación punteada que las une.

[![Opción B](evidencias/43-para-quien-b.png)](evidencias/43-para-quien-b.png)
[![Opción C](evidencias/44-para-quien-c.png)](evidencias/44-para-quien-c.png)
[![Opción A](evidencias/45-para-quien-a.png)](evidencias/45-para-quien-a.png)
[![Opción A2 con obras de la colección](evidencias/37-para-quien-obras.png)](evidencias/37-para-quien-obras.png)
[![Fotos reales sobre fondo oscuro](evidencias/46-para-quien-d-oscura.png)](evidencias/46-para-quien-d-oscura.png)
[![Versión final con fotos reales](evidencias/38-para-quien-fotos-reales.png)](evidencias/38-para-quien-fotos-reales.png)

## 28. El cierre, de una frase al cielo en vivo

Antes cerraba una franja oscura con la frase "Cada obra es una estrella. Cada huella, una línea." y un botón terracota. Salieron la frase y el terracota. Ahora el cierre es el cielo en vivo. Cada estrella es una obra real, más grande cuanto más huellas tiene, y cada línea es una huella. En el centro, cuántas obras y huellas hay en ese momento y un solo botón claro, "Entrar al cielo".

[![Cierre con el cielo en vivo](evidencias/39-cierre-cielo-vivo.png)](evidencias/39-cierre-cielo-vivo.png)

## 29. Piezas del sistema que se cerraron

Iconografía propia, el sello de presencia y la placa con QR para poner al lado de una obra en la calle o en una sala.

[![Iconografía](evidencias/47-iconografia.png)](evidencias/47-iconografia.png)
[![Sello de presencia](evidencias/48-sello-firma-de-presencia.png)](evidencias/48-sello-firma-de-presencia.png)
[![Placa con QR](evidencias/49-placa-qr.png)](evidencias/49-placa-qr.png)

## 30. Lo que aprendimos en la segunda vuelta

- Una foto real convence más que una ilustración perfecta.
- La página tiene que mostrar lo que pasa de verdad, obras, huellas y números en vivo, antes que explicarlo con frases.
- El color de acento se usa poco. Cuando aparece en todos lados deja de guiar.
- Cada sección de la portada tiene que ganarse su lugar. Lo que distrae de la idea central pasa al plan de lo que sigue.

## 31. Fuentes y evidencias

- Documento Maestro 4.0 de UMBRAL (27/11/2026): antecedentes, nombre, propósito, direcciones artísticas y paletas exploratorias.
- Notas de trabajo del equipo: contexto, funcionamiento técnico y pendientes de revisión.
- Manual final de identidad: decisiones aprobadas, especificaciones, contenidos de curaduría y prioridades.
- Sesión de diseño del 27/11 (hora argentina): aprobaciones, críticas, evolución de marca y pantallas, receta y curaduría.
- [Web de prueba](https://umbralmuseo.vercel.app) · [Repositorio del proyecto](https://github.com/jfacundoayala/umbral) · [Especificación](../spec.md).
- Referencias de inspiración: museografía, instalaciones inmersivas, diseño editorial contemporáneo y recursos visuales de Stellar. Como no pudimos identificar a todos sus autores, sus imágenes no se incluyen.

**Alcance del archivo visual:** se reúnen 35 bocetos del proceso, comprimidos para documentación. Algunos muestran componentes descartados o cifras/alianzas ilustrativas. No son entregables vectoriales finales, ni prueba de implementación, ni recursos de contenido autorizados. Se organizan por familia visual y las decisiones confirmadas quedan en el texto. Las imágenes de referencia externas quedan fuera.

## 32. Archivo visual — índice de bocetos

Las miniaturas enlazan a sus imágenes. Los nombres son identificadores documentales, no números de opción originales. Leer los cambios de criterio en las secciones anteriores antes de utilizar cualquier imagen.

### E01. Exploración de símbolos, arcos, huellas, resonancia y aplicaciones

**Estado:** Explorado; incluye variantes descartadas.

[![Exploración de símbolos, arcos, huellas, resonancia y aplicaciones](evidencias/01-exploracion-simbolos.jpg)](evidencias/01-exploracion-simbolos.jpg)

### E02. Cobrar: saldos independientes y retiro

**Estado:** Dirección aprobada; valores ficticios.

[![Cobrar: saldos independientes y retiro](evidencias/02-cobrar.jpg)](evidencias/02-cobrar.jpg)

### E03. Exponer: formulario vertical por etapas

**Estado:** Explorado / dirección aprobada.

[![Exponer: formulario vertical por etapas](evidencias/03-exponer-vertical.jpg)](evidencias/03-exponer-vertical.jpg)

### E04. Alternativas de logotipo y wordmark

**Estado:** Explorado; arcos y otras variantes descartados.

[![Alternativas de logotipo y wordmark](evidencias/04-alternativas-logo.jpg)](evidencias/04-alternativas-logo.jpg)

### E05. Fusión orgánica y aplicaciones de identidad

**Estado:** Referencia de dirección; verificar símbolo exacto.

[![Fusión orgánica y aplicaciones de identidad](evidencias/05-fusion-organica.jpg)](evidencias/05-fusion-organica.jpg)

### E06. El cielo: galería editorial clara

**Estado:** Explorado; adaptar paleta definitiva.

[![El cielo: galería editorial clara](evidencias/06-galeria-limpia.jpg)](evidencias/06-galeria-limpia.jpg)

### E07. Hero cálido con acento granate

**Estado:** Explorado; granate descartado.

[![Hero cálido con acento granate](evidencias/07-hero-calido.jpg)](evidencias/07-hero-calido.jpg)

### E08. Hero lateral alternativo

**Estado:** Explorado; no composición final.

[![Hero lateral alternativo](evidencias/08-hero-alternativo.jpg)](evidencias/08-hero-alternativo.jpg)

### E09. Galería con franja ondulada inferior

**Estado:** Franja descartada.

[![Galería con franja ondulada inferior](evidencias/09-galeria-onda.jpg)](evidencias/09-galeria-onda.jpg)

### E10. Cobrar repetido fuera de la etapa

**Estado:** Duplicado no constituye nueva aprobación.

[![Cobrar repetido fuera de la etapa](evidencias/10-cobrar-duplicado.jpg)](evidencias/10-cobrar-duplicado.jpg)

### E11. Continuar y Apoyar: formularios sobre fondo profundo

**Estado:** Dirección aprobada; cifras ilustrativas.

[![Continuar y Apoyar: formularios sobre fondo profundo](evidencias/11-continuar-apoyar.jpg)](evidencias/11-continuar-apoyar.jpg)

### E12. Alternativa de formularios

**Estado:** Explorado; importes no vinculantes.

[![Alternativa de formularios](evidencias/12-continuar-apoyar-alternativa.jpg)](evidencias/12-continuar-apoyar-alternativa.jpg)

### E13. Otra variante vertical de Exponer

**Estado:** Explorado; comprobar límites.

[![Otra variante vertical de Exponer](evidencias/13-exponer-alternativa.jpg)](evidencias/13-exponer-alternativa.jpg)

### E14. Tablero de materialidad y memoria viva

**Estado:** Explorado; no identidad vigente.

[![Tablero de materialidad y memoria viva](evidencias/14-moodboard.jpg)](evidencias/14-moodboard.jpg)

### E15. Sistema editorial y aplicaciones previas

**Estado:** Explorado; paleta anterior.

[![Sistema editorial y aplicaciones previas](evidencias/15-sistema-previo.jpg)](evidencias/15-sistema-previo.jpg)

### E16. Ficha clara intermedia

**Estado:** Reemplazada por profundidad grafito.

[![Ficha clara intermedia](evidencias/16-ficha-clara.jpg)](evidencias/16-ficha-clara.jpg)

### E17. Ruta de luz ritual e inmersión

**Estado:** Explorado; bronce/dorado no vigentes.

[![Ruta de luz ritual e inmersión](evidencias/17-luz-ritual.jpg)](evidencias/17-luz-ritual.jpg)

### E18. El cielo: obras flotantes y relaciones

**Estado:** Referencia de Atlas vivo; implementación pendiente.

[![El cielo: obras flotantes y relaciones](evidencias/18-atlas.jpg)](evidencias/18-atlas.jpg)

### E19. Portada editorial oscura

**Estado:** Explorada; no portada final.

[![Portada editorial oscura](evidencias/19-portada-oscura.jpg)](evidencias/19-portada-oscura.jpg)

### E20. Tablero intermedio de identidad y portada

**Estado:** Explorado; granate y otros elementos no vigentes.

[![Tablero intermedio de identidad y portada](evidencias/20-identidad-portada.jpg)](evidencias/20-identidad-portada.jpg)

### E21. Portada con secciones y franja de color

**Estado:** Explorada; elementos no finales.

[![Portada con secciones y franja de color](evidencias/21-portada-editorial.jpg)](evidencias/21-portada-editorial.jpg)

### E22. Variante de galería clara

**Estado:** Explorado; sin imponer composición.

[![Variante de galería clara](evidencias/22-galeria-alternativa.jpg)](evidencias/22-galeria-alternativa.jpg)

### E23. Ruta raíz contemporánea

**Estado:** Explorado; materia y editorial.

[![Ruta raíz contemporánea](evidencias/23-raiz-contemporanea.jpg)](evidencias/23-raiz-contemporanea.jpg)

### E24. Portada centrada con objeto suspendido

**Estado:** Referencia de opción centrada; no todos los detalles aprobados.

[![Portada centrada con objeto suspendido](evidencias/24-portada-centrada.jpg)](evidencias/24-portada-centrada.jpg)

### E25. Tablero de Resonancia

**Estado:** Explorado; círculos y colores intermedios.

[![Tablero de Resonancia](evidencias/25-resonancia.jpg)](evidencias/25-resonancia.jpg)

### E26. Atlas con franja inferior

**Estado:** Franja descartada; mapa como antecedente.

[![Atlas con franja inferior](evidencias/26-atlas-onda.jpg)](evidencias/26-atlas-onda.jpg)

### E27. UMBRAL ABIERTO: encuentros y patrocinio

**Estado:** Dirección aprobada en la sesión de diseño; logos y eventos ficticios.

[![UMBRAL ABIERTO: encuentros y patrocinio](evidencias/27-umbral-abierto.jpg)](evidencias/27-umbral-abierto.jpg)

### E28. Comparación de sistema editorial y pantallas

**Estado:** Explorado; no plantilla vigente.

[![Comparación de sistema editorial y pantallas](evidencias/28-sistema-editorial.jpg)](evidencias/28-sistema-editorial.jpg)

### E29. Comparación de atmósferas profundas

**Estado:** Referencia de decisión cromática.

[![Comparación de atmósferas profundas](evidencias/29-atmosferas.jpg)](evidencias/29-atmosferas.jpg)

### E30. Variante orgánica del logotipo

**Estado:** Explorado; antecedente de fusión.

[![Variante orgánica del logotipo](evidencias/30-identidad-organica.jpg)](evidencias/30-identidad-organica.jpg)

### E31. Tablero de variante minimalista

**Estado:** Explorado; geometría circular no vigente.

[![Tablero de variante minimalista](evidencias/31-minimalista-repetida.jpg)](evidencias/31-minimalista-repetida.jpg)

### E32. Tablero Resonancia minimalista

**Estado:** Explorado; no confundir con fusión elegida.

[![Tablero Resonancia minimalista](evidencias/32-resonancia-minimalista.jpg)](evidencias/32-resonancia-minimalista.jpg)

### E33. Comparación de portadas y paletas

**Estado:** Explorado; cobalto y granate descartados.

[![Comparación de portadas y paletas](evidencias/33-comparacion-paletas.jpg)](evidencias/33-comparacion-paletas.jpg)

### E34. Variante geométrica

**Estado:** Descartada como símbolo final.

[![Variante geométrica](evidencias/34-identidad-geometrica.jpg)](evidencias/34-identidad-geometrica.jpg)

### E35. Exponer con formulario y vista previa lateral

**Estado:** Explorado; antecedente del flujo de tres momentos.

[![Exponer con formulario y vista previa lateral](evidencias/35-exponer-escritorio.jpg)](evidencias/35-exponer-escritorio.jpg)

---

**Cierre de la jornada:** la identidad no termina con un logotipo. UMBRAL debe hacer visible la humanidad de lo intangible, sin que la estética, el dinero o la tecnología borren el propósito de conectar experiencias.

## 24. Continuación: 28/11

La revisión visual del 28/11 (paleta Graphite & Acid, tipografías, logo C, cursor, fondo) y el cambio de rumbo hacia los museos de Resistencia siguen en [bitacora-2026-11-28.md](bitacora-2026-11-28.md).
