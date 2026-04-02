import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import { SHOPIFYQL_QUERY } from "./queries.js";
import { formatSuccess } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors } from "../../utils/errors.js";

function analyticsHandler(buildQuery: (args: Record<string, unknown>) => string) {
  return async (client: any, args: Record<string, unknown>) => {
    const shopifyql = buildQuery(args);
    const result = await (client as any).query(SHOPIFYQL_QUERY, { query: shopifyql });
    const error = extractGraphQLErrors(result);
    if (error) return formatErrorResponse(error);
    const response = result.data!.shopifyqlQuery;
    if (response.parseErrors?.length > 0) {
      return formatErrorResponse(`ShopifyQL parse error: ${response.parseErrors.map((e: any) => e.message).join("; ")}`);
    }
    return formatSuccess(response);
  };
}

const tools: ToolDefinition[] = [
  {
    name: "get-sales-report",
    description: "Get sales data for a date range. Returns daily totals including gross sales, discounts, returns, net sales, taxes, and total sales.",
    inputSchema: {
      type: "object",
      properties: {
        fromDate: { type: "string", description: "Start date (YYYY-MM-DD)" },
        toDate: { type: "string", description: "End date (YYYY-MM-DD)" },
        groupBy: { type: "string", enum: ["day", "week", "month"], description: "Group by period (default day)" },
      },
      required: ["fromDate", "toDate"],
    },
    handler: analyticsHandler((args) =>
      `FROM sales SINCE ${args.fromDate} UNTIL ${args.toDate} SHOW total_sales, gross_sales, discounts, returns, net_sales, taxes, shipping GROUP BY ${args.groupBy || "day"} ORDER BY ${args.groupBy || "day"} ASC`
    ),
  },
  {
    name: "get-orders-report",
    description: "Get order metrics for a date range. Returns order count, average order value, and total value.",
    inputSchema: {
      type: "object",
      properties: {
        fromDate: { type: "string", description: "Start date (YYYY-MM-DD)" },
        toDate: { type: "string", description: "End date (YYYY-MM-DD)" },
        groupBy: { type: "string", enum: ["day", "week", "month"], description: "Group by period (default day)" },
      },
      required: ["fromDate", "toDate"],
    },
    handler: analyticsHandler((args) =>
      `FROM orders SINCE ${args.fromDate} UNTIL ${args.toDate} SHOW count, average_order_value, total_sales GROUP BY ${args.groupBy || "day"} ORDER BY ${args.groupBy || "day"} ASC`
    ),
  },
  {
    name: "get-inventory-report",
    description: "Get inventory valuation summary. Shows total inventory quantity and value by product.",
    inputSchema: {
      type: "object",
      properties: {
        groupBy: { type: "string", enum: ["product_title", "product_type", "vendor"], description: "Group by field (default product_title)" },
      },
    },
    handler: analyticsHandler((args) =>
      `FROM inventory SHOW sum(quantity_on_hand), sum(inventory_value) GROUP BY ${args.groupBy || "product_title"} ORDER BY sum(inventory_value) DESC LIMIT 50`
    ),
  },
  {
    name: "get-financial-summary",
    description: "Get financial overview for a date range. Returns revenue, costs, gross profit, and net profit.",
    inputSchema: {
      type: "object",
      properties: {
        fromDate: { type: "string", description: "Start date (YYYY-MM-DD)" },
        toDate: { type: "string", description: "End date (YYYY-MM-DD)" },
      },
      required: ["fromDate", "toDate"],
    },
    handler: analyticsHandler((args) =>
      `FROM sales SINCE ${args.fromDate} UNTIL ${args.toDate} SHOW gross_sales, discounts, returns, net_sales, taxes, shipping, total_sales`
    ),
  },
  {
    name: "get-top-products",
    description: "Get best-selling products for a date range, ranked by total sales.",
    inputSchema: {
      type: "object",
      properties: {
        fromDate: { type: "string", description: "Start date (YYYY-MM-DD)" },
        toDate: { type: "string", description: "End date (YYYY-MM-DD)" },
        limit: { type: "number", description: "Number of products (default 10)" },
      },
      required: ["fromDate", "toDate"],
    },
    handler: analyticsHandler((args) =>
      `FROM sales SINCE ${args.fromDate} UNTIL ${args.toDate} SHOW product_title, sum(net_quantity) AS units_sold, sum(total_sales) AS revenue GROUP BY product_title ORDER BY revenue DESC LIMIT ${args.limit || 10}`
    ),
  },
];

export const analyticsModule: DomainModule = { tools };
registerDomain(analyticsModule);
