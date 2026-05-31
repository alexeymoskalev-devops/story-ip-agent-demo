import { z } from "zod";
import type { Address } from "viem";

export const ADDRESSES = {
  WIP: "0x1514000000000000000000000000000000000000" as Address,
  ROYALTY_POLICY_LAP: "0xBe54FB168b3c982b7AaE60dB6CF75Bd8447b390E" as Address,
} as const;

const NET = { aeneid: "https://aeneid.storyrpc.io", mainnet: "https://mainnet.storyrpc.io" } as const;

const schema = z.object({
  STORY_NETWORK: z.enum(["aeneid", "mainnet"]).default("aeneid"),
  STORY_RPC_URL: z.string().url().optional(),
  WALLET_PRIVATE_KEY: z.string().regex(/^0x[a-fA-F0-9]{64}$/, "WALLET_PRIVATE_KEY must be 0x + 64 hex"),
});

export interface AppConfig {
  network: "aeneid" | "mainnet";
  rpcUrl: string;
  privateKey: `0x${string}`;
}

export function loadConfig(env: Record<string, string | undefined>): AppConfig {
  const p = schema.parse(env);
  if (p.STORY_NETWORK === "mainnet") {
    throw new Error("mainnet is not supported in this demo — set STORY_NETWORK=aeneid (ADDRESSES are aeneid-only)");
  }
  return {
    network: p.STORY_NETWORK,
    rpcUrl: p.STORY_RPC_URL ?? NET[p.STORY_NETWORK],
    privateKey: p.WALLET_PRIVATE_KEY as `0x${string}`,
  };
}

export function redactKey(text: string, key?: string): string {
  if (!key) return text;
  const esc = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(esc, "gi"), "0x***REDACTED***");
}
