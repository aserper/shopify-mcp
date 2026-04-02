// tests/tools/discounts.test.ts
import { describe, it, expect, vi } from "vitest";
import { discountsModule } from "../../src/tools/discounts/index.js";
import type { ShopifyClient } from "../../src/client/graphql.js";

function mockClient(data: unknown): ShopifyClient {
  return { query: vi.fn().mockResolvedValue({ data }) } as unknown as ShopifyClient;
}

describe("discounts tools", () => {
  it("has 6 tools registered", () => {
    expect(discountsModule.tools).toHaveLength(6);
  });

  describe("list-discount-codes", () => {
    it("returns discount codes", async () => {
      const client = mockClient({
        codeDiscountNodes: {
          edges: [{ node: { id: "gid://shopify/DiscountCodeNode/1", codeDiscount: { title: "SUMMER20", codes: { edges: [{ node: { code: "SUMMER20" } }] }, status: "ACTIVE", startsAt: "2026-01-01" } } }],
          pageInfo: { hasNextPage: false, hasPreviousPage: false, endCursor: null, startCursor: null },
        },
      });
      const tool = discountsModule.tools.find((t) => t.name === "list-discount-codes")!;
      const result = await tool.handler(client, {});
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.items[0].title).toBe("SUMMER20");
    });
  });
});
