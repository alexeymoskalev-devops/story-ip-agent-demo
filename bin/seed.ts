import "dotenv/config";
import { loadConfig, redactKey } from "../src/config.js";
import { makeStoryClient } from "../src/story.js";
import { provisionFixtures } from "../src/fixture.js";
import { loadFixtures, saveFixtures } from "../src/fixtureStore.js";

const PATH = "./fixtures.json";

async function main() {
  const cfg = loadConfig(process.env);
  const existing = loadFixtures(PATH, cfg.network);
  if (existing) {
    console.log(`Reusing existing fixtures (${cfg.network}):`, existing);
    return;
  }
  console.log(`Provisioning fixtures on ${cfg.network}...`);
  const story = makeStoryClient(cfg);
  const fixtures = await provisionFixtures(story, cfg.network);
  saveFixtures(PATH, fixtures);
  console.log("Wrote fixtures.json:", fixtures);
}

main().catch((err) => {
  let pk: string | undefined;
  // cfg is local to main(); re-load here only to redact the key, tolerating a bad env.
  try { pk = loadConfig(process.env).privateKey; } catch { pk = undefined; }
  console.error("seed failed:", redactKey(err instanceof Error ? err.message : String(err), pk));
  process.exit(1);
});
