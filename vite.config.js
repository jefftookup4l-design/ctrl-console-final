import { defineConfig } from "vite";

export default defineConfig({
  // Relative base so the built assets work correctly no matter what
  // the GitHub Pages URL/repo name ends up being
  // (https://<user>.github.io/<repo>/).
  base: "./"
});
