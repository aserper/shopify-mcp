import { describe, it, expect, vi } from "vitest";
import { fulfillmentModule } from "../../src/tools/fulfillment/index.js";
import type { ShopifyClient } from "../../src/client/graphql.js";

function mockClient(data: unknown): ShopifyClient {
  return { query: vi.fn().mockResolvedValue({ data }) } as unknown as ShopifyClient;
}

describe("fulfillment tools", () => {
  it("has 4 tools registered", () => {
    expect(fulfillmentModule.tools).toHaveLength(4);
  });

  describe("create-fulfillment", () => {
    it("creates a fulfillment", async () => {
      const client = mockClient({
        fulfillmentCreate: {
          fulfillment: { id: "gid://shopify/Fulfillment/1", status: "SUCCESS", trackingInfo: { number: "1Z999", url: null, company: "UPS" }, createdAt: "2026-01-01" },
          userErrors: [],
        },
      });
      const tool = fulfillmentModule.tools.find((t) => t.name === "create-fulfillment")!;
      const result = await tool.handler(client, { fulfillmentOrderId: "gid://shopify/FulfillmentOrder/1", trackingNumber: "1Z999", trackingCompany: "UPS" });
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.fulfillment.status).toBe("SUCCESS");
    });
  });
});
