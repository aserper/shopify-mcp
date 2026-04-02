import { describe, it, expect, vi } from "vitest";
import { analyticsModule } from "../../src/tools/analytics/index.js";
import type { ShopifyClient } from "../../src/client/graphql.js";

function mockClient(data: unknown): ShopifyClient {
  return { query: vi.fn().mockResolvedValue({ data }) } as unknown as ShopifyClient;
}

describe("analytics tools", () => {
  it("has 5 tools registered", () => {
    expect(analyticsModule.tools).toHaveLength(5);
  });

  describe("get-sales-report", () => {
    it("returns sales data", async () => {
      const client = mockClient({
        shopifyqlQuery: {
          __typename: "TableResponse",
          tableData: {
            columns: [{ name: "day", dataType: "date" }, { name: "total_sales", dataType: "money" }],
            rowData: [["2026-01-01", "1000.00"], ["2026-01-02", "1500.00"]],
          },
        },
      });
      const tool = analyticsModule.tools.find((t) => t.name === "get-sales-report")!;
      const result = await tool.handler(client, { fromDate: "2026-01-01", toDate: "2026-01-02" });
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.tableData.rowData).toHaveLength(2);
    });
  });
});
