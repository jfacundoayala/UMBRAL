// The door with two phones: the visitor shows their code, the room reads it with the camera and signs, and the seal
// appears on the visitor's phone. Nothing is sent: see red-falsa.ts and sala-falsa.ts.
import { expect, test } from "@playwright/test";
import { abrirCuenta, conHuellaDigital } from "./celular";
import { RedFalsa } from "./red-falsa";
import { SalaFalsa } from "./sala-falsa";

const SALA = "5a".repeat(32);

test("the room scans the code with its camera and the seal shows up on the other phone", async ({ browser }) => {
  const red = new RedFalsa();
  const sala = new SalaFalsa(SALA, red);
  const visitante = await (await browser.newContext()).newPage();
  const puerta = await (await browser.newContext()).newPage();
  await red.instalar(visitante);
  await sala.instalar(puerta);
  await conHuellaDigital(visitante);

  await visitante.goto(`/codigo?sala=${SALA}`);
  await abrirCuenta(visitante);
  await expect(visitante.locator(".encuentro-qr svg")).toBeVisible();

  await puerta.goto(`/puerta/${SALA}`);
  await puerta.getByRole("button", { name: "Escanear con la cámara" }).click();
  await expect(puerta.locator("video")).toBeVisible();
  // What the camera sees is what the visitor's phone has on screen.
  await sala.mostrar(puerta, await visitante.screenshot());

  const registrar = puerta.getByRole("button", { name: /^Registrar a C/ });
  await expect(registrar).toBeEnabled();
  await expect(puerta.getByLabel("Cuenta de quien llegó")).toHaveValue(red.cuenta);
  // Once it has read the code, the camera is off.
  await expect(puerta.locator("video")).toHaveCount(0);
  expect(await sala.camarasPrendidas(puerta)).toBe(0);
  await registrar.click();
  await expect(puerta.getByText("Su moneda la está esperando en su celular")).toBeVisible();
  expect(sala.registradas).toEqual([red.cuenta]);

  // Nobody touches the visitor's phone: the button appears on its own.
  await visitante.getByRole("button", { name: "Recibir mi moneda" }).click();
  await expect(visitante.getByText("Ya tenés tu moneda")).toBeVisible();

  // If the room scans them again, they are not registered twice.
  await puerta.getByLabel("Cuenta de quien llegó").fill(red.cuenta);
  await registrar.click();
  await expect(puerta.getByText("No se la registra de nuevo")).toBeVisible();
  expect(sala.registradas).toHaveLength(1);
});

test("if the room leaves before giving permission, the camera does not stay on", async ({ page }) => {
  const sala = new SalaFalsa(SALA, new RedFalsa());
  await sala.instalar(page);
  await page.goto(`/puerta/${SALA}`);
  await page.evaluate(() => {
    const w = window as unknown as { demorarCamara: Promise<void>; darPermiso: () => void };
    w.demorarCamara = new Promise((r) => (w.darPermiso = r));
  });
  await page.getByRole("button", { name: "Escanear con la cámara" }).click();
  await expect(page.locator("video")).toBeVisible();
  // They paste the account by hand and leave: the same page, without reloading.
  await page.evaluate(() => {
    history.pushState(null, "", "/exposiciones");
    dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(page.locator("video")).toHaveCount(0);
  await page.evaluate(() => (window as unknown as { darPermiso: () => void }).darPermiso());
  // The camera did open, late: it is the one that has to end up off.
  await expect.poll(() => sala.camarasAbiertas(page)).toBe(1);
  await expect.poll(() => sala.camarasPrendidas(page)).toBe(0);
  await page.waitForTimeout(500);
  expect(await sala.camarasPrendidas(page)).toBe(0);
});

test("a forgotten phone stops asking the network, and goes on when the person asks", async ({ page }) => {
  const red = new RedFalsa();
  await red.instalar(page);
  await conHuellaDigital(page);
  await page.goto(`/codigo?sala=${SALA}`);
  await abrirCuenta(page);
  await expect(page.locator(".encuentro-qr svg")).toBeVisible();
  let consultas = 0;
  page.on("request", (r) => void (r.url().includes("soroban-testnet") && consultas++));
  // The pauses between one look and the next go by at once.
  await page.evaluate(() => {
    const real = window.setTimeout;
    window.setTimeout = ((f: TimerHandler, ms?: number, ...a: unknown[]) => real(f, ms === 4000 || ms === 10_000 ? 1 : ms, ...a)) as typeof setTimeout;
  });
  const buscar = page.getByRole("button", { name: "Buscar mi moneda" });
  await expect(buscar).toBeVisible({ timeout: 60_000 });
  const hasta = consultas;
  await page.waitForTimeout(1500);
  expect(consultas).toBe(hasta);
  // The code is still there to be scanned.
  await expect(page.locator(".encuentro-qr svg")).toBeVisible();
  red.registrada = true;
  await buscar.click();
  await expect(page.getByRole("button", { name: "Recibir mi moneda" })).toBeVisible();
});
