import { defineConfig } from "@playwright/test";

const port = Number(process.env.PORT ?? 3311);

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: process.env.BASE_URL ?? `http://localhost:${port}`,
    channel: process.env.PW_CHANNEL || undefined,
    trace: "off",
  },
  webServer: process.env.BASE_URL
    ? undefined
    : { command: `npm run start -- -p ${port}`, port, reuseExistingServer: true, timeout: 120_000 },
});
