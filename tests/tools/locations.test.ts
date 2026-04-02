import { describe, it, expect } from "vitest";
import { locationsModule } from "../../src/tools/locations/index.js";

describe("locations tools", () => {
  it("has 3 tools registered", () => {
    expect(locationsModule.tools).toHaveLength(3);
    expect(locationsModule.tools.map((t) => t.name)).toEqual(["list-locations", "get-location", "list-location-inventory"]);
  });
});
