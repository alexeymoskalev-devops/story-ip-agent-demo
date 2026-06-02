# story-ip-agent-demo

An autonomous [ElizaOS](https://github.com/elizaOS/eliza) agent that licenses **derivative IP** on the Story Protocol **aeneid** testnet. The agent calls the [`story-ip-graph-mcp`](https://github.com/alexeymoskalev-devops/story-ip-graph-mcp) server (via [`@elizaos/plugin-mcp`](https://www.npmjs.com/package/@elizaos/plugin-mcp)) to register a remix of a demo IP, then reads back and narrates the on-chain lineage.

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

## Demo transcript (verified on aeneid)

A live autonomous run. **Goal given to the agent:** *"Create a remix derivative of our demo IP and show me its lineage."* With no further instruction, the agent selected the `register_ip_and_make_derivative` tool, chose the parameters itself, wrote the derivative on-chain, and read the lineage back.

The agent's own logged reasoning:

> *"The user wants to create a derivative/remix of the demo IP. …use `register_ip_and_make_derivative` with spgNftContract=0xacaD37bF…, parentIpIds=[0x9A90F1C5…1f65], and licenseTermsIds=[1894]. This tool mints an NFT, registers it as an IP, and links it as a derivative in one transaction."*

Result, confirmed on-chain:

| | |
| --- | --- |
| New (child) IP | `0x5efBB7999B859eDF0Ff95483E7176c3F8699D7d0` |
| Transaction | [`0x46a0fdd1…435c`](https://aeneid.storyscan.xyz/tx/0x46a0fdd1ef6bebc1a5eaadae97111408b4b3ebda96d89a26217c32205006435c) — status `0x1`, block `19020034` |
| Parent IP | `0x9A90F1C5d4875181747C3585f01b5c065bea1f65` |
| License terms | `1894` (commercial-remix PIL) |

The agent then narrated the lineage back: *"Derivative IP Successfully Registered! … Direct parent: 0x9A90F1C5…1f65 ✓ … linked under license terms ID 1894 (commercial remix)."* The deterministic test below exercises the same on-chain path without an LLM.

## Powered by

Built on top of [`story-ip-graph-mcp`](https://github.com/alexeymoskalev-devops/story-ip-graph-mcp), which provides the on-chain derivative + lineage MCP tools this agent drives.

## Part of a 4-repo Story Protocol contribution

Built for the Story "AI × IP" direction, in two independent tracks:

**Track A — agents**
- [story-ip-graph-mcp](https://github.com/alexeymoskalev-devops/story-ip-graph-mcp) — MCP server: derivative/remix registration + IP-graph lineage reads
- **story-ip-agent-demo** — autonomous ElizaOS agent that drives the MCP server — *this repo*

**Track B — data**
- [story-subgraph](https://github.com/alexeymoskalev-devops/story-subgraph) — open-source The Graph subgraph indexing live Story Protocol
- [story-ip-explorer](https://github.com/alexeymoskalev-devops/story-ip-explorer) — Next.js dashboard + lineage explorer over the subgraph

## License

MIT.
