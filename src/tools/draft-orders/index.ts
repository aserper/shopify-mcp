import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import { LIST_DRAFT_ORDERS_QUERY, GET_DRAFT_ORDER_QUERY, CREATE_DRAFT_ORDER_MUTATION, UPDATE_DRAFT_ORDER_MUTATION, COMPLETE_DRAFT_ORDER_MUTATION } from "./queries.js";
import { formatSuccess, formatListResponse } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors, formatUserErrors } from "../../utils/errors.js";
import { buildPaginationArgs, formatPageInfo } from "../../utils/pagination.js";

const tools: ToolDefinition[] = [
  {
    name: "list-draft-orders",
    description: "List draft orders (quotes, manual orders) with status and totals.",
    inputSchema: { type: "object", properties: { first: { type: "number" }, after: { type: "string" }, query: { type: "string", description: "Search query" } } },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ draftOrders: any }>(LIST_DRAFT_ORDERS_QUERY, { ...pagination, query: args.query });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const orders = result.data!.draftOrders;
      return formatListResponse(orders.edges.map((e: any) => e.node), formatPageInfo(orders.pageInfo));
    },
  },
  {
    name: "get-draft-order",
    description: "Get full draft order details including line items, customer, and addresses.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: "Draft order GID" } }, required: ["id"] },
    handler: async (client, args) => {
      const result = await client.query<{ draftOrder: any }>(GET_DRAFT_ORDER_QUERY, { id: args.id });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.draftOrder) return formatErrorResponse("Draft order not found");
      const d = result.data.draftOrder;
      return formatSuccess({ ...d, lineItems: d.lineItems.edges.map((e: any) => e.node) });
    },
  },
  {
    name: "create-draft-order",
    description: "Create a draft order with line items. Use for manual orders, quotes, or B2B pricing.",
    inputSchema: {
      type: "object",
      properties: {
        lineItems: { type: "array", items: { type: "object", properties: { variantId: { type: "string" }, quantity: { type: "number" }, title: { type: "string" }, originalUnitPrice: { type: "string" } } }, description: "Line items (variantId+quantity OR title+quantity+originalUnitPrice for custom)" },
        customerId: { type: "string", description: "Customer GID" },
        email: { type: "string" }, note: { type: "string" },
        shippingAddress: { type: "object", description: "Shipping address" },
        tags: { type: "array", items: { type: "string" } },
      },
      required: ["lineItems"],
    },
    handler: async (client, args) => {
      const input: Record<string, unknown> = { lineItems: args.lineItems };
      for (const key of ["customerId", "email", "note", "shippingAddress", "tags"]) {
        if (args[key] !== undefined) input[key] = args[key];
      }
      const result = await client.query<{ draftOrderCreate: any }>(CREATE_DRAFT_ORDER_MUTATION, { input });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.draftOrderCreate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.draftOrderCreate);
    },
  },
  {
    name: "update-draft-order",
    description: "Update a draft order's line items, customer, note, or addresses.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Draft order GID" },
        lineItems: { type: "array" }, customerId: { type: "string" },
        email: { type: "string" }, note: { type: "string" },
        shippingAddress: { type: "object" }, tags: { type: "array", items: { type: "string" } },
      },
      required: ["id"],
    },
    handler: async (client, args) => {
      const { id, ...fields } = args;
      const result = await client.query<{ draftOrderUpdate: any }>(UPDATE_DRAFT_ORDER_MUTATION, { id, input: fields });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.draftOrderUpdate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.draftOrderUpdate);
    },
  },
  {
    name: "complete-draft-order",
    description: "Convert a draft order into a real order. Optionally mark payment as pending.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Draft order GID" },
        paymentPending: { type: "boolean", description: "Mark payment as pending (default false)" },
      },
      required: ["id"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ draftOrderComplete: any }>(COMPLETE_DRAFT_ORDER_MUTATION, { id: args.id, paymentPending: args.paymentPending ?? false });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.draftOrderComplete.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.draftOrderComplete);
    },
  },
];

export const draftOrdersModule: DomainModule = { tools };
registerDomain(draftOrdersModule);
