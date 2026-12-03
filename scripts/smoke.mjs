import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, extname, relative, isAbsolute } from "node:path";
const base = resolve("web-dist");
const server = createServer((req, res) => {
  let path = resolve(
    base,
    "." + decodeURIComponent((req.url || "/").split("?")[0]),
  );
  const relativePath = relative(base, path);
  if (relativePath.startsWith("..") || isAbsolute(relativePath)) {
    res.writeHead(403);
    res.end();
    return;
  }
  if (!existsSync(path) || !extname(path)) path = resolve(base, "index.html");
  const mime = {
    ".js": "application/javascript",
    ".html": "text/html",
    ".png": "image/png",
    ".ttf": "font/ttf",
    ".css": "text/css",
  };
  res.setHeader(
    "Content-Type",
    mime[extname(path)] || "application/octet-stream",
  );
  try {
    res.end(readFileSync(path));
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(4173, "127.0.0.1", r));
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
  args: ["--no-sandbox"],
});
const errors = [];
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  geolocation: { latitude: 37.7891, longitude: -122.4218 },
  permissions: ["geolocation"],
});
// Serve the exported app through Playwright when Windows blocks loopback.
await page.route("http://127.0.0.1:4173/**", async (route) => {
  const url = new URL(route.request().url());
  let file = resolve(base, "." + decodeURIComponent(url.pathname));
  const rel = relative(base, file);
  if (rel.startsWith("..") || isAbsolute(rel))
    return route.fulfill({ status: 403 });
  if (!existsSync(file) || !extname(file)) file = resolve(base, "index.html");
  const mime = {
    ".js": "application/javascript",
    ".html": "text/html",
    ".png": "image/png",
    ".ttf": "font/ttf",
    ".css": "text/css",
  };
  await route.fulfill({
    body: readFileSync(file),
    contentType: mime[extname(file)] || "application/octet-stream",
  });
});
const weatherTime = Math.floor(Date.now() / 1000);
await page.route("https://geocoding-api.open-meteo.com/**", (route) =>
  route.fulfill({
    json: {
      results: [
        {
          name: "San Francisco",
          admin1: "California",
          latitude: 37.8,
          longitude: -122.4,
        },
      ],
    },
  }),
);
await page.route("https://api.open-meteo.com/**", (route) =>
  route.fulfill({
    json: {
      current: {
        time: weatherTime,
        temperature_2m: 18,
        relative_humidity_2m: 65,
        weather_code: 3,
        is_day: 1,
      },
      utc_offset_seconds: -25200,
      hourly: {
        time: [weatherTime],
        temperature_2m: [14],
        relative_humidity_2m: [70],
        weather_code: [3],
      },
    },
  }),
);
page.on("pageerror", (e) => errors.push(e.message));
mkdirSync("evidence", { recursive: true });
async function shot(name) {
  await page.screenshot({ path: `evidence/${name}.png`, fullPage: true });
}
try {
  await page.goto("http://127.0.0.1:4173");
  await page.getByLabel("What should we call you?").fill("Clement");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page
    .getByRole("button", {
      name: "Le Labo · Santal 33 · Not specified",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", {
      name: "Le Labo · Thé Noir 29 · Not specified",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", {
      name: "Jo Malone London · Myrrh & Tonka · Cologne Intense",
      exact: true,
    })
    .click();
  await page.getByLabel("Search your colognes").fill("Unlisted Night");
  await page.getByText("No match yet. Add your bottle below.").waitFor();
  await page.getByRole("button", { name: "Add a cologne not listed" }).click();
  await page.getByLabel("Brand", { exact: true }).fill("Maison Test");
  await page
    .getByLabel("Fragrance name / variant", { exact: true })
    .fill("Unlisted Night");
  await shot("08-onboarding-custom");
  await page
    .getByRole("button", { name: "Save to my wardrobe", exact: true })
    .click();
  await page
    .getByText(
      "Your bottle is in your wardrobe. Add another or continue below.",
    )
    .waitFor();
  await page.getByRole("button", { name: "Continue with 4 bottles" }).click();
  await page.getByRole("button", { name: "Woody", exact: true }).click();
  await page.getByRole("button", { name: "Amber", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByLabel("Weather city").fill("San Francisco");
  await page
    .getByRole("button", { name: "Use city weather", exact: true })
    .click();
  await page
    .getByText("Weather connected · San Francisco, California", { exact: true })
    .waitFor();
  await page
    .getByRole("button", { name: "Use my location", exact: true })
    .click();
  await page
    .getByText("Weather connected · Near you", { exact: true })
    .waitFor();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page
    .getByRole("button", { name: "Open my wardrobe", exact: true })
    .click();
  await page.getByRole("button", { name: "Date", exact: true }).click();
  await shot("01-today");
  await page.getByRole("button", { name: "Style my outfit" }).click();
  await page
    .getByRole("button", { name: "Weather & location", exact: true })
    .click();
  await page.getByLabel("Temperature °F", { exact: true }).fill("58");
  await page.getByRole("button", { name: "Quarter zip", exact: true }).click();
  await page.getByRole("button", { name: "Evening", exact: true }).click();
  await page.getByRole("button", { name: "Save context", exact: true }).click();
  await page.getByRole("button", { name: "View recommendation" }).click();
  await shot("02-ritual");
  await page
    .getByRole("button", { name: "Wear this today", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Go to my journal", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Rate this wear", exact: true })
    .click();
  await page.getByRole("radio", { name: "5 stars", exact: true }).click();
  await page.getByRole("button", { name: "Definitely", exact: true }).click();
  await page.getByRole("button", { name: "Perfect", exact: true }).click();
  await page.getByRole("button", { name: "6–8h", exact: true }).click();
  await page
    .getByLabel("A note for next time")
    .fill("A warm, easy evening scent.");
  await shot("03-rating");
  await page
    .getByRole("button", { name: "Save rating & refine my DNA" })
    .click();
  await page.getByText("1 rated wears", { exact: true }).waitFor();
  await shot("04-dna");
  await page.goto("http://127.0.0.1:4173/");
  await page.getByText("ON YOUR SKIN", { exact: true }).waitFor();
  await page
    .getByRole("button", { name: "Plan tonight’s scent", exact: true })
    .click();
  await page
    .getByText("Still wearing your earlier scent?", { exact: true })
    .waitFor();
  await page
    .getByRole("button", {
      name: "I showered / the scent is gone",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "Date", exact: true }).click();
  await shot("09-evening");
  await page
    .getByRole("button", { name: "See my evening ritual", exact: true })
    .click();
  await page.getByText("YOUR SCENT RITUAL", { exact: true }).waitFor();
  await page.goto("http://127.0.0.1:4173/routine");
  await page
    .getByRole("switch", { name: "daily reminders", exact: true })
    .click();
  await page
    .getByText(
      "Phone reminders are available in the iPhone app. Your daily plan still works here.",
      { exact: true },
    )
    .waitFor();
  await page.getByRole("button", { name: "9 AM", exact: true }).click();
  await page.getByRole("button", { name: "7 PM", exact: true }).click();
  await shot("10-daily-settings");
  await page
    .getByText("Reminders & weather", { exact: true })
    .scrollIntoViewIfNeeded();
  await shot("13-reminder-setup");
  await page.goto("http://127.0.0.1:4173/profile");
  await page.reload();
  await page.getByText("1 rated wears", { exact: true }).waitFor();
  await page.goto("http://127.0.0.1:4173/wardrobe");
  await page.getByText("Your wardrobe.", { exact: true }).waitFor();
  await shot("05-wardrobe");
  await page
    .getByRole("button", { name: "Maison Test Unlisted Night", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Edit fragrance profile", exact: true })
    .click();
  await page
    .getByLabel("Fragrance name / variant")
    .fill("Unlisted Night Intense");
  await page.getByLabel("Minimum wear hours").fill("8");
  await page.getByLabel("Maximum wear hours").fill("4");
  await page
    .getByRole("button", { name: "Save fragrance changes", exact: true })
    .click();
  await page
    .getByText(
      "Choose at least one season and a wear range from 1 to 24 hours, with maximum no lower than minimum.",
      { exact: true },
    )
    .waitFor();
  await page.getByLabel("Maximum wear hours").fill("10");
  await page
    .getByRole("button", { name: "Save fragrance changes", exact: true })
    .click();
  await page
    .getByText("Unlisted Night Intense", { exact: true })
    .last()
    .waitFor();
  await page.reload();
  await page
    .getByText("Estimated wear: 8–10 hours", { exact: false })
    .waitFor();
  const photoPicker = page.waitForEvent("filechooser");
  await page
    .getByRole("button", { name: "Add bottle photo", exact: true })
    .click();
  await (
    await photoPicker
  ).setFiles(resolve("assets/photos/ritual-collection.jpg"));
  await page
    .getByRole("button", { name: "Change bottle photo", exact: true })
    .waitFor();
  await page.reload();
  await page
    .getByRole("button", { name: "Change bottle photo", exact: true })
    .waitFor();
  await shot("11-custom-edited");
  await page
    .getByRole("button", { name: "Wear this fragrance", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Wear this today", exact: true })
    .click();
  await page.goto("http://127.0.0.1:4173/");
  await page.getByText("ON YOUR SKIN", { exact: true }).waitFor();
  await page
    .getByRole("button", {
      name: "I washed it off / scent is gone",
      exact: true,
    })
    .click();
  if (await page.getByText("ON YOUR SKIN", { exact: true }).count())
    throw Error("Washed-off wear remained active");
  await page.reload();
  if (await page.getByText("ON YOUR SKIN", { exact: true }).count())
    throw Error("Washed-off wear returned after reload");
  await page.goto("http://127.0.0.1:4173/journal");
  await page
    .getByRole("button", { name: "Delete this wear", exact: true })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Yes, delete this wear", exact: true })
    .click();
  await page.goto("http://127.0.0.1:4173/help");
  await page.getByText("Your RITUAL guide.", { exact: true }).waitFor();
  await shot("12-help");
  await page.goto("http://127.0.0.1:4173/wardrobe");
  await page.getByRole("button", { name: "Add a fragrance" }).click();
  await page.getByLabel("Search fragrances").fill("LV Imagination");
  await page.getByText("Imagination", { exact: true }).waitFor();
  await shot("13-fragrance-search");
  await page.getByLabel("Search fragrances").fill("Dior Sauvage");
  if (
    (await page.getByRole("button", { name: "Add", exact: true }).count()) !== 5
  )
    throw Error("Sauvage concentrations were not shown separately");
  await shot("14-fragrance-variants");
  await page.getByLabel("Search fragrances").fill("citrus");
  await page.getByRole("button", { name: "Add", exact: true }).first().click();
  await page.goto("http://127.0.0.1:4173/discover");
  await page.getByText("Room for possibility.", { exact: true }).waitFor();
  await shot("06-discover");
  await page.getByRole("button", { name: "Under $50", exact: true }).click();
  await page.getByText("No verified matches yet.", { exact: true }).waitFor();
  await page.goto("http://127.0.0.1:4173/scan?kind=bottles");
  await page.getByText("Meet your shelf.", { exact: true }).waitFor();
  await page
    .getByRole("button", { name: "Search fragrances manually" })
    .click();
  await page.getByText("Find your bottle", { exact: true }).waitFor();
  await page.goto("http://127.0.0.1:4173/community");
  await page.getByText("Something good takes time.", { exact: true }).waitFor();
  await page.goto("http://127.0.0.1:4173/profile");
  await page
    .getByRole("button", { name: "Export my data", exact: true })
    .waitFor();
  const backupState = await page.evaluate(
    () => JSON.parse(localStorage.getItem("accord:guest:v1")).state,
  );
  await page.goto("http://127.0.0.1:4173/journal");
  await page
    .getByRole("button", { name: "Delete this wear", exact: true })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Keep this wear", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Delete this wear", exact: true })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Yes, delete this wear", exact: true })
    .click();
  await page.getByText("A new chapter awaits.", { exact: true }).waitFor();
  await page.goto("http://127.0.0.1:4173/profile");
  const choose = page.waitForEvent("filechooser");
  await page
    .getByRole("button", { name: "Restore a backup file", exact: true })
    .click();
  await (
    await choose
  ).setFiles({
    name: "accord-data.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backupState)),
  });
  await page.getByText("Restore your wardrobe?", { exact: true }).waitFor();
  await page
    .getByRole("button", { name: "Replace with this backup", exact: true })
    .click();
  await page.getByText("Backup restored.", { exact: true }).waitFor();
  await page.reload();
  await page.getByText("1 rated wears", { exact: true }).waitFor();
  await shot("07-restored-profile");
  await page
    .getByRole("button", { name: "Delete wear history", exact: true })
    .click();
  await page.getByLabel("Type CONFIRM").fill("CONFIRM");
  await page
    .getByRole("button", { name: "Confirm action", exact: true })
    .click();
  await page.getByText("0 rated wears", { exact: true }).waitFor();
  await page
    .getByRole("button", { name: "Erase local data", exact: true })
    .click();
  await page.getByLabel("Type CONFIRM").fill("CONFIRM");
  await page
    .getByRole("button", { name: "Confirm action", exact: true })
    .click();
  await page.getByText("Find your everyday scent.", { exact: false }).waitFor();
  await page.evaluate(() =>
    localStorage.setItem("accord:guest:v1", "not valid json"),
  );
  await page.reload();
  await page.getByText("Let’s protect your data.", { exact: true }).waitFor();
  if (
    (await page.evaluate(() => localStorage.getItem("accord:guest:v1"))) !==
    "not valid json"
  )
    throw Error("Corrupt data was overwritten");
  await page
    .getByLabel("Type RESET to erase unreadable local data")
    .fill("RESET");
  await page
    .getByRole("button", { name: "Reset this device profile", exact: true })
    .click();
  await page.getByLabel("What should we call you?").waitFor();
  if (errors.length) throw Error(errors.join("\n"));
  writeFileSync(
    "evidence/smoke-results.json",
    JSON.stringify(
      {
        passed: true,
        viewport: "390x844",
        runtimeErrors: errors,
        checks: [
          "custom bottle edit validation and persistence",
          "real bottle photo upload, compression and persistence",
          "direct wardrobe wear logging and washed-off persistence",
          "in-app daily use guide",
          "onboarding",
          "wardrobe",
          "context",
          "recommendation",
          "wear",
          "rating",
          "DNA",
          "reload persistence",
          "add fragrance",
          "budget unknown-price state",
          "scan manual fallback",
          "community empty state",
          "history deletion",
          "local data deletion",
          "individual wear deletion with cancel",
          "backup file import and restore persistence",
          "unlisted bottle added during onboarding with unknown families",
          "city and location weather using deterministic provider fixtures",
          "active wear dashboard and evening reset choice",
          "reminder settings and browser availability message",
        ],
        note: "React Native Web smoke; not a physical iPhone validation.",
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS: onboarding → wardrobe → context → wear → rate → DNA, persistence, discovery, deletion. No runtime errors.",
  );
} catch (e) {
  await shot("failure");
  console.error(await page.locator("body").innerText());
  throw e;
} finally {
  await browser.close();
  await new Promise((r) => server.close(r));
}
