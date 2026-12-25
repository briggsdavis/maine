import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

/* Builds src/prerender.tsx to run in Node, for scripts/prerender.mjs. */
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: { ssr: "src/prerender.tsx", outDir: "node_modules/.prerender", emptyOutDir: true },
})
