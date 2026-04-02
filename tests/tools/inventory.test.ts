import { describe, it, expect, vi } from "vitest";
import { inventoryModule } from "../../src/tools/inventory/index.js";
import type { ShopifyClient } from "../../src/client/graphql.js";

function mockClient(data: unknown): ShopifyClient {
  return { query: vi.fn().mockResolvedValue({ data }) } as unknown as ShopifyClient;
}

describe("inventory tools", () => {
  it("has 5 tools registered", () => {
    expect(inventoryModule.tools).toHaveLength(5);
  });

  describe("list-inventory-levels", () => {
    it("returns inventory levels", async () => {
      const client = mockClient({
        inventoryItems: {
          edges: [{
            node: {
              id: "gid://shopify/InventoryItem/1",
              sku: "TSHIRT-L-BLUE",
              inventoryLevels: {
                edges: [{
                  node: { id: "gid://shopify/InventoryLevel/1", quantities: [{ name: "available", quantity: 42 }], location: { id: "gid://shopify/Location/1", name: "Main Warehouse" } },
                }],
              },
            },
          }],
          pageInfo: { hasNextPage: false, hasPreviousPage: false, endCursor: null, startCursor: null },
        },
      });

      const tool = inventoryModule.tools.find((t) => t.name === "list-inventory-levels")!;
      const result = await tool.handler(client, {});
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.items).toHaveLength(1);
    });
  });

  describe("set-inventory", () => {
    it("sets inventory quantity", async () => {
      const client = mockClient({
        inventorySetQuantities: {
          inventoryAdjustmentGroup: { reason: "correction" },
          userErrors: [],
        },
      });

      const tool = inventoryModule.tools.find((t) => t.name === "set-inventory")!;
      const result = await tool.handler(client, {
        inventoryItemId: "gid://shopify/InventoryItem/1",
        locationId: "gid://shopify/Location/1",
        quantity: 100,
      });
      expect(result.isError).toBeUndefined();
    });
  });
});
