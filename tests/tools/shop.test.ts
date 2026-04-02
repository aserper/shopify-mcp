import { describe, it, expect, vi } from "vitest";
import { shopModule } from "../../src/tools/shop/index.js";
import type { ShopifyClient } from "../../src/client/graphql.js";

function mockClient(data: unknown): ShopifyClient {
  return { query: vi.fn().mockResolvedValue({ data }) } as unknown as ShopifyClient;
}

describe("shop tools", () => {
  it("has 4 tools registered", () => {
    expect(shopModule.tools).toHaveLength(4);
    expect(shopModule.tools.map((t) => t.name)).toEqual(["get-shop-info", "list-shop-policies", "list-payment-settings", "list-currencies"]);
  });

  describe("get-shop-info", () => {
    it("returns shop details", async () => {
      const client = mockClient({
        shop: { name: "My Store", email: "owner@test.com", myshopifyDomain: "my-store.myshopify.com",
          plan: { displayName: "Basic" }, primaryDomain: { url: "https://my-store.com" },
          contactEmail: "contact@test.com", billingAddress: { city: "Ottawa", country: "Canada" },
          timezoneAbbreviation: "EST", currencyCode: "CAD", weightUnit: "KILOGRAMS" },
      });
      const tool = shopModule.tools.find((t) => t.name === "get-shop-info")!;
      const result = await tool.handler(client, {});
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.name).toBe("My Store");
      expect(parsed.plan).toBe("Basic");
    });
  });

  describe("list-shop-policies", () => {
    it("returns shop policies", async () => {
      const client = mockClient({
        shop: { shopPolicies: [
          { type: "REFUND_POLICY", title: "Refund Policy", body: "Full refund within 30 days", url: "https://..." },
          { type: "PRIVACY_POLICY", title: "Privacy Policy", body: "We respect privacy", url: "https://..." },
        ] },
      });
      const tool = shopModule.tools.find((t) => t.name === "list-shop-policies")!;
      const result = await tool.handler(client, {});
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed).toHaveLength(2);
      expect(parsed[0].type).toBe("REFUND_POLICY");
    });
  });

  describe("list-payment-settings", () => {
    it("returns payment settings", async () => {
      const client = mockClient({
        shop: { paymentSettings: { supportedDigitalWallets: ["APPLE_PAY", "GOOGLE_PAY"], acceptedCardBrands: ["VISA", "MASTERCARD"] } },
      });
      const tool = shopModule.tools.find((t) => t.name === "list-payment-settings")!;
      const result = await tool.handler(client, {});
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.supportedDigitalWallets).toContain("APPLE_PAY");
    });
  });

  describe("list-currencies", () => {
    it("returns enabled currencies", async () => {
      const client = mockClient({
        shop: { currencySettings: { edges: [
          { node: { currencyCode: "USD", currencyName: "US Dollar", enabled: true, rateUpdatedAt: "2026-01-01" } },
          { node: { currencyCode: "EUR", currencyName: "Euro", enabled: true, rateUpdatedAt: "2026-01-01" } },
        ] } },
      });
      const tool = shopModule.tools.find((t) => t.name === "list-currencies")!;
      const result = await tool.handler(client, {});
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed).toHaveLength(2);
      expect(parsed[0].currencyCode).toBe("USD");
    });
  });
});
