import { defineConfig } from "vite";

// GitHub Pages serves project sites from /<repo-name>/, so the base path
// must match the repo name when built for Pages (mode "pages"), but stay
// "/" for local dev/preview and for the Playwright test build.
export default defineConfig(({ mode }) => ({
  root: __dirname,
  base: mode === "pages" ? "/DynQRGen/" : "/",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  server: {
    port: 5173,
  },
  preview: {
    port: 4173,
  },
}));
