if (process.env.RITUAL_RELEASE === "true" || process.env.ACCORD_RELEASE === "true") await import("./release-check.mjs");
