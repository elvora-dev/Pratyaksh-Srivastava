import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import projects from "./src/projects.json" with { type: "json" };

export default defineConfig({
  plugins: [{
    name: "static-route-pages",
    async writeBundle({ dir }) {
      const index = resolve(dir, "index.html");
      const routes = ["about", "contact", "work", ...projects.map(p => "work/" + p.slug)];
      for (const route of routes) {
        const target = resolve(dir, route);
        await mkdir(target, { recursive: true });
        await copyFile(index, resolve(target, "index.html"));
      }
      await copyFile(index, resolve(dir, "404.html"));
    },
  }],
});
