import type { NextConfig } from "next";

// Fully static: `npm run build` writes ./out, which any static host can serve.
export default { output: "export", turbopack: { root: import.meta.dirname } } satisfies NextConfig;
