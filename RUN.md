# Run on aeneid testnet — story-ip-agent-demo

Autonomous ElizaOS agent that licenses a derivative IP via the `story-ip-graph-mcp` server.

**Depends on:** a built `../story-ip-graph-mcp/dist/server.js` (`cd ../story-ip-graph-mcp && npm install && npm run build`).
**Needs:** `ANTHROPIC_API_KEY` (agent LLM) + a funded aeneid `WALLET_PRIVATE_KEY`.

```bash
npm install                  # if it fails on an elizaos postinstall: npm install --ignore-scripts
cp .env.example .env         # set ANTHROPIC_API_KEY, WALLET_PRIVATE_KEY, STORY_NETWORK=aeneid
npm run seed                 # provision parent IP + SPG collection + remix terms (idempotent -> fixtures.json)
npm run build:character      # render ip-licensor.character.json (injects fixtures + key from env)
npm run start:agent          # elizaos start --character ip-licensor.character.json
# then type: "Create a remix derivative of our demo IP and show me its lineage."
```

**Deterministic on-chain proof (no Anthropic key, no LLM)** — proves the fixture→MCP→derivative path:
```bash
RUN_AENEID_IT=1 WALLET_PRIVATE_KEY=0x… npx vitest run test/integration/derivative.aeneid.test.ts
```
Unit tests: `npm test`.

**Caveat:** `--ignore-scripts` skips an elizaos transitive postinstall (`plugin-ollama`/bun). Build + the deterministic test are unaffected; if `elizaos start` complains at runtime, re-run that package's postinstall.

Key + fixtures live in gitignored files (`.env`, `fixtures.json`, `ip-licensor.character.json`) — never committed. See `../story_contrib/RUN.md`.

## Live-run notes (verified 2026-05-31 on aeneid)

The autonomous run surfaced (and we fixed) three real issues:
1. **bun postinstall** skipped by `--ignore-scripts` → `cd node_modules/bun && node install.js` once.
2. **Version skew:** `@elizaos/plugin-mcp@1.8.2` needs a core export (`getRequestContext`) absent in `@elizaos/core@1.7.2` → pinned `@elizaos/plugin-mcp@1.7.1` (matches core 1.7.2).
3. **Retired model:** `@elizaos/plugin-anthropic` defaults to `claude-3-5-haiku-20241022` (retired) → set `ANTHROPIC_SMALL_MODEL`/`ANTHROPIC_LARGE_MODEL` to current models (see `.env.example`).

Result: the agent autonomously selected `register_ip_and_make_derivative` and **registered derivatives on-chain** via the MCP server (the demo parent's on-chain `derivativeCount` rose 3 → 6 across runs).

**TEXT_EMBEDDING (resolved):** ElizaOS embeds tool results into memory and needs a `TEXT_EMBEDDING` provider (Anthropic has none). Added `@elizaos/plugin-local-ai` (in the character plugins) — it registers a local `bge-small-en-v1.5` embedding model (downloaded on first use to `~/.eliza/models`, no API key). With it, the agent completes cleanly.

**Verified clean run (2026-05-31, aeneid):** from the NL goal, the agent autonomously called `register_ip_and_make_derivative` (new IP `0xbA36FFCe…587b`, tx `0x6a4a6549…0072`, receipt status 0x1, block 18977920), then `get_parent_ips`/`get_ancestors`, and reported the new IP id + txHash + parent `0x9A90F1C5…1f65` + license terms 1894.

Drive the agent headlessly via the Sessions API: `POST /api/messaging/sessions {agentId,userId}` → `POST /api/messaging/sessions/{id}/messages {content}` → poll `GET .../messages`. Or open the web UI at http://localhost:3000.
