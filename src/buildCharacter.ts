import type { Fixtures } from "./fixtureStore.js";

// Deep string-substitution of {{token}} placeholders in a JSON-serializable
// object. Values are JSON-escaped before splicing so backslashes/quotes in a
// value (e.g. a Windows path) cannot corrupt the serialized JSON.
export function renderCharacter<T>(template: T, fixtures: Fixtures, serverPath: string): T {
  const map: Record<string, string> = {
    collection: fixtures.collection,
    parentIp: fixtures.parentIp,
    licenseTermsId: fixtures.licenseTermsId,
    serverPath,
  };
  const json = JSON.stringify(template).replace(/\{\{(\w+)\}\}/g, (_m, k: string) => {
    if (map[k] === undefined) return `{{${k}}}`;
    return JSON.stringify(map[k]).slice(1, -1); // JSON-escape, drop surrounding quotes (embeds safely)
  });
  return JSON.parse(json) as T;
}
