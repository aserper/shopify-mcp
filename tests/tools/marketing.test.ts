import { describe, it, expect, vi } from "vitest";
import { marketingModule } from "../../src/tools/marketing/index.js";

describe("marketing tools", () => {
  it("has 3 tools registered", () => {
    expect(marketingModule.tools).toHaveLength(3);
    expect(marketingModule.tools.map((t) => t.name)).toEqual(["list-marketing-events", "create-marketing-event", "get-marketing-activity"]);
  });
});
