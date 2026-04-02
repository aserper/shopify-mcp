import type { ShopifyConfig } from "../types/index.js";
import { resolveTokenAuth } from "./token.js";
import { resolveOAuthAuth } from "./oauth.js";

export async function resolveAuth(): Promise<ShopifyConfig> {
  const storeDomain = process.env.SHOPIFY_STORE_DOMAIN;
  if (!storeDomain) { throw new Error("SHOPIFY_STORE_DOMAIN is required"); }
  const accessToken = process.env.SHOPIFY_ACCESS_TOKEN;
  if (accessToken) { return resolveTokenAuth(); }
  const clientId = process.env.SHOPIFY_CLIENT_ID;
  const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;
  if (clientId && clientSecret) { return resolveOAuthAuth(); }
  throw new Error("Either SHOPIFY_ACCESS_TOKEN or both SHOPIFY_CLIENT_ID and SHOPIFY_CLIENT_SECRET must be set");
}
