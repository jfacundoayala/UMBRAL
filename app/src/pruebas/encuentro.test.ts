import { describe, expect, it } from "vitest";
import { cuentaDeCodigo, pausaDeEspera } from "../codigo-encuentro";

const G = "GAUUBHLF6KMFVJS2YK2WNLAFFAVKIAMJQJ34DZUJNZMJOW5SH7BZIMMB";

describe("cuentaDeCodigo", () => {
  it("lee la cuenta sola, con espacios o en minúsculas", () => {
    expect(cuentaDeCodigo(G)).toBe(G);
    expect(cuentaDeCodigo(`  ${G}\n`)).toBe(G);
    expect(cuentaDeCodigo(G.toLowerCase())).toBe(G);
  });

  it("encuentra la cuenta dentro de un enlace de pago", () => {
    expect(cuentaDeCodigo(`web+stellar:pay?destination=${G}&amount=1`)).toBe(G);
  });

  it("rechaza lo que no es una cuenta", () => {
    expect(cuentaDeCodigo("")).toBeNull();
    expect(cuentaDeCodigo("hola")).toBeNull();
    expect(cuentaDeCodigo(G.slice(0, 40))).toBeNull();
    expect(cuentaDeCodigo("SBPXN2SA3RPEUXQIOSWVBSQQ2ENJCZWT2E4ZPUEG3SR34RMANEMFV3TP")).toBeNull();
  });

  it("también lee la cuenta de quien entró con el celular, que empieza con C", () => {
    const C = "CBPXN2SA3RPEUXQIOSWVBSQQ2ENJCZWT2E4ZPUEG3SR34RMANEMFV3TP";
    expect(cuentaDeCodigo(C)).toBe(C);
    expect(cuentaDeCodigo(`https://umbralmuseo.vercel.app/coleccion/${C}`)).toBe(C);
  });
});

describe("pausaDeEspera", () => {
  it("mira seguido al principio, después más espaciado, y a los doce minutos para", () => {
    let segundos = 0;
    let veces = 1;
    for (let p; (p = pausaDeEspera(veces)) !== null; veces++) segundos += p / 1000;
    expect(pausaDeEspera(1)).toBe(4000);
    expect(pausaDeEspera(31)).toBe(10_000);
    expect(segundos).toBe(12 * 60);
    expect(veces).toBe(91);
  });
});
