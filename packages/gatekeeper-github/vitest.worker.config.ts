import { cloudflareTest } from "@cloudflare/vitest-pool-workers";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [cloudflareTest({
    miniflare: {
      compatibilityDate: "2026-02-02",
      compatibilityFlags: ["allow_irrevocable_stub_storage", "nodejs_als"],
      // Exercise real workerd fetch-option validation without contacting GitHub or using secrets.
      outboundService: async request => {
        const url = new URL(request.url);
        if (url.hostname !== "api.github.com" || request.headers.get("Authorization") !== "Bearer test-token") {
          return new Response(null, { status: 403 });
        }
        if (url.pathname === "/repos/owner/redirect/readme") {
          return new Response(null, { status: 302, headers: { Location: "https://other.example/" } });
        }
        return new Response("# Runtime README\n");
      },
    },
  })],
  test: {
    include: ["__tests__/workerd/*.test.ts"],
    setupFiles: ["../../scripts/assert-workerd.ts"],
  },
});
