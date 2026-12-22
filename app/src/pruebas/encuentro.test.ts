import { describe, expect, it } from "vitest";
import { cuentaDeCodigo, pausaDeEspera } from "../codigo-encuentro";

const G = "GAUUBHLF6KMFVJS2YK2WNLAFFAVKIAMJQJ34DZUJNZMJOW5SH7BZIMMB";

describe("cuentaDeCodigo", () => {
  it("reads the account on its own, with spaces or in lowercase", () => {
    expect(cuentaDeCodigo(G)).toBe(G);
    expect(cuentaDeCodigo(`  ${G}\n`)).toBe(G);
    expect(cuentaDeCodigo(G.toLowerCase())).toBe(G);
  });

  it("finds the account inside a payment link", () => {
    expect(cuentaDeCodigo(`web+stellar:pay?destination=${G}&amount=1`)).toBe(G);
  });

  it("rejects what is not an account", () => {
    expect(cuentaDeCodigo("")).toBeNull();
    expect(cuentaDeCodigo("hola")).toBeNull();
    expect(cuentaDeCodigo(G.slice(0, 40))).toBeNull();
    expect(cuentaDeCodigo("SBPXN2SA3RPEUXQIOSWVBSQQ2ENJCZWT2E4ZPUEG3SR34RMANEMFV3TP")).toBeNull();
  });

  it("also reads the account of someone who signed in with the phone, which starts with C", () => {
    const C = "CBPXN2SA3RPEUXQIOSWVBSQQ2ENJCZWT2E4ZPUEG3SR34RMANEMFV3TP";
    expect(cuentaDeCodigo(C)).toBe(C);
    expect(cuentaDeCodigo(`https://umbralmuseo.vercel.app/coleccion/${C}`)).toBe(C);
  });
});

describe("pausaDeEspera", () => {
  it("checks often at first, then less often, and stops after twelve minutes", () => {
    let segundos = 0;
    let veces = 1;
    for (let p; (p = pausaDeEspera(veces)) !== null; veces++) segundos += p / 1000;
    expect(pausaDeEspera(1)).toBe(4000);
    expect(pausaDeEspera(31)).toBe(10_000);
    expect(segundos).toBe(12 * 60);
    expect(veces).toBe(91);
  });
});
