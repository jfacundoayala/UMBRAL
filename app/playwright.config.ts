import { defineConfig, devices } from "@playwright/test";

// End-to-end tests that only read: they walk the site like a person, without signing or paying anything.
// By default they test the build on this machine; with UMBRAL_URL they test the published site.
const URL_BASE = process.env.UMBRAL_URL ?? "http://localhost:4180";

export default defineConfig({
  testDir: "pw",
  timeout: 45_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "pw-informe" }]],
  use: { baseURL: URL_BASE, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "escritorio", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 860 } } },
    { name: "celular", use: { ...devices["Pixel 7"] } },
    { name: "iphone", use: { ...devices["iPhone 13"] } },
  ],
  webServer: process.env.UMBRAL_URL
    ? undefined
    : { command: "npm run build && npx vite preview --port 4180 --strictPort", url: URL_BASE, reuseExistingServer: !process.env.CI, timeout: 180_000 },
});
