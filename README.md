# shopify-mcp

MCP server for Shopify store management. Provides 75 tools covering the full Shopify merchant experience — matching what the Shopify mobile app can do.

## Quick Start

```bash
# With Claude Code
claude mcp add shopify-mcp -e SHOPIFY_ACCESS_TOKEN=shpat_xxx -e SHOPIFY_STORE_DOMAIN=my-store.myshopify.com -- npx shopify-mcp

# Or run directly
SHOPIFY_ACCESS_TOKEN=shpat_xxx SHOPIFY_STORE_DOMAIN=my-store.myshopify.com npx shopify-mcp
```

## Authentication

**Option 1: Static Token** (simplest)

Create a Custom App in Shopify Admin → Settings → Apps and sales channels → Develop apps. Generate an Admin API access token.

```bash
SHOPIFY_STORE_DOMAIN=my-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=shpat_xxxxx
```

**Option 2: OAuth Client Credentials**

Create an app in the Shopify Partners Dashboard.

```bash
SHOPIFY_STORE_DOMAIN=my-store.myshopify.com
SHOPIFY_CLIENT_ID=xxxxx
SHOPIFY_CLIENT_SECRET=xxxxx
```

## Tools (75)

| Domain | Tools | Description |
|--------|-------|-------------|
| Products | 12 | CRUD, variants, options, images |
| Orders | 11 | List, view, cancel, close, refund, track |
| Customers | 8 | CRUD, search, merge, addresses |
| Discounts | 6 | Code and automatic discounts |
| Inventory | 5 | Stock levels, adjustments, movements |
| Collections | 5 | Smart and custom collections |
| Draft Orders | 5 | Quotes, manual orders |
| Analytics | 5 | Sales, orders, inventory, financial reports |
| Shop | 4 | Store info, policies, payments, currencies |
| Metafields | 4 | Custom data on any resource |
| Fulfillment | 4 | Fulfillment orders, tracking |
| Locations | 3 | Physical/virtual locations |
| Marketing | 3 | Campaign events and activities |

## Development

```bash
npm install
npm run build
npm test
```

## License

MIT
