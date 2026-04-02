import { describe, it, expect, vi, beforeEach } from "vitest";
import { resolveAuth } from "../../src/auth/index.js";

describe("resolveAuth", () => {
  beforeEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("returns static token when SHOPIFY_ACCESS_TOKEN is set", async () => {
    vi.stubEnv("SHOPIFY_STORE_DOMAIN", "test.myshopify.com");
    vi.stubEnv("SHOPIFY_ACCESS_TOKEN", "shpat_test123");
    const config = await resolveAuth();
    expect(config.storeDomain).toBe("test.myshopify.com");
    expect(config.accessToken).toBe("shpat_test123");
  });

  it("throws when no auth credentials provided", async () => {
    vi.stubEnv("SHOPIFY_STORE_DOMAIN", "test.myshopify.com");
    vi.stubEnv("SHOPIFY_ACCESS_TOKEN", "");
    vi.stubEnv("SHOPIFY_CLIENT_ID", "");
    await expect(resolveAuth()).rejects.toThrow("Either SHOPIFY_ACCESS_TOKEN or both SHOPIFY_CLIENT_ID and SHOPIFY_CLIENT_SECRET must be set");
  });

  it("throws when store domain is missing", async () => {
    vi.stubEnv("SHOPIFY_STORE_DOMAIN", "");
    vi.stubEnv("SHOPIFY_ACCESS_TOKEN", "shpat_test123");
    await expect(resolveAuth()).rejects.toThrow("SHOPIFY_STORE_DOMAIN is required");
  });

  it("returns OAuth config when client credentials are set", async () => {
    vi.stubEnv("SHOPIFY_STORE_DOMAIN", "test.myshopify.com");
    vi.stubEnv("SHOPIFY_ACCESS_TOKEN", "");
    vi.stubEnv("SHOPIFY_CLIENT_ID", "client123");
    vi.stubEnv("SHOPIFY_CLIENT_SECRET", "secret456");
    const mockFetch = vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({ access_token: "shpat_oauth_token" }) });
    vi.stubGlobal("fetch", mockFetch);
    const config = await resolveAuth();
    expect(config.storeDomain).toBe("test.myshopify.com");
    expect(config.accessToken).toBe("shpat_oauth_token");
    expect(mockFetch).toHaveBeenCalledWith("https://test.myshopify.com/admin/oauth/access_token", expect.objectContaining({ method: "POST" }));
  });
});
