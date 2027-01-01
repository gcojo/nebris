import fs from "node:fs"
import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// Site static: merge pe orice găzduire gratuită și se deschide și cu dublu clic.
export default defineConfig({
  base: "./",
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  build: {
    assetsInlineLimit: 0,
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: { output: { format: "iife", entryFileNames: "assets/site.js", assetFileNames: "assets/[name][extname]" } },
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      // lucrari.html este aceeași pagină, cu alt titlu și cu semnul data-pagina="lucrari"
      name: "pagina-lucrari",
      closeBundle() {
        const h = fs.readFileSync("dist/index.html", "utf8")
          .replace(/<title>.*?<\/title>/, "<title>Lucrări | Nebris, printare 3D</title>")
          .replace(/(<meta name="description" content=").*?"/, '$1Poze cu lucruri printate 3D în atelierul Nebris."')
          .replace(/(<meta property="og:title" content=").*?"/, '$1Lucrări Nebris"')
          .replace("<body>", '<body data-pagina="lucrari">')
        fs.writeFileSync("dist/lucrari.html", h)
      },
    },
    { name: "script-simplu", enforce: "post", transformIndexHtml: (h) => h.replace(/<script type="module" crossorigin/g, "<script defer").replace(/<link rel="stylesheet" crossorigin/g, '<link rel="stylesheet"') },
  ],
})
