import { describe, it, expect, vi } from "vitest";
import { collectionsModule } from "../../src/tools/collections/index.js";
import type { ShopifyClient } from "../../src/client/graphql.js";

function mockClient(data: unknown): ShopifyClient {
  return { query: vi.fn().mockResolvedValue({ data }) } as unknown as ShopifyClient;
}

describe("collections tools", () => {
  it("has 5 tools registered", () => {
    expect(collectionsModule.tools).toHaveLength(5);
  });

  describe("list-collections", () => {
    it("returns paginated collections", async () => {
      const client = mockClient({
        collections: {
          edges: [{ node: { id: "gid://shopify/Collection/1", title: "Summer Sale", handle: "summer-sale", productsCount: { count: 12 }, updatedAt: "2026-01-01" } }],
          pageInfo: { hasNextPage: false, hasPreviousPage: false, endCursor: null, startCursor: null },
        },
      });
      const tool = collectionsModule.tools.find((t) => t.name === "list-collections")!;
      const result = await tool.handler(client, {});
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.items[0].title).toBe("Summer Sale");
    });
  });

  describe("create-collection", () => {
    it("creates a collection", async () => {
      const client = mockClient({
        collectionCreate: {
          collection: { id: "gid://shopify/Collection/2", title: "Winter" },
          userErrors: [],
        },
      });
      const tool = collectionsModule.tools.find((t) => t.name === "create-collection")!;
      const result = await tool.handler(client, { title: "Winter" });
      expect(result.isError).toBeUndefined();
    });
  });
});
