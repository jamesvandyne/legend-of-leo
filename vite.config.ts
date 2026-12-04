import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// `npm run build` produces one self-contained dist/index.html
// (scripts, styles and data inlined) that opens straight from disk.
export default defineConfig({
  // Relative paths, so the icons in public/ load from any folder,
  // such as GitHub Pages' /legend-of-leo/.
  base: "./",
  plugins: [viteSingleFile()],
  // Old iPads stop at iOS 12 (Safari 12), which can't parse newer syntax
  // such as `??` and `?.`, so lower the scripts and styles that far.
  build: { target: "safari12", cssTarget: "safari12" },
  test: {
    // Only this checkout's tests, not those of git worktrees under .claude/.
    include: ["tests/**/*.test.ts"],
    passWithNoTests: true,
  },
});
