import { describe, it, expect, vi, beforeEach } from "vitest";
import { ShopifyClient } from "../../src/client/graphql.js";

describe("ShopifyClient", () => {
  let client: ShopifyClient;
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockFetch = vi.fn();
    vi.stubGlobal("fetch", mockFetch);
    client = new ShopifyClient({ storeDomain: "test.myshopify.com", accessToken: "shpat_test", apiVersion: "2026-01" });
  });

  it("sends GraphQL request with correct headers", async () => {
    mockFetch.mockResolvedValue({ ok: true, json: () => Promise.resolve({ data: { shop: { name: "Test" } } }) });
    await client.query("{ shop { name } }");
    expect(mockFetch).toHaveBeenCalledWith("https://test.myshopify.com/admin/api/2026-01/graphql.json", expect.objectContaining({
      method: "POST", headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": "shpat_test" },
    }));
  });

  it("returns parsed data on success", async () => {
    mockFetch.mockResolvedValue({ ok: true, json: () => Promise.resolve({
      data: { shop: { name: "Test Store" } },
      extensions: { cost: { requestedQueryCost: 1, actualQueryCost: 1, throttleStatus: { maximumAvailable: 2000, currentlyAvailable: 1999, restoreRate: 100 } } },
    }) });
    const result = await client.query<{ shop: { name: string } }>("{ shop { name } }");
    expect(result.data?.shop.name).toBe("Test Store");
  });

  it("includes variables in request body", async () => {
    mockFetch.mockResolvedValue({ ok: true, json: () => Promise.resolve({ data: { product: { id: "1" } } }) });
    await client.query("query ($id: ID!) { product(id: $id) { id } }", { id: "gid://shopify/Product/1" });
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.variables).toEqual({ id: "gid://shopify/Product/1" });
  });

  it("throws on HTTP error", async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 401, text: () => Promise.resolve("Unauthorized") });
    await expect(client.query("{ shop { name } }")).rejects.toThrow("Shopify API error (401)");
  });
});
