// Recorridos de una persona que entra a UMBRAL. Solo leen: no firman, no pagan y no escriben en la base.
import { expect, test, type Page } from "@playwright/test";

const ENTRE_RAICES = "1f98566acab64e325a9c649e54ff45503651396b42230a2855cd76c6485de493";
const CON_SELLO = "1f71fdb6e3be05d64670894d3a817ff4009f6379d72a30cc66d25ccdd51344ae";

/** Junta los errores de la consola y de la página; al final de cada prueba tienen que ser cero. */
function vigilar(page: Page) {
  const errores: string[] = [];
  page.on("pageerror", (e) => errores.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errores.push(`console: ${m.text()}`);
  });
  return errores;
}

/** Nada se sale de la pantalla a lo ancho. */
async function sinDesborde(page: Page) {
  const { ancho, ventana } = await page.evaluate(() => ({ ancho: document.documentElement.scrollWidth, ventana: innerWidth }));
  expect(ancho, "la página se sale a lo ancho").toBeLessThanOrEqual(ventana);
}

test("la portada dice qué es en una frase y abre dos puertas", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Dejá tu huella");
  // El menú: solo Exposiciones, Para instituciones y Entrar.
  await expect(page.locator("header nav a")).toHaveText(["Exposiciones", "Para instituciones", "Entrar"]);
  await expect(page.getByText(/Vengo a mirar/)).toHaveCount(0);
  // Pocas palabras: la portada entera, con el bloque de monedas, entra en menos de 400.
  const palabras = await page.locator(".lp").evaluate((e) => {
    // Lo grabado en las monedas es dibujo, no texto para leer.
    const copia = e.cloneNode(true) as HTMLElement;
    copia.querySelectorAll("svg").forEach((s) => s.remove());
    document.body.append(copia);
    const n = copia.innerText.trim().split(/\s+/).length;
    copia.remove();
    return n;
  });
  expect(palabras, "la portada tiene demasiado texto").toBeLessThan(400);
  await expect(page.getByRole("link", { name: /Quiero abrir mi exposición/ }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Ver exposiciones/ }).first()).toBeVisible();
  await sinDesborde(page);
  // Bajar hasta el final: todo lo que aparece al bajar tiene que cargar sin errores.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
  await expect(page.getByText("Sumarse no cuesta nada.", { exact: true })).toBeVisible();
  await expect(page.locator(".lp-mo-lista li")).toHaveCount(7);
  await sinDesborde(page);
  // El reparto se cuenta en Qué es.
  await page.getByRole("link", { name: /Cómo se reparte cada huella/ }).click();
  await expect(page).toHaveURL(/\/que-es$/);
  await expect(page.getByRole("img", { name: /35% para la institución, 35% para el artista y 30% para UMBRAL/ })).toBeVisible();
  expect(errores).toEqual([]);
});

test("Ver exposiciones lleva a todos los UMBRAL ABIERTO", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/");
  await page.getByRole("link", { name: /Ver exposiciones/ }).first().click();
  await expect(page).toHaveURL(/\/exposiciones$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Así se ve una exposición con UMBRAL");
  await expect(page).toHaveTitle(/Exposiciones/);
  await expect(page.locator(".expo-tarjeta")).toHaveCount(7);
  await sinDesborde(page);
  // Cada tarjeta abre su exposición completa, con las demás abajo.
  await page.locator(".expo-tarjeta", { hasText: "René Brusau" }).click();
  await expect(page).toHaveURL(/\/exposiciones\?ver=pintura$/);
  await expect(page.locator("#abierto-pintura")).toBeVisible();
  await expect(page.locator(".expo-tarjeta")).toHaveCount(6);
  await page.goBack();
  await expect(page.locator(".expo-tarjeta")).toHaveCount(7);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("Para instituciones muestra el reparto, el panel de ejemplo y manda el pedido", async ({ page }) => {
  const errores = vigilar(page);
  // El pedido no se guarda de verdad en la prueba: se contesta acá.
  let enviado: unknown = null;
  await page.route("**/rest/v1/contactos", (r) => {
    enviado = r.request().postDataJSON();
    return r.fulfill({ status: 201, body: "" });
  });
  // Un enlace viejo con # sigue andando y pasa a la dirección nueva.
  await page.goto("/#/instituciones");
  await expect(page).toHaveURL(/\/instituciones$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Esto es lo que queda");
  await expect(page.getByRole("img", { name: /35% para la institución, 35% para el artista y 30% para UMBRAL/ })).toBeVisible();
  await expect(page.getByText(/Datos de ejemplo/)).toBeVisible();
  await expect(page.getByText("374,5 dólares").first()).toBeVisible();
  await page.getByRole("button", { name: "Quiero abrir mi exposición" }).last().click();
  await expect(page.getByRole("alert")).toContainText("nombre del lugar");
  await page.getByLabel("Nombre del lugar").fill("Museo de prueba");
  await page.getByLabel("Galería de arte").check();
  await page.getByLabel("Ciudad").fill("Resistencia");
  await page.getByLabel("Correo o teléfono").fill("prueba@ejemplo.org");
  await page.getByRole("button", { name: "Quiero abrir mi exposición" }).last().click();
  await expect(page.getByRole("status")).toContainText("Recibimos tu pedido");
  expect(enviado).toEqual({ lugar: "Museo de prueba", tipo: "galeria", ciudad: "Resistencia", contacto: "prueba@ejemplo.org", cuando: null, mensaje: null });
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("Entrar lleva a Mi UMBRAL, que pide la cuenta sin preguntar qué sos", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/");
  await page.locator("header nav").getByRole("link", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/entrar$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Tus monedas, tus huellas");
  await expect(page.getByRole("button", { name: "Entrar con mi cuenta" })).toBeVisible();
  await expect(page.getByText(/sos artista/i)).toHaveCount(0);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("Todas las obras se ven completas y sin repetidas", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/#/obras");
  const tarjetas = page.locator("a.tarjeta");
  await expect(tarjetas.first()).toBeVisible();
  await expect.poll(() => tarjetas.count()).toBeGreaterThanOrEqual(18);
  const destinos = await tarjetas.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(new Set(destinos).size, "hay obras repetidas").toBe(destinos.length);
  // Cada tarjeta se puede leer con lector de pantalla: el enlace tiene texto (la imagen es decorativa, alt vacío).
  const sinTexto = await tarjetas.evaluateAll((as) => as.filter((a) => !a.textContent?.trim()).length);
  expect(sinTexto).toBe(0);
  expect(await page.locator("a.tarjeta img:not([alt])").count(), "imágenes sin atributo alt").toBe(0);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("la ficha muestra la obra, su hilo de huellas y la foto que se da vuelta", async ({ page }, info) => {
  const errores = vigilar(page);
  await page.goto(`/#/obra/${ENTRE_RAICES}`);
  await expect(page.getByRole("heading", { name: "Entre raíces" }).first()).toBeVisible();
  // El hilo: la obra y sus huellas, cada una con nombre accesible.
  const mapa = page.locator("svg.mapa-3d");
  await expect(mapa).toBeVisible();
  await expect.poll(() => mapa.locator("[role=button][aria-label^='Huella de']").count()).toBeGreaterThanOrEqual(5);
  // La foto carga de verdad.
  // En el celular la obra se ve arriba, a todo el ancho; la foto que se da vuelta queda para la compu.
  const foto = page.locator(info.project.name === "escritorio" ? "img.foto" : "img.pf-foto");
  await expect(foto).toBeVisible();
  await expect.poll(() => foto.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  // En compu, arrastrar la foto la da vuelta y muestra el dorso con la etiqueta del museo.
  if (info.project.name === "escritorio") {
    await foto.scrollIntoViewIfNeeded();
    const caja = (await page.locator(".movible-vuelta:not(.vuelta-moneda)").boundingBox())!;
    await page.mouse.move(caja.x + caja.width * 0.3, caja.y + caja.height / 2);
    await page.mouse.down();
    // Despacio, para que no tome impulso: media vuelta (300 px × 0,6° por píxel = 180°).
    await page.mouse.move(caja.x + caja.width * 0.3 + 300, caja.y + caja.height / 2, { steps: 60 });
    await page.mouse.up();
    // Al soltarla se acomoda en la cara más cercana: el dorso (180°, más o menos vueltas enteras).
    const angulo = () =>
      page.locator(".movible-vuelta:not(.vuelta-moneda)").evaluate((e) => {
        const m = /rotateY\((-?[\d.]+)deg\)/.exec((e as HTMLElement).style.transform);
        return m ? Math.round(((Number(m[1]) % 360) + 360) % 360) : -1;
      });
    await expect.poll(angulo).toBe(180);
    await expect(page.locator(".movible-vuelta:not(.vuelta-moneda) .cara-dorso")).toContainText("Entre raíces");
  }
  // Tocar una huella abre su texto para continuarla.
  await mapa.locator("[role=button][aria-label^='Huella de']").first().click({ force: true });
  await expect(page.getByText(/Dejá tu huella sobre esta/i)).toBeVisible();
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("Cuentas claras muestra el reparto en una exposición y el de fuera de ella, leído del contrato", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/#/cuentas");
  await expect(page.getByText("Si sos artista", { exact: true })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("10 dólares", { exact: true })).toBeVisible({ timeout: 30_000 });
  // Fuera de una exposición: 80/20 hasta el 5/12/2026 y 65/35 después (se lee en vivo del contrato).
  await expect(page.getByText(/^(80|65)%$/).first()).toBeVisible();
  await expect(page.getByText(/^(20|35)%$/).first()).toBeVisible();
  await expect(page.getByText("30%", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Ver el registro público/ })).toHaveAttribute("href", /stellar\.expert/);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("la placa con QR se ofrece solo en obras que existen en el mundo", async ({ page }) => {
  const errores = vigilar(page);
  const placa = page.getByRole("link", { name: /Imprimí una placa con QR/ });
  // Entre raíces es una talla en algarrobo: lleva placa.
  await page.goto(`/#/obra/${ENTRE_RAICES}`);
  await expect(page.getByRole("heading", { name: "Entre raíces" }).first()).toBeVisible();
  await expect(placa.filter({ visible: true })).toHaveAttribute("href", `/placa/${ENTRE_RAICES}`);
  // Estuve en la puerta es una foto de un recuerdo: no hay nada al lado de qué pegar la placa.
  await page.goto(`/#/obra/${CON_SELLO}`);
  await expect(page.getByRole("heading", { name: "Estuve en la puerta" }).first()).toBeVisible();
  await expect(placa).toHaveCount(0);
  expect(errores).toEqual([]);
});

test("Compartir la obra copia el link de su tarjeta", async ({ page, context }, info) => {
  // En el celular abre el menú del sistema, que una prueba no puede tocar: se prueba en compu.
  test.skip(info.project.name !== "escritorio", "el menú de compartir del celular no se puede probar");
  const errores = vigilar(page);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  // Sin menú de compartir, como la mayoría de las compus: tiene que copiar el link.
  await page.addInitScript(() => Object.defineProperty(navigator, "share", { value: undefined }));
  await page.goto(`/#/obra/${ENTRE_RAICES}`);
  await page.getByRole("button", { name: "Compartir la obra" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Link copiado" })).toBeVisible();
  const copiado = await page.evaluate(() => navigator.clipboard.readText());
  expect(copiado).toBe(new URL(`/o/${ENTRE_RAICES}`, page.url()).href);
  expect(errores).toEqual([]);
});

test("la obra de un encuentro en persona lleva el sello Estuve ahí", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto(`/#/obra/${CON_SELLO}`);
  await expect(page.getByRole("heading", { name: "Estuve en la puerta" }).first()).toBeVisible();
  await expect(page.getByText("Estuve ahí").first()).toBeVisible();
  await expect(page.getByText(/registrada por la sala/)).toBeVisible();
  expect(errores).toEqual([]);
});

test("UMBRAL ABIERTO muestra las monedas y desde una moneda se ve la colección de quien fue", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/#/umbral-abierto");
  await expect(page.getByRole("heading", { name: /Una visita al museo/ })).toBeVisible();
  await expect(page.locator(".encuentro-ficha").first()).toBeVisible({ timeout: 20_000 });
  // Cada exposición muestra lo que dejó la gente y cuánto juntó.
  await expect(page.locator(".encuentro-dichos q").first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".encuentro-recaudado").first()).toContainText("juntados");
  expect(await page.locator(".encuentro-ficha").count(), "faltan exposiciones de ejemplo").toBeGreaterThanOrEqual(7);
  await page.locator(".encuentro-quienes a").first().click();
  await expect(page).toHaveURL(/\/sello\/\d+$/);
  await page.getByRole("link", { name: "Ver su colección" }).click();
  await expect(page).toHaveURL(/\/coleccion\/G[A-Z2-7]{55}$/);
  await expect(page.locator(".figurita").first()).toBeVisible({ timeout: 20_000 });
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("Qué es UMBRAL le ofrece el modelo a los museos y a la Bienal, sin palabras técnicas", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/#/que-es");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Que cada visita deje una huella");
  for (const t of ["El arte se mira", "Una exposición abierta, una moneda", "La Bienal Internacional de Escultura del Chaco", "Lo que le ofrecemos", "queda a la vista de todos", "No vendemos obras", "El público entra gratis", "Validación"]) {
    await expect(page.getByRole("heading", { name: new RegExp(t) })).toBeVisible();
  }
  // El jurado pidió que la tecnología no se note: ninguna palabra técnica a la vista.
  await expect(page.locator("main")).not.toContainText(/blockchain|testnet|red de pruebas|stellar|nft|usdc(?!a)|billetera/i);
  await page.getByRole("button", { name: "Ver los UMBRAL ABIERTO" }).first().click();
  await expect(page).toHaveURL(/\/umbral-abierto$/);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("las páginas legales cargan y una ruta inventada vuelve a la portada", async ({ page }) => {
  const errores = vigilar(page);
  for (const ruta of ["terminos", "privacidad"]) {
    await page.goto(`/#/${ruta}`);
    await expect(page.getByRole("heading").first()).toBeVisible();
  }
  await page.goto("/#/no-existe");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Dejá tu huella");
  expect(errores).toEqual([]);
});

test("se puede recorrer con teclado: todos los botones y enlaces tienen nombre", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Sumarse no cuesta nada.", { exact: true }).scrollIntoViewIfNeeded();
  const sinNombre = await page.evaluate(() =>
    [...document.querySelectorAll("a[href], button")]
      .filter((e) => (e as HTMLElement).offsetParent !== null)
      .filter((e) => !(e.getAttribute("aria-label") || e.textContent?.trim() || e.getAttribute("title")))
      .map((e) => e.outerHTML.slice(0, 80)),
  );
  expect(sinNombre).toEqual([]);
  // El primer Tab llega a algo visible y enfocable.
  await page.keyboard.press("Tab");
  const enfocado = await page.evaluate(() => document.activeElement?.tagName);
  expect(["A", "BUTTON", "INPUT", "SELECT"]).toContain(enfocado);
});
