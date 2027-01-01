import { defineConfig } from "@playwright/test"

// Testele rulează de două ori: pe varianta publicată (build + preview) și pe npm run dev.
export default defineConfig({
  testDir: "teste",
  timeout: 60_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: { locale: "ro-RO" },
  projects: [
    { name: "publicat", use: { baseURL: "http://localhost:4174" } },
    { name: "dev", use: { baseURL: "http://localhost:5174" }, testIgnore: /build\.spec/ },
  ],
  webServer: [
    { command: "npm run build && npx vite preview --port 4174 --strictPort --bypass-lock", url: "http://localhost:4174", timeout: 600_000, reuseExistingServer: false },
    { command: "npx vite --port 5174 --strictPort --bypass-lock", url: "http://localhost:5174", timeout: 120_000, reuseExistingServer: false },
  ],
})
