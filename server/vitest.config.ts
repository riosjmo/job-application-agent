import { defineConfig } from "vitest/config";

// Test files share one database, so they take turns.
export default defineConfig({ test: { fileParallelism: false } });
