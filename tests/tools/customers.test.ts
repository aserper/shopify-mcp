// tests/tools/customers.test.ts
import { describe, it, expect, vi } from "vitest";
import { customersModule } from "../../src/tools/customers/index.js";
import type { ShopifyClient } from "../../src/client/graphql.js";

function mockClient(data: unknown): ShopifyClient {
  return { query: vi.fn().mockResolvedValue({ data }) } as unknown as ShopifyClient;
}

describe("customers tools", () => {
  it("has 8 tools registered", () => {
    expect(customersModule.tools).toHaveLength(8);
  });

  describe("list-customers", () => {
    it("returns paginated customers", async () => {
      const client = mockClient({
        customers: {
          edges: [{
            node: {
              id: "gid://shopify/Customer/1", displayName: "John Doe",
              email: "john@test.com", state: "ENABLED", createdAt: "2026-01-01",
              ordersCount: "5", totalSpentV2: { amount: "500.00", currencyCode: "USD" },
            },
          }],
          pageInfo: { hasNextPage: false, hasPreviousPage: false, endCursor: null, startCursor: null },
        },
      });

      const tool = customersModule.tools.find((t) => t.name === "list-customers")!;
      const result = await tool.handler(client, {});
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.items[0].displayName).toBe("John Doe");
    });
  });

  describe("create-customer", () => {
    it("creates a customer", async () => {
      const client = mockClient({
        customerCreate: {
          customer: { id: "gid://shopify/Customer/2", displayName: "Jane Smith" },
          userErrors: [],
        },
      });

      const tool = customersModule.tools.find((t) => t.name === "create-customer")!;
      const result = await tool.handler(client, { email: "jane@test.com", firstName: "Jane", lastName: "Smith" });
      expect(result.isError).toBeUndefined();
    });
  });
});
