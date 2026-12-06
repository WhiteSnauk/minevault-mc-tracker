import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: [
        "src/validators/**/*.js",
        "src/modules/authentication/**/*.js",
        "src/modules/worlds/**/*.js",
        "src/modules/coordinates/**/*.js",
        "src/modules/mods/**/*.js"
      ]
    }
  }
});
