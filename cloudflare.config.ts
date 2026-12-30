import type { CloudflareConfig } from "cf/config"

export default {
  worker: {
    name: "maine",
    compatibilityDate: "2026-12-08",
    observability: {
      enabled: true,
    },
    assets: {
      // every page is saved as a file, so on the live site an unknown address gets 404.html and a
      // real 404. While developing nothing is saved, so every address opens the app instead.
      notFoundHandling:
        process.env.NODE_ENV === "production" ? "404-page" : "single-page-application",
    },
  },
} satisfies CloudflareConfig
