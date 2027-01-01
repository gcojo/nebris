import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"
import { pagini } from "./unelte/pagini.ts"

// Site static. Paginile se fac din componentele React la build (unelte/pagini.ts);
// în browser ajunge doar scriptul mic din src/client.
export default defineConfig({
  base: "/",
  appType: "custom",
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  build: {
    assetsInlineLimit: 0,
    modulePreload: false,
    cssCodeSplit: false,
    target: "es2020",
    rollupOptions: {
      input: "src/client/main.ts",
      output: {
        // Un singur fișier clasic, pornit cu „defer”
        format: "iife",
        entryFileNames: "assets/site-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
      },
    },
  },
  plugins: [tailwindcss(), pagini()],
})
