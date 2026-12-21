// What every visitor's phone does in these tests: sign with the fingerprint and open an account.
import { expect, type Page } from "@playwright/test";

/** A phone with a fingerprint reader that always says yes. */
export async function conHuellaDigital(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  const { authenticatorId } = await cdp.send("WebAuthn.addVirtualAuthenticator", {
    options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true },
  });
  return { cdp, authenticatorId };
}

export async function abrirCuenta(page: Page) {
  await page.getByRole("button", { name: /^Entrar( y dejar mi huella)?$/ }).first().click();
  await page.getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page.locator("header .cuenta code")).toHaveAttribute("title", /^C[A-Z2-7]{55}$/);
  // The visit goes on before this; these tests read what reached the network, so they wait for it.
  await expect(page.getByText("Ya podés seguir")).toHaveCount(0);
}
