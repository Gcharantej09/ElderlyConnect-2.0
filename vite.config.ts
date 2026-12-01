import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

function requireFullStack(): Plugin {
  return {
    name: "elderlyconnect-require-fullstack",
    configResolved(config) {
      if (config.command === "serve" && config.configFile) {
        console.error(
          "\nThis project needs the Express backend and MySQL, so Vite cannot run alone.\n" +
            "Starting only the frontend breaks login, sessions, and every /api call.\n\n" +
            "Run this instead:  npm run dev\n",
        );
        process.exit(1);
      }
    },
  };
}

export default defineConfig({
  plugins: [
    requireFullStack(),
    react(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer(),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
