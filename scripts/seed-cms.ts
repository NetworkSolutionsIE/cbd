import fs from "fs";
import path from "path";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api";

function getEnvVar(file: string, key: string): string | null {
  if (!fs.existsSync(file)) return null;
  const content = fs.readFileSync(file, "utf8");
  const match = content.match(new RegExp(`^${key}=(.*)$`, "m"));
  return match ? match[1].trim().replace(/^["']|["']$/g, "") : null;
}

async function seedDeployment(url: string, adminKey: string, label: string) {
  console.log(`\n--- Seeding ${label} (${url}) ---`);
  const client = new ConvexHttpClient(url);

  const poems = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "src/data/poems.json"), "utf8")
  ).map((p: any, idx: number) => ({ ...p, order: idx }));

  const offerings = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "src/data/offerings.json"), "utf8")
  ).map((o: any, idx: number) => ({ ...o, order: idx }));

  const gifts = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "src/data/gifts.json"), "utf8")
  ).map((g: any, idx: number) => ({ ...g, order: idx }));

  const site = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "src/data/site.json"), "utf8")
  );

  const result = await client.mutation(api.content.seedAll, {
    adminKey,
    poems,
    offerings,
    gifts,
    site,
    overwrite: true,
  });

  console.log(`Result:`, result);

  const queriedPoems = await client.query(api.content.getPoems, {});
  const queriedOfferings = await client.query(api.content.getOfferings, {});
  const queriedGifts = await client.query(api.content.getGifts, {});
  const queriedSite = await client.query(api.content.getSiteData, {});

  console.log(
    `Verified in Convex: ${queriedPoems.length} poems, ${queriedOfferings.length} offering categories, ${queriedGifts.length} gift categories, site loaded: ${Boolean(queriedSite)}`
  );
}

async function main() {
  const envLocal = path.join(process.cwd(), ".env.local");
  const adminKey =
    process.env.ADMIN_API_KEY || getEnvVar(envLocal, "ADMIN_API_KEY");
  if (!adminKey) {
    throw new Error("ADMIN_API_KEY not found in process.env or .env.local");
  }

  const devUrl =
    process.env.NEXT_PUBLIC_CONVEX_URL ||
    getEnvVar(envLocal, "NEXT_PUBLIC_CONVEX_URL") ||
    "https://limitless-vole-478.convex.cloud";

  const prodUrl =
    getEnvVar(path.join(process.cwd(), ".env.production"), "NEXT_PUBLIC_CONVEX_URL") ||
    "https://clever-spaniel-724.convex.cloud";

  await seedDeployment(devUrl, adminKey, "DEV");
  await seedDeployment(prodUrl, adminKey, "PROD");

  console.log("\nCMS migration to Convex dev and prod complete!");
}

main().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});
