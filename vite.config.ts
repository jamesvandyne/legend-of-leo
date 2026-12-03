import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// `npm run build` produces one self-contained dist/index.html
// (scripts, styles and data inlined) that opens straight from disk.
export default defineConfig({
  plugins: [viteSingleFile()],
  test: {
    passWithNoTests: true,
  },
});
