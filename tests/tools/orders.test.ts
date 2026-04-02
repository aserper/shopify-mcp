// tests/tools/orders.test.ts
import { describe, it, expect, vi } from "vitest";
import { ordersModule } from "../../src/tools/orders/index.js";
import type { ShopifyClient } from "../../src/client/graphql.js";

function mockClient(data: unknown): ShopifyClient {
  return { query: vi.fn().mockResolvedValue({ data }) } as unknown as ShopifyClient;
}

describe("orders tools", () => {
  it("has 11 tools registered", () => {
    expect(ordersModule.tools).toHaveLength(11);
    expect(ordersModule.tools.map((t) => t.name)).toEqual([
      "list-orders", "get-order", "cancel-order", "close-order", "reopen-order",
      "update-tracking", "create-refund", "calculate-refund",
      "list-order-risks", "add-order-note", "list-order-transactions",
    ]);
  });

  describe("list-orders", () => {
    it("returns paginated orders", async () => {
      const client = mockClient({
        orders: {
          edges: [{
            node: {
              id: "gid://shopify/Order/1", name: "#1001", createdAt: "2026-01-01",
              displayFinancialStatus: "PAID", displayFulfillmentStatus: "UNFULFILLED",
              totalPriceSet: { shopMoney: { amount: "100.00", currencyCode: "USD" } },
              customer: { id: "gid://shopify/Customer/1", displayName: "John Doe", email: "john@test.com" },
            },
          }],
          pageInfo: { hasNextPage: false, hasPreviousPage: false, endCursor: null, startCursor: null },
        },
      });

      const tool = ordersModule.tools.find((t) => t.name === "list-orders")!;
      const result = await tool.handler(client, {});
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.items[0].name).toBe("#1001");
    });
  });

  describe("get-order", () => {
    it("returns full order details", async () => {
      const client = mockClient({
        order: {
          id: "gid://shopify/Order/1", name: "#1001", email: "john@test.com",
          createdAt: "2026-01-01", updatedAt: "2026-01-02",
          cancelledAt: null, closedAt: null,
          displayFinancialStatus: "PAID", displayFulfillmentStatus: "UNFULFILLED",
          totalPriceSet: { shopMoney: { amount: "100.00", currencyCode: "USD" } },
          subtotalPriceSet: { shopMoney: { amount: "90.00", currencyCode: "USD" } },
          totalTaxSet: { shopMoney: { amount: "10.00", currencyCode: "USD" } },
          totalShippingPriceSet: { shopMoney: { amount: "0.00", currencyCode: "USD" } },
          note: null, tags: [],
          lineItems: { edges: [] },
          customer: { id: "gid://shopify/Customer/1", displayName: "John", email: "john@test.com" },
          shippingAddress: null, billingAddress: null,
          fulfillments: [],
        },
      });

      const tool = ordersModule.tools.find((t) => t.name === "get-order")!;
      const result = await tool.handler(client, { id: "gid://shopify/Order/1" });
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.name).toBe("#1001");
      expect(parsed.displayFinancialStatus).toBe("PAID");
    });
  });

  describe("cancel-order", () => {
    it("cancels an order", async () => {
      const client = mockClient({
        orderCancel: {
          order: { id: "gid://shopify/Order/1", cancelledAt: "2026-01-03" },
          userErrors: [],
        },
      });

      const tool = ordersModule.tools.find((t) => t.name === "cancel-order")!;
      const result = await tool.handler(client, { id: "gid://shopify/Order/1", reason: "CUSTOMER" });
      expect(result.isError).toBeUndefined();
    });
  });
});
