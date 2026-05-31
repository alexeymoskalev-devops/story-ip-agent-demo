import "dotenv/config";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadConfig } from "../src/config.js";
import { loadFixtures } from "../src/fixtureStore.js";
import { renderCharacter } from "../src/buildCharacter.js";

const cfg = loadConfig(process.env);
const fixtures = loadFixtures("./fixtures.json", cfg.network);
if (!fixtures) throw new Error("fixtures.json missing or wrong network — run `npm run seed` first");

const serverPath = resolve(process.env.MCP_SERVER_PATH ?? "../story-ip-graph-mcp/dist/server.js");
const template = JSON.parse(readFileSync("./src/character.template.json", "utf8"));
const character = renderCharacter(template, fixtures, serverPath);
if (!character?.settings?.mcp?.servers?.["story-ip-graph"]?.env) {
  throw new Error("rendered character missing settings.mcp.servers.story-ip-graph.env — check src/character.template.json");
}
character.settings.mcp.servers["story-ip-graph"].env.WALLET_PRIVATE_KEY = cfg.privateKey;
writeFileSync("./ip-licensor.character.json", JSON.stringify(character, null, 2) + "\n");
console.log("Wrote ip-licensor.character.json (gitignored; contains key+ids).");
