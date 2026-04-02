import { describe, it, expect, vi } from "vitest";
import { draftOrdersModule } from "../../src/tools/draft-orders/index.js";
import type { ShopifyClient } from "../../src/client/graphql.js";

function mockClient(data: unknown): ShopifyClient {
  return { query: vi.fn().mockResolvedValue({ data }) } as unknown as ShopifyClient;
}

describe("draft-orders tools", () => {
  it("has 5 tools registered", () => {
    expect(draftOrdersModule.tools).toHaveLength(5);
  });

  describe("list-draft-orders", () => {
    it("returns paginated draft orders", async () => {
      const client = mockClient({
        draftOrders: {
          edges: [{ node: { id: "gid://shopify/DraftOrder/1", name: "#D1", status: "OPEN", createdAt: "2026-01-01", totalPriceSet: { shopMoney: { amount: "50.00", currencyCode: "USD" } } } }],
          pageInfo: { hasNextPage: false, hasPreviousPage: false, endCursor: null, startCursor: null },
        },
      });
      const tool = draftOrdersModule.tools.find((t) => t.name === "list-draft-orders")!;
      const result = await tool.handler(client, {});
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.items[0].name).toBe("#D1");
    });
  });

  describe("complete-draft-order", () => {
    it("completes a draft order", async () => {
      const client = mockClient({
        draftOrderComplete: { draftOrder: { id: "gid://shopify/DraftOrder/1", order: { id: "gid://shopify/Order/1" } }, userErrors: [] },
      });
      const tool = draftOrdersModule.tools.find((t) => t.name === "complete-draft-order")!;
      const result = await tool.handler(client, { id: "gid://shopify/DraftOrder/1" });
      expect(result.isError).toBeUndefined();
    });
  });
});
