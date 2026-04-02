#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { resolveAuth } from "./auth/index.js";
import { ShopifyClient } from "./client/graphql.js";
import { setupTools } from "./tools/index.js";

// Domain registrations
import "./tools/shop/index.js";
import "./tools/products/index.js";
import "./tools/orders/index.js";
import "./tools/customers/index.js";
import "./tools/inventory/index.js";
import "./tools/collections/index.js";
import "./tools/discounts/index.js";
import "./tools/draft-orders/index.js";
import "./tools/analytics/index.js";
import "./tools/marketing/index.js";
import "./tools/metafields/index.js";
import "./tools/locations/index.js";
import "./tools/fulfillment/index.js";
// etc.

async function main() {
  const config = await resolveAuth();
  const client = new ShopifyClient(config);

  const server = new Server(
    { name: "shopify-mcp", version: "1.0.0" },
    { capabilities: { tools: {} } }
  );

  setupTools(server, client);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Shopify MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error.message);
  process.exit(1);
});
