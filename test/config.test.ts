import { describe, it, expect } from "vitest";
import { loadConfig, redactKey, ADDRESSES } from "../src/config.js";

describe("loadConfig", () => {
  it("requires a private key", () => {
    expect(() => loadConfig({})).toThrow(/WALLET_PRIVATE_KEY/);
  });
  it("defaults network to aeneid", () => {
    const cfg = loadConfig({ WALLET_PRIVATE_KEY: "0x" + "1".repeat(64) });
    expect(cfg.network).toBe("aeneid");
    expect(cfg.rpcUrl).toBe("https://aeneid.storyrpc.io");
  });
});
describe("ADDRESSES", () => {
  it("exposes aeneid WIP and LAP", () => {
    expect(ADDRESSES.WIP).toBe("0x1514000000000000000000000000000000000000");
    expect(ADDRESSES.ROYALTY_POLICY_LAP).toBe("0xBe54FB168b3c982b7AaE60dB6CF75Bd8447b390E");
  });
});
describe("redactKey", () => {
  it("redacts case-insensitively", () => {
    const k = "0x" + "A".repeat(64);
    expect(redactKey(`x ${k.toLowerCase()} y`, k)).not.toContain(k.toLowerCase());
  });
});
