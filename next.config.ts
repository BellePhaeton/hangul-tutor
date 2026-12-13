import type { NextConfig } from "next";

// GitHub Actions automatically sets GITHUB_ACTIONS=true.
// In dev (local), basePath is empty so the site is served at http://localhost:3000/.
// In GitHub Actions production build, basePath is "/hangul-tutor" so the site is
// served at https://<username>.github.io/hangul-tutor/.
const isGitHubActions = process.env.GITHUB_ACTIONS === "true";
const basePath = isGitHubActions ? "/hangul-tutor" : "";

const nextConfig: NextConfig = {
  // Static export for GitHub Pages deployment.
  // Output folder is ./out — auto-deployed via GitHub Actions workflow.
  output: "export",
  // GitHub Pages serves unoptimized images better from /public
  images: { unoptimized: true },
  // Repository name is "hangul-tutor", so the site is served at
  // https://bellephaeton.github.io/hangul-tutor/ in production.
  // Empty in dev for cleaner localhost URLs.
  basePath,
  // Emit trailing slashes for cleaner GitHub Pages routing.
  trailingSlash: true,
  // Expose basePath to client-side code (for service worker registration,
  // manifest path resolution, etc.)
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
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


