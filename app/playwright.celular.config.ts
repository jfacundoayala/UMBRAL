import { defineConfig, devices } from "@playwright/test";

// The whole visit with an account opened with the phone: seal, test dollars and stamp. The phone's fingerprint is
// Chromium's virtual authenticator, and everything that would be sent or written is answered by pw-celular/red-falsa.ts:
// nothing reaches the network or the database. It is apart from playwright.config.ts because it needs the site built with VITE_PASSKEYS=si.
const URL_BASE = "http://localhost:4181";
const SALIDA = "node_modules/.cache/dist-celular";

export default defineConfig({
  testDir: "pw-celular",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: { baseURL: URL_BASE, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "android", testIgnore: "iphone.spec.ts", use: { ...devices["Pixel 7"] } },
    { name: "iphone", testMatch: "iphone.spec.ts", use: { ...devices["iPhone 13"] } },
  ],
  webServer: {
    command: `npx vite build --outDir ${SALIDA} --emptyOutDir && npx vite preview --outDir ${SALIDA} --port 4181 --strictPort`,
    env: { VITE_PASSKEYS: "si" },
    url: URL_BASE,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
