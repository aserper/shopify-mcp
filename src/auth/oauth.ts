import type { ShopifyConfig } from "../types/index.js";

export async function resolveOAuthAuth(): Promise<ShopifyConfig> {
  const clientId = process.env.SHOPIFY_CLIENT_ID;
  const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;
  const storeDomain = process.env.SHOPIFY_STORE_DOMAIN!;
  if (!clientId || !clientSecret) { throw new Error("SHOPIFY_CLIENT_ID and SHOPIFY_CLIENT_SECRET must both be set"); }

  const response = await fetch(`https://${storeDomain}/admin/oauth/access_token`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, grant_type: "client_credentials" }),
  });
  if (!response.ok) { const body = await response.text(); throw new Error(`OAuth token exchange failed (${response.status}): ${body}`); }
  const data = (await response.json()) as { access_token: string };
  return { storeDomain, accessToken: data.access_token, clientId, clientSecret, apiVersion: process.env.SHOPIFY_API_VERSION || "2026-01" };
}
