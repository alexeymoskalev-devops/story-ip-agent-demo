import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { loadFixtures } from "../../src/fixtureStore.js";

const RUN = process.env.RUN_AENEID_IT === "1";
const KEY = process.env.WALLET_PRIVATE_KEY;

describe.skipIf(!RUN || !KEY)("autonomous derivative path (aeneid)", () => {
  it("registers a derivative of the fixture parent and reads back the lineage", async () => {
    const fixtures = loadFixtures("./fixtures.json", "aeneid");
    if (!fixtures) throw new Error("run `npm run seed` first");
    const serverPath = resolve(process.env.MCP_SERVER_PATH ?? "../story-ip-graph-mcp/dist/server.js");

    const transport = new StdioClientTransport({
      command: "node",
      args: [serverPath],
      env: { ...process.env, STORY_NETWORK: "aeneid", WALLET_PRIVATE_KEY: KEY! },
    });
    const client = new Client({ name: "det-test", version: "0.0.1" });
    await client.connect(transport);
    try {
      const reg: any = await client.callTool({
        name: "register_ip_and_make_derivative",
        arguments: { spgNftContract: fixtures.collection, parentIpIds: [fixtures.parentIp], licenseTermsIds: [fixtures.licenseTermsId] },
      });
      expect(reg.isError ?? false).toBe(false);
      const out = JSON.parse(reg.content[0].text);
      expect(out.ipId).toMatch(/^0x[a-fA-F0-9]{40}$/);
      expect(out.txHash).toMatch(/^0x[a-fA-F0-9]{64}$/);

      const parentsRes: any = await client.callTool({ name: "get_parent_ips", arguments: { childIpId: out.ipId } });
      const parents = JSON.parse(parentsRes.content[0].text).parents.map((p: string) => p.toLowerCase());
      expect(parents).toContain(fixtures.parentIp.toLowerCase());
    } finally {
      await client.close();
    }
  }, 120000);
});
