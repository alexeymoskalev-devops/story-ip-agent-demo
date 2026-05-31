import { zeroAddress } from "viem";
import { StoryClient, PILFlavor } from "@story-protocol/core-sdk";
import { ADDRESSES } from "./config.js";
import type { Fixtures } from "./fixtureStore.js";

// Provision a parent IP + SPG collection + commercial-remix terms. These are
// the base ops our MCP server intentionally does NOT expose (hub territory),
// so the fixture uses the core-sdk directly.
export async function provisionFixtures(
  story: StoryClient,
  network: "aeneid" | "mainnet",
): Promise<Fixtures> {
  // NOTE (v1): no partial-progress persistence. If createNFTCollection succeeds
  // but the parent registration reverts, a rerun creates a NEW collection
  // (harmless on testnet). Acceptable for the demo.
  const collection = await story.nftClient.createNFTCollection({
    name: "Story IP Agent Demo",
    symbol: "SIAD",
    isPublicMinting: true,
    mintOpen: true,
    mintFeeRecipient: zeroAddress,
    contractURI: "",
  });
  const spgNftContract = collection.spgNftContract;
  if (!spgNftContract) throw new Error("createNFTCollection returned no spgNftContract");

  const terms = PILFlavor.commercialRemix({
    defaultMintingFee: 0n,
    commercialRevShare: 10,
    currency: ADDRESSES.WIP,
    royaltyPolicy: ADDRESSES.ROYALTY_POLICY_LAP,
  });

  const parent = await story.ipAsset.mintAndRegisterIpAssetWithPilTerms({
    spgNftContract,
    licenseTermsData: [{ terms }],
  });

  if (!parent.ipId) throw new Error("mintAndRegisterIpAssetWithPilTerms returned no ipId");
  const licenseTermsId = parent.licenseTermsIds?.[0];
  if (licenseTermsId == null) throw new Error("no licenseTermsId returned");

  return {
    collection: spgNftContract,
    parentIp: parent.ipId,
    licenseTermsId: licenseTermsId.toString(),
    network,
  };
}
