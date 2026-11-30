import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    outDir: "dist/react",
    emptyOutDir: true,
    minify: "esbuild",
    lib: {
      entry: "src/lumina.ts",
      name: "MomentumLumina",
      formats: ["es"],
      fileName: "lumina",
      cssFileName: "lumina",
    },
  },
});
