import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4175/Pratyaksh-Srivastava/";

export default defineConfig({
  testDir: "./tests",
  workers: 2,
  use: { baseURL },
  webServer: {
    command: "python3 tests/serve.py",
    url: baseURL,
  },
  projects: [
    { name: "chromium-desktop", use: { browserName: "chromium", viewport: { width: 1440, height: 900 } } },
    { name: "firefox-mobile-width", use: { browserName: "firefox", viewport: { width: 390, height: 844 }, reducedMotion: "reduce" } },
  ],
});
