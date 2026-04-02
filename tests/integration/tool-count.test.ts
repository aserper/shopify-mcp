import { describe, it, expect } from "vitest";
import { getAllTools } from "../../src/tools/index.js";

// Import all domains to trigger registration
import "../../src/tools/shop/index.js";
import "../../src/tools/products/index.js";
import "../../src/tools/orders/index.js";
import "../../src/tools/customers/index.js";
import "../../src/tools/inventory/index.js";
import "../../src/tools/collections/index.js";
import "../../src/tools/discounts/index.js";
import "../../src/tools/draft-orders/index.js";
import "../../src/tools/analytics/index.js";
import "../../src/tools/marketing/index.js";
import "../../src/tools/metafields/index.js";
import "../../src/tools/locations/index.js";
import "../../src/tools/fulfillment/index.js";

describe("tool registry", () => {
  it("has all 75 tools registered", () => {
    const tools = getAllTools();
    expect(tools.length).toBe(75);
  });

  it("has no duplicate tool names", () => {
    const tools = getAllTools();
    const names = tools.map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("every tool has a description", () => {
    const tools = getAllTools();
    for (const tool of tools) {
      expect(tool.description.length).toBeGreaterThan(10);
    }
  });
});
