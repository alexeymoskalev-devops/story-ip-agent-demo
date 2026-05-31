import { describe, it, expect } from "vitest";
import { renderCharacter } from "../src/buildCharacter.js";

const template = {
  name: "IP Licensor",
  plugins: ["@elizaos/plugin-anthropic", "@elizaos/plugin-mcp"],
  system: "Demo fixtures: collection={{collection}}, parentIp={{parentIp}}, licenseTermsId={{licenseTermsId}}.",
  settings: { mcp: { servers: { "story-ip-graph": { type: "stdio", command: "node", args: ["{{serverPath}}"], env: {} } } } },
};

describe("renderCharacter", () => {
  it("substitutes fixture ids and server path", () => {
    const out = renderCharacter(template, {
      collection: "0xC", parentIp: "0xP", licenseTermsId: "7", network: "aeneid",
    }, "/abs/server.js");
    expect(out.system).toContain("collection=0xC");
    expect(out.system).toContain("parentIp=0xP");
    expect(out.system).toContain("licenseTermsId=7");
    expect(out.settings.mcp.servers["story-ip-graph"].args).toEqual(["/abs/server.js"]);
  });

  it("escapes backslashes/quotes in substituted values (JSON-safe)", () => {
    const tmpl = { p: "path={{serverPath}}" };
    const out = renderCharacter(tmpl, { collection: "0xC", parentIp: "0xP", licenseTermsId: "7", network: "aeneid" }, "C:\\Users\\a\\server.js");
    expect(out.p).toBe("path=C:\\Users\\a\\server.js");
  });
});
