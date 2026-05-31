import { describe, it, expect, afterEach } from "vitest";
import { rmSync, existsSync, writeFileSync } from "node:fs";
import { loadFixtures, saveFixtures, type Fixtures } from "../src/fixtureStore.js";

const TMP = "./test-fixtures.tmp.json";
afterEach(() => { if (existsSync(TMP)) rmSync(TMP); });

describe("fixtureStore", () => {
  it("returns null when the file is missing", () => {
    expect(loadFixtures(TMP)).toBeNull();
  });
  it("round-trips saved fixtures", () => {
    const f: Fixtures = { collection: "0xC", parentIp: "0xP", licenseTermsId: "7", network: "aeneid" };
    saveFixtures(TMP, f);
    expect(loadFixtures(TMP)).toEqual(f);
  });
  it("ignores fixtures from a different network", () => {
    saveFixtures(TMP, { collection: "0xC", parentIp: "0xP", licenseTermsId: "7", network: "mainnet" });
    expect(loadFixtures(TMP, "aeneid")).toBeNull();
  });
  it("returns null for malformed JSON", () => {
    writeFileSync(TMP, "{ not json }");
    expect(loadFixtures(TMP)).toBeNull();
  });
});
