import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export for GitHub Pages deployment.
  // Output folder is ./out — auto-deployed via GitHub Actions workflow.
  output: "export",
  // GitHub Pages serves unoptimized images better from /public
  images: { unoptimized: true },
  // Repository name is "hangul-tutor", so the site is served at
  // https://bellephaeton.github.io/hangul-tutor/ — basePath must match.
  basePath: "/hangul-tutor",
  // Emit trailing slashes for cleaner GitHub Pages routing.
  trailingSlash: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
