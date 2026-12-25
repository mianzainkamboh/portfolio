import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";

const root = import.meta.dirname;
const port = Number(process.env.PORT) || 3000;

const outDir = path.resolve(root, "dist/public");

// Static hosts serve 404.html, with a real 404 status, for unknown addresses.
const notFoundPage = (): Plugin => ({
  name: "not-found-page",
  apply: "build",
  closeBundle: () => fs.copyFileSync(path.join(outDir, "index.html"), path.join(outDir, "404.html")),
});

export default defineConfig({
  plugins: [react(), tailwindcss(), notFoundPage()],
  resolve: {
    alias: { "@": path.resolve(root, "client", "src") },
  },
  envDir: root,
  root: path.resolve(root, "client"),
  build: {
    outDir,
    emptyOutDir: true,
  },
  server: {
    host: true,
    port,
    strictPort: true,
    allowedHosts: [
      ".manuspre.computer",
      ".manus.computer",
      ".manus-asia.computer",
      ".manuscomputer.ai",
      ".manusvm.computer",
      "localhost",
      "127.0.0.1",
    ],
  },
  preview: { host: true, port, strictPort: true, allowedHosts: true },
});
