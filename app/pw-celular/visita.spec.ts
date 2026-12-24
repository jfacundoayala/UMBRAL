// The whole visit of someone who never used Stellar: they open their account with the fingerprint, receive the seal
// at the door, load test dollars, and leave a stamp on a work. Nothing is sent: see red-falsa.ts.
import { expect, test, type Page } from "@playwright/test";
import { abrirCuenta, conHuellaDigital } from "./celular";
import { RedFalsa, SELLOS, UMBRAL } from "./red-falsa";

const SALA = "5a".repeat(32);
const OBRA = "1f98566acab64e325a9c649e54ff45503651396b42230a2855cd76c6485de493";

// What the web reports in the console shows up in the test's output: the person only reads the short message.
test.beforeEach(({ page }) => {
  page.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
});

async function escribir(page: Page, texto: string) {
  await page.getByLabel("Lo que sentiste").fill(texto);
  await page.getByLabel("Tu nombre o seudónimo").fill("Visitante");
  await page.getByLabel(/Doy permiso/).check();
}

test("from the door to the stamp, with no wallet and no XLM", async ({ page }) => {
  const red = new RedFalsa();
  await red.instalar(page);
  await conHuellaDigital(page);

  // At the door: they open the account and show their code.
  await page.goto(`/codigo?sala=${SALA}`);
  await abrirCuenta(page);
  await expect(page.locator(".encuentro-qr svg")).toBeVisible();
  // Nobody dictates an account: if the camera fails, the code goes from phone to phone.
  await expect(page.getByRole("button", { name: "Mandá tu código por mensaje" })).toBeVisible();
  await expect(page.getByText(/dict/i)).toHaveCount(0);
  await expect(page.getByText("Cuando la sala te escanee")).toBeInViewport();
  // The room scans them: the button appears on its own.
  red.registrada = true;
  // The next step is in view without scrolling, and the code, which is no longer needed, is gone.
  await expect(page.getByRole("button", { name: "Recibir mi moneda" })).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".encuentro-qr")).toHaveCount(0);
  // They say who they are once, here. It is optional and stays on the phone.
  await page.getByLabel(/Tu nombre o seud.nimo \(opcional\)/).fill("Marta");
  await page.getByRole("button", { name: "Recibir mi moneda" }).click();
  await expect(page.getByText("Ya tenés tu moneda")).toBeVisible();
  expect(red.enviadas).toHaveLength(1);
  expect(red.enviadas[0]).toMatchObject({ contrato: SELLOS, funcion: "recibir" });
  expect(red.enviadas[0].args[0]).toBe(red.cuenta);

  // In the gallery: the code next to a work opens its page, and the session is still open.
  await page.goto(`/obra/${OBRA}?desde=placa`);
  await expect(page.locator("header .cuenta code")).toHaveAttribute("title", red.cuenta);
  await page.getByRole("button", { name: "Cargar saldo gratis" }).click();
  await expect(page.getByText("ya tenés saldo para dejar tu huella")).toBeVisible();
  // The stamp starts with the name given at the door.
  await expect(page.getByLabel("Tu nombre o seudónimo")).toHaveValue("Marta");
  await page.getByLabel("Lo que sentiste").fill("Me recordó al patio de mi abuela.");
  await page.getByLabel(/Doy permiso/).check();
  await page.getByRole("button", { name: /Firmar y pagar/ }).click();
  await expect(page.getByText(/tu huella ya está/).first()).toBeVisible();

  // The confirmation is what is on screen, not the empty form; and a visitor is not offered to print the label.
  await expect(page.getByText(/tu huella ya está/).first()).toBeInViewport();
  await expect(page.locator('a[href^="/placa/"]')).toHaveCount(0);

  expect(red.enviadas).toHaveLength(2);
  expect(red.enviadas[1].contrato).toBe(UMBRAL);
  expect(red.enviadas[1].funcion).toMatch(/^comentar/);
  expect(red.enviadas[1].args[0]).toBe(red.cuenta);
  expect(red.borradores).toHaveLength(1);
  expect(red.borradores[0]).toMatchObject({ autor: red.cuenta, texto: "Me recordó al patio de mi abuela.", nombre: "Marta" });
  expect(red.publicadas.map((p) => p.id)).toEqual([red.borradores[0].id]);
});

test("if the connection drops right at the payment, trying again does not charge twice", async ({ page }) => {
  const red = new RedFalsa();
  red.saldo = 1_000_000_000n;
  await red.instalar(page);
  await conHuellaDigital(page);
  await page.goto(`/obra/${OBRA}`);
  await page.getByRole("button", { name: "Entrar y dejar mi huella" }).click();
  await page.getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page.locator("header .cuenta code")).toHaveAttribute("title", /^C/);
  await expect(page.getByText("Ya podés seguir")).toHaveCount(0);
  await escribir(page, "Vuelvo con mi hija.");
  red.perderRespuesta = true;
  await page.getByRole("button", { name: /Firmar y pagar/ }).click();
  await expect(page.getByText(/no pudimos confirmar si salió/)).toBeVisible();
  await page.getByRole("button", { name: /Firmar y pagar/ }).click();
  await expect(page.getByText(/tu huella ya está/).first()).toBeVisible();
  expect(red.enviadas).toHaveLength(1);
  expect(red.publicadas).toHaveLength(1);
});

test("when the test balance runs out, the button to load it comes back without reloading the page", async ({ page }) => {
  const red = new RedFalsa();
  await red.instalar(page);
  await conHuellaDigital(page);
  await page.goto(`/codigo?sala=${SALA}`);
  await abrirCuenta(page);
  await page.goto(`/obra/${OBRA}?desde=placa`);
  const cargar = page.getByRole("button", { name: "Cargar saldo gratis" });
  await cargar.click();
  await expect(page.getByText("ya tenés saldo para dejar tu huella")).toBeVisible();
  await expect(cargar).toHaveCount(0);
  // It has exactly one stamp left: after leaving it, the balance is over.
  red.saldo = 50_000_000n;
  await escribir(page, "Con esta huella se me termina el saldo.");
  await page.getByRole("button", { name: /Firmar y pagar/ }).click();
  await expect(page.getByText(/tu huella ya está/).first()).toBeVisible();
  await expect(cargar).toBeVisible();
  await expect(page.getByText("Se te terminó el saldo de prueba")).toBeVisible();
});

test("a reviewer makes the demo visit alone, with nobody at the door", async ({ page }) => {
  const red = new RedFalsa();
  await red.instalar(page);
  await conHuellaDigital(page);
  await page.goto("/demo");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hacé la visita de demostración");
  await abrirCuenta(page);
  // With a single phone there is nobody to scan it: no code is shown.
  await expect(page.locator(".encuentro-qr")).toHaveCount(0);
  const llegar = page.getByRole("button", { name: "Llegué a la sala" });
  await expect(llegar).toBeInViewport({ ratio: 1 });
  await llegar.click();
  await page.getByRole("button", { name: "Recibir mi moneda" }).click();
  await expect(page.getByText("Ya tenés tu moneda")).toBeVisible();
  await page.getByRole("link", { name: "Ver la obra" }).click();
  await page.getByRole("button", { name: "Cargar saldo gratis" }).click();
  await expect(page.getByText("ya tenés saldo para dejar tu huella")).toBeVisible();
  await escribir(page, "Hice la visita sin ayuda.");
  await page.getByRole("button", { name: /Firmar y pagar/ }).click();
  await expect(page.getByText(/tu huella ya está/).first()).toBeInViewport();
  expect(red.enviadas.map((e) => e.funcion.replace(/_.*/, ""))).toEqual(["recibir", "comentar"]);
  expect(Buffer.from(red.enviadas[0].args[1] as Uint8Array).toString("hex")).toBe("24be9746171ca37d67c27bb3d1cecc3c04b8cc9c90cb5492e4c4256e358798e0");
});

test("the visit goes on right after the fingerprint, even if the network is slow to create the account", async ({ page }) => {
  const red = new RedFalsa();
  red.demora = 6000;
  await red.instalar(page);
  await conHuellaDigital(page);
  await page.goto(`/codigo?sala=${SALA}`);
  await page.getByRole("button", { name: "Entrar", exact: true }).first().click();
  await page.getByRole("button", { name: "Crear mi cuenta" }).click();
  // The code is ready to be scanned while the account is still being created.
  await expect(page.locator(".encuentro-qr svg")).toBeVisible({ timeout: 4000 });
  await expect(page.getByText("Ya podés seguir")).toBeVisible();
  expect(red.cuenta).toBeFalsy();
  const mostrada = await page.locator("header .cuenta code").getAttribute("title");
  await expect(page.getByText("Ya podés seguir")).toHaveCount(0);
  // The address it showed is the one the network ended up creating.
  expect(red.cuenta).toBe(mostrada);
  red.demora = 0;
  red.registrada = true;
  await page.getByRole("button", { name: "Recibir mi moneda" }).click();
  await expect(page.getByText("Ya tenés tu moneda")).toBeVisible();
});

/** An account that already has a balance, with its stamp published on the work. */
async function conHuellaPublicada(page: Page, texto: string) {
  const red = new RedFalsa();
  red.saldo = 1_000_000_000n;
  await red.instalar(page);
  await conHuellaDigital(page);
  await page.goto(`/obra/${OBRA}`);
  await abrirCuenta(page);
  await escribir(page, texto);
  await page.getByRole("button", { name: /Firmar y pagar/ }).click();
  await expect(page.getByText(/tu huella ya está/).first()).toBeVisible();
  return red;
}

test("whoever left a stamp can withdraw it from their phone", async ({ page }) => {
  const red = await conHuellaPublicada(page, "Esto después lo quiero borrar.");
  await expect(page.locator(".lectura blockquote")).toHaveText("Esto después lo quiero borrar.");
  await page.getByRole("button", { name: "Retirar mi huella" }).click();
  // It says what stays before asking for the fingerprint.
  await expect(page.getByText("El comprobante público no se puede borrar")).toBeVisible();
  expect(red.enviadas).toHaveLength(1);
  await page.getByRole("button", { name: "Firmar y retirar" }).click();
  await expect(page.getByText("Quien la escribió la retiró.")).toBeVisible();
  await expect(page.getByText("Esto después lo quiero borrar.")).toHaveCount(0);

  expect(red.enviadas).toHaveLength(2);
  expect(red.enviadas[1]).toMatchObject({ contrato: UMBRAL, funcion: "retirar" });
  expect(red.enviadas[1].args[0]).toBe(red.cuenta);
  expect(Buffer.from(red.enviadas[1].args[1] as Uint8Array).toString("hex")).toBe(red.borradores[0].id);
  expect([...red.borradas]).toEqual([red.borradores[0].id]);
});

test("if the connection drops during the withdrawal, the content is deleted anyway", async ({ page }) => {
  const red = await conHuellaPublicada(page, "Borrame aunque se corte.");
  await page.getByRole("button", { name: "Retirar mi huella" }).click();
  red.perderRespuesta = true;
  await page.getByRole("button", { name: "Firmar y retirar" }).click();
  await expect(page.getByText("Quien la escribió la retiró.")).toBeVisible();
  expect(red.enviadas.filter((e) => e.funcion === "retirar")).toHaveLength(1);
  expect(red.borradas.size).toBe(1);
});

test("five guests, each with their own account, seal and stamp", async ({ browser }) => {
  test.setTimeout(240_000);
  const cuentas = new Set<string>();
  const huellas = new Set<unknown>();
  for (let n = 1; n <= 5; n++) {
    // A new context is another phone: nothing is shared with the previous guest.
    const contexto = await browser.newContext();
    const page = await contexto.newPage();
    const red = new RedFalsa();
    await red.instalar(page);
    await conHuellaDigital(page);
    await page.goto(`/codigo?sala=${SALA}`);
    await abrirCuenta(page);
    red.registrada = true;
    await page.getByRole("button", { name: "Recibir mi moneda" }).click();
    await expect(page.getByText("Ya tenés tu moneda")).toBeVisible();
    await page.goto(`/obra/${OBRA}?desde=placa`);
    await page.getByRole("button", { name: "Cargar saldo gratis" }).click();
    await expect(page.getByText("ya tenés saldo para dejar tu huella")).toBeVisible();
    await escribir(page, `Soy la persona invitada ${n}.`);
    await page.getByRole("button", { name: /Firmar y pagar/ }).click();
    await expect(page.getByText(/tu huella ya está/).first()).toBeVisible();
    expect(red.enviadas.map((e) => e.funcion.replace(/_.*/, ""))).toEqual(["recibir", "comentar"]);
    expect(red.enviadas.every((e) => e.args[0] === red.cuenta)).toBe(true);
    cuentas.add(red.cuenta);
    huellas.add(red.borradores[0].id);
    await contexto.close();
  }
  expect(cuentas.size).toBe(5);
  expect(huellas.size).toBe(5);
});

test("whoever already has their seal cannot receive another", async ({ page }) => {
  const red = new RedFalsa();
  red.registrada = true;
  red.moneda = 7;
  await red.instalar(page);
  await conHuellaDigital(page);
  await page.goto(`/codigo?sala=${SALA}`);
  await abrirCuenta(page);
  await expect(page.getByText("Ya tenés tu moneda")).toBeVisible();
  await expect(page.getByRole("button", { name: "Recibir mi moneda" })).toHaveCount(0);
  expect(red.enviadas).toHaveLength(0);
});

test("after signing out and back in, it is the same account", async ({ page }) => {
  const red = new RedFalsa();
  await red.instalar(page);
  await conHuellaDigital(page);
  await page.goto(`/obra/${OBRA}`);
  await abrirCuenta(page);
  const cuenta = red.cuenta;
  await page.getByRole("button", { name: "Salir" }).first().click();
  await expect(page.locator("header .cuenta code")).toHaveCount(0);
  await page.getByRole("button", { name: /^Entrar( y dejar mi huella)?$/ }).first().click();
  await page.getByRole("button", { name: "Ya tengo cuenta" }).click();
  await expect(page.locator("header .cuenta code")).toHaveAttribute("title", cuenta);
});
