# story-ip-agent-demo

An autonomous [ElizaOS](https://github.com/elizaOS/eliza) agent that licenses **derivative IP** on the Story Protocol **aeneid** testnet. The agent calls the [`story-ip-graph-mcp`](../story-ip-graph-mcp) server (via [`@elizaos/plugin-mcp`](https://www.npmjs.com/package/@elizaos/plugin-mcp)) to register a remix of a demo IP, then reads back and narrates the on-chain lineage.

This repo is the visible demo on top of that server — "Module 1, layer 2": the MCP server is the reusable on-chain toolbox, and this agent is the user-facing application that drives it autonomously from a natural-language goal.

## How it works

1. **One-time fixture (`npm run seed`).** A small, idempotent provisioning step uses the Story [`core-sdk`](https://www.npmjs.com/package/@story-protocol/core-sdk) directly to create the base on-chain state the demo needs:
   - a **parent IP**,
   - an **SPG NFT collection**, and
   - **commercial-remix license terms**.

   These are deliberately the base operations that the MCP server does **not** expose — the server focuses on graph operations (derivatives + lineage reads), so the demo bootstraps its own parent. The result is written to `fixtures.json` (gitignored). Running it again is a no-op if `fixtures.json` already exists for the current network.

2. **The agent runs autonomously.** Given a goal like *"Create a remix derivative of our demo IP and show me its lineage,"* the agent calls the MCP server's tools on its own:
   - `register_ip_and_make_derivative` — mints a derivative of the fixture parent and returns its `ipId` + `txHash`,
   - `get_parent_ips` / `get_ancestors` — read the lineage back from chain so the agent can confirm and narrate the result.

   The agent is instructed never to claim success without a `txHash` and a confirming read.

## Prerequisites

Build the sibling MCP server first:

```bash
cd ../story-ip-graph-mcp && npm install && npm run build
```

This produces `../story-ip-graph-mcp/dist/server.js`, which both the agent and the deterministic test launch over stdio.

You also need:
- Node.js 20+,
- an Anthropic API key,
- a **testnet** wallet private key funded with aeneid test tokens.

## Setup

Run these in order from the repo root:

1. **Install dependencies.**
   ```bash
   npm install
   ```
   If this fails on an ElizaOS transitive postinstall, use:
   ```bash
   npm install --ignore-scripts
   ```

2. **Create your `.env`.**
   ```bash
   cp .env.example .env
   ```
   Fill in `ANTHROPIC_API_KEY` and a funded testnet `WALLET_PRIVATE_KEY`. Leave `STORY_NETWORK=aeneid`.

3. **Provision fixtures.**
   ```bash
   npm run seed
   ```
   Idempotent; provisions the parent IP + SPG collection + commercial-remix terms and writes `fixtures.json`. Your `.env` is auto-loaded by this script (via dotenv), so just `npm run seed` works after filling `.env` — no manual `export` needed.

4. **Render the character.**
   ```bash
   npm run build:character
   ```
   Renders `ip-licensor.character.json` (gitignored) — the ElizaOS character file with the fixture IDs and MCP server path baked in, plus the testnet key injected for the server. Like `seed`, this script auto-loads `.env` (via dotenv), so no manual `export` is needed.

5. **Start the agent.**
   ```bash
   npm run start:agent
   ```
   Then type a goal, e.g. *"Create a remix derivative of our demo IP and show me its lineage."*

## Deterministic test (no LLM)

A gated integration test proves the **fixture → server → derivative** path on-chain without involving the agent or an LLM. It is skipped by default and only runs when explicitly enabled:

```bash
RUN_AENEID_IT=1 STORY_NETWORK=aeneid WALLET_PRIVATE_KEY=0x<key> npx vitest run test/integration/derivative.aeneid.test.ts
```

It connects directly to the MCP server over stdio, calls `register_ip_and_make_derivative` against the fixture parent, and asserts that `get_parent_ips` reports the fixture parent in the new derivative's lineage. Requires `npm run seed` to have been run first.

The rest of the suite (config, fixture store, character builder) is pure unit tests and runs with `npx vitest run`.

## Security

- **Testnet only.** Use a throwaway aeneid key. Never use a mainnet or otherwise valuable key.
- The key lives only in your `.env` and in the gitignored `ip-licensor.character.json` — neither is committed (see `.gitignore`).
- The `story-ip-graph-mcp` server redacts the private key from any error output, and this repo's `redactKey` helper does the same for local logging.

## Demo transcript

<!-- TODO: add a recorded agent run (the natural-language goal, the agent's tool calls, and its narrated lineage summary) plus an aeneid explorer transaction link for the derivative registration, after the live agent run. -->

_Placeholder — a recorded run and an aeneid explorer tx link will be added here after the live agent run._

## Powered by

Built on top of [`story-ip-graph-mcp`](../story-ip-graph-mcp), which provides the on-chain derivative + lineage MCP tools this agent drives.

## License

MIT.
