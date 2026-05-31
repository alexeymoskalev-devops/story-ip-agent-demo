import { http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { StoryClient, type StoryConfig } from "@story-protocol/core-sdk";
import type { AppConfig } from "./config.js";

export function makeStoryClient(cfg: AppConfig): StoryClient {
  const account = privateKeyToAccount(cfg.privateKey);
  const storyConfig: StoryConfig = { account, transport: http(cfg.rpcUrl), chainId: cfg.network };
  return StoryClient.newClient(storyConfig);
}
