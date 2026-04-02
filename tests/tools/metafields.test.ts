import { describe, it, expect, vi } from "vitest";
import { metafieldsModule } from "../../src/tools/metafields/index.js";
import type { ShopifyClient } from "../../src/client/graphql.js";

function mockClient(data: unknown): ShopifyClient {
  return { query: vi.fn().mockResolvedValue({ data }) } as unknown as ShopifyClient;
}

describe("metafields tools", () => {
  it("has 4 tools registered", () => {
    expect(metafieldsModule.tools).toHaveLength(4);
  });

  describe("set-metafield", () => {
    it("sets a metafield", async () => {
      const client = mockClient({ metafieldsSet: { metafields: [{ id: "gid://shopify/Metafield/1", namespace: "custom", key: "color", value: "blue", type: "single_line_text_field" }], userErrors: [] } });
      const tool = metafieldsModule.tools.find((t) => t.name === "set-metafield")!;
      const result = await tool.handler(client, { ownerId: "gid://shopify/Product/1", namespace: "custom", key: "color", type: "single_line_text_field", value: "blue" });
      expect(result.isError).toBeUndefined();
    });
  });
});
