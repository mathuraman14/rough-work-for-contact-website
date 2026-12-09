// Keep Lovable's TanStack/Vite integration and explicitly target Cloudflare Pages
// for normal local/CI builds. Lovable's hosted preview keeps its own sandbox target.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const isLovableSandbox =
  process.env.LOVABLE_SANDBOX === "1" || !!process.env.DEV_SERVER__PROJECT_PATH;

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  ...(isLovableSandbox
    ? {}
    : {
        nitro: {
          preset: "cloudflare_pages",
          cloudflare: { nodeCompat: true, deployConfig: true },
        },
      }),
});
