import type { Fixtures } from "./fixtureStore.js";

// Deep string-substitution of {{token}} placeholders in a JSON-serializable object.
export function renderCharacter<T>(template: T, fixtures: Fixtures, serverPath: string): T {
  const map: Record<string, string> = {
    collection: fixtures.collection,
    parentIp: fixtures.parentIp,
    licenseTermsId: fixtures.licenseTermsId,
    serverPath,
  };
  const json = JSON.stringify(template).replace(/\{\{(\w+)\}\}/g, (_m, k: string) => map[k] ?? `{{${k}}}`);
  return JSON.parse(json) as T;
}
