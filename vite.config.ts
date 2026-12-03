import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// `npm run build` produces one self-contained dist/index.html
// (scripts, styles and data inlined) that opens straight from disk.
export default defineConfig({
  plugins: [viteSingleFile()],
  test: {
    // Only this checkout's tests, not those of git worktrees under .claude/.
    include: ["tests/**/*.test.ts"],
    passWithNoTests: true,
  },
});
