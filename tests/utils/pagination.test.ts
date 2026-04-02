import { describe, it, expect } from "vitest";
import { buildPaginationArgs, formatPageInfo } from "../../src/utils/pagination.js";

describe("buildPaginationArgs", () => {
  it("returns default first=50 when no args given", () => {
    expect(buildPaginationArgs({})).toEqual({ first: 50 });
  });
  it("uses custom first value", () => {
    expect(buildPaginationArgs({ first: 10 })).toEqual({ first: 10 });
  });
  it("includes after cursor when provided", () => {
    expect(buildPaginationArgs({ first: 10, after: "cursor123" })).toEqual({ first: 10, after: "cursor123" });
  });
});

describe("formatPageInfo", () => {
  it("formats page info for MCP response", () => {
    expect(formatPageInfo({ hasNextPage: true, hasPreviousPage: false, endCursor: "abc123", startCursor: "xyz789" }))
      .toEqual({ hasNextPage: true, endCursor: "abc123" });
  });
  it("returns null endCursor when no next page", () => {
    expect(formatPageInfo({ hasNextPage: false, hasPreviousPage: false, endCursor: "abc123", startCursor: "xyz789" }))
      .toEqual({ hasNextPage: false, endCursor: null });
  });
});
