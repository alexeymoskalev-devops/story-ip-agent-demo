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
