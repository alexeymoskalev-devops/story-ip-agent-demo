import { existsSync, readFileSync, writeFileSync } from "node:fs";

export interface Fixtures {
  collection: string;
  parentIp: string;
  licenseTermsId: string;
  network: "aeneid" | "mainnet";
}

export function loadFixtures(path: string, expectedNetwork?: "aeneid" | "mainnet"): Fixtures | null {
  if (!existsSync(path)) return null;
  const f = JSON.parse(readFileSync(path, "utf8")) as Fixtures;
  if (expectedNetwork && f.network !== expectedNetwork) return null;
  return f;
}

export function saveFixtures(path: string, f: Fixtures): void {
  writeFileSync(path, JSON.stringify(f, null, 2) + "\n");
}
