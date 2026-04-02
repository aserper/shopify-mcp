import { describe, it, expect, vi } from "vitest";
import { productsModule } from "../../src/tools/products/index.js";
import type { ShopifyClient } from "../../src/client/graphql.js";

function mockClient(data: unknown): ShopifyClient {
  return { query: vi.fn().mockResolvedValue({ data }) } as unknown as ShopifyClient;
}

function mockMutationClient(mutationKey: string, result: Record<string, unknown>): ShopifyClient {
  return {
    query: vi.fn().mockResolvedValue({ data: { [mutationKey]: { ...result, userErrors: [] } } }),
  } as unknown as ShopifyClient;
}

describe("products tools", () => {
  it("has 12 tools registered", () => {
    expect(productsModule.tools).toHaveLength(12);
  });

  describe("list-products", () => {
    it("returns paginated products", async () => {
      const client = mockClient({
        products: {
          edges: [
            { node: { id: "gid://shopify/Product/1", title: "T-Shirt", handle: "t-shirt", status: "ACTIVE", vendor: "TestVendor", productType: "Apparel", tags: ["summer"], createdAt: "2026-01-01", updatedAt: "2026-01-02", totalInventory: 100, totalVariants: { count: 3 } } },
          ],
          pageInfo: { hasNextPage: false, hasPreviousPage: false, endCursor: null, startCursor: null },
        },
      });

      const tool = productsModule.tools.find((t) => t.name === "list-products")!;
      const result = await tool.handler(client, {});
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.items).toHaveLength(1);
      expect(parsed.items[0].title).toBe("T-Shirt");
    });
  });

  describe("get-product", () => {
    it("returns product details by ID", async () => {
      const client = mockClient({
        product: {
          id: "gid://shopify/Product/1",
          title: "T-Shirt",
          handle: "t-shirt",
          descriptionHtml: "<p>Nice shirt</p>",
          status: "ACTIVE",
          vendor: "TestVendor",
          productType: "Apparel",
          tags: ["summer"],
          createdAt: "2026-01-01",
          updatedAt: "2026-01-02",
          variants: { edges: [], pageInfo: { hasNextPage: false, hasPreviousPage: false, endCursor: null, startCursor: null } },
          images: { edges: [], pageInfo: { hasNextPage: false, hasPreviousPage: false, endCursor: null, startCursor: null } },
        },
      });

      const tool = productsModule.tools.find((t) => t.name === "get-product")!;
      const result = await tool.handler(client, { id: "gid://shopify/Product/1" });
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.title).toBe("T-Shirt");
    });
  });

  describe("create-product", () => {
    it("creates a product", async () => {
      const client = mockMutationClient("productCreate", {
        product: { id: "gid://shopify/Product/2", title: "New Product" },
      });

      const tool = productsModule.tools.find((t) => t.name === "create-product")!;
      const result = await tool.handler(client, { title: "New Product" });
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.product.title).toBe("New Product");
    });
  });

  describe("update-product", () => {
    it("updates a product", async () => {
      const client = mockMutationClient("productUpdate", {
        product: { id: "gid://shopify/Product/1", title: "Updated Title" },
      });

      const tool = productsModule.tools.find((t) => t.name === "update-product")!;
      const result = await tool.handler(client, { id: "gid://shopify/Product/1", title: "Updated Title" });
      expect(result.isError).toBeUndefined();
    });
  });

  describe("delete-product", () => {
    it("deletes a product", async () => {
      const client = mockMutationClient("productDelete", { deletedProductId: "gid://shopify/Product/1" });

      const tool = productsModule.tools.find((t) => t.name === "delete-product")!;
      const result = await tool.handler(client, { id: "gid://shopify/Product/1" });
      expect(result.isError).toBeUndefined();
    });
  });

  describe("search-products", () => {
    it("searches products by query string", async () => {
      const client = mockClient({
        products: {
          edges: [{ node: { id: "gid://shopify/Product/1", title: "Blue T-Shirt", handle: "blue-t-shirt", status: "ACTIVE", vendor: "V", productType: "Apparel", tags: [], createdAt: "2026-01-01", updatedAt: "2026-01-02", totalInventory: 10, totalVariants: { count: 1 } } }],
          pageInfo: { hasNextPage: false, hasPreviousPage: false, endCursor: null, startCursor: null },
        },
      });

      const tool = productsModule.tools.find((t) => t.name === "search-products")!;
      const result = await tool.handler(client, { query: "blue" });
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.items[0].title).toBe("Blue T-Shirt");
    });
  });
});
