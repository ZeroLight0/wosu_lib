import { defineConfig } from "vitest/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEST_DB_PATH = path.resolve(__dirname, "prisma/test.db").replace(/\\/g, "/");

export default defineConfig({
  test: {
    environment: "node",
    globalSetup: ["./tests/globalSetup.ts"],
    env: {
      DATABASE_URL: `file:${TEST_DB_PATH}`,
      JWT_SECRET: "test-secret",
    },
    testTimeout: 20000,
    hookTimeout: 30000,
  },
});
