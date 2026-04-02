import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import {
  LIST_ORDERS_QUERY, GET_ORDER_QUERY, CANCEL_ORDER_MUTATION, CLOSE_ORDER_MUTATION,
  REOPEN_ORDER_MUTATION, UPDATE_TRACKING_MUTATION, CREATE_REFUND_MUTATION,
  CALCULATE_REFUND_QUERY, ORDER_RISKS_QUERY, UPDATE_ORDER_NOTE_MUTATION, ORDER_TRANSACTIONS_QUERY,
} from "./queries.js";
import { formatSuccess, formatListResponse } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors, formatUserErrors } from "../../utils/errors.js";
import { buildPaginationArgs, formatPageInfo } from "../../utils/pagination.js";

const tools: ToolDefinition[] = [
  {
    name: "list-orders",
    description: "List orders with optional filtering by status, fulfillment status, date range, or customer. Returns paginated results with order summary.",
    inputSchema: {
      type: "object",
      properties: {
        first: { type: "number", description: "Number of orders (1-250, default 50)" },
        after: { type: "string", description: "Pagination cursor" },
        status: { type: "string", enum: ["open", "closed", "cancelled", "any"], description: "Filter by order status" },
        financial_status: { type: "string", enum: ["authorized", "pending", "paid", "partially_paid", "refunded", "voided", "partially_refunded", "any"], description: "Filter by payment status" },
        fulfillment_status: { type: "string", enum: ["shipped", "partial", "unshipped", "any"], description: "Filter by fulfillment status" },
      },
    },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const queryParts: string[] = [];
      if (args.status && args.status !== "any") queryParts.push(`status:${args.status}`);
      if (args.financial_status && args.financial_status !== "any") queryParts.push(`financial_status:${args.financial_status}`);
      if (args.fulfillment_status && args.fulfillment_status !== "any") queryParts.push(`fulfillment_status:${args.fulfillment_status}`);
      const query = queryParts.length > 0 ? queryParts.join(" AND ") : undefined;

      const result = await client.query<{ orders: any }>(LIST_ORDERS_QUERY, { ...pagination, query });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const orders = result.data!.orders;
      return formatListResponse(orders.edges.map((e: any) => e.node), formatPageInfo(orders.pageInfo));
    },
  },
  {
    name: "get-order",
    description: "Get full details of a single order including line items, customer, shipping/billing addresses, fulfillments, and financials.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Shopify order GID" } },
      required: ["id"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ order: any }>(GET_ORDER_QUERY, { id: args.id });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.order) return formatErrorResponse("Order not found");
      const o = result.data.order;
      return formatSuccess({ ...o, lineItems: o.lineItems.edges.map((e: any) => e.node) });
    },
  },
  {
    name: "cancel-order",
    description: "Cancel an order. Optionally refund, restock items, and notify customer.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Shopify order GID" },
        reason: { type: "string", enum: ["CUSTOMER", "DECLINED", "FRAUD", "INVENTORY", "OTHER"], description: "Cancellation reason" },
        refund: { type: "boolean", description: "Issue a refund (default false)" },
        restock: { type: "boolean", description: "Restock items (default false)" },
        notifyCustomer: { type: "boolean", description: "Send cancellation email (default false)" },
      },
      required: ["id", "reason"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ orderCancel: any }>(CANCEL_ORDER_MUTATION, {
        orderId: args.id, reason: args.reason,
        refund: args.refund ?? false, restock: args.restock ?? false, notifyCustomer: args.notifyCustomer ?? false,
      });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.orderCancel.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.orderCancel);
    },
  },
  {
    name: "close-order",
    description: "Mark an order as closed. Used when an order is complete and no further action is needed.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Shopify order GID" } },
      required: ["id"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ orderClose: any }>(CLOSE_ORDER_MUTATION, { input: { id: args.id } });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.orderClose.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.orderClose);
    },
  },
  {
    name: "reopen-order",
    description: "Reopen a previously closed order.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Shopify order GID" } },
      required: ["id"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ orderOpen: any }>(REOPEN_ORDER_MUTATION, { input: { id: args.id } });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.orderOpen.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.orderOpen);
    },
  },
  {
    name: "update-tracking",
    description: "Update tracking information for an existing fulfillment. Provide tracking number, URL, and/or carrier.",
    inputSchema: {
      type: "object",
      properties: {
        fulfillmentId: { type: "string", description: "Shopify fulfillment GID" },
        trackingNumber: { type: "string", description: "Tracking number" },
        trackingUrl: { type: "string", description: "Tracking URL" },
        trackingCompany: { type: "string", description: "Carrier name (e.g. 'UPS', 'FedEx')" },
      },
      required: ["fulfillmentId"],
    },
    handler: async (client, args) => {
      const trackingInfoInput: Record<string, unknown> = {};
      if (args.trackingNumber) trackingInfoInput.number = args.trackingNumber;
      if (args.trackingUrl) trackingInfoInput.url = args.trackingUrl;
      if (args.trackingCompany) trackingInfoInput.company = args.trackingCompany;

      const result = await client.query<{ fulfillmentTrackingInfoUpdate: any }>(UPDATE_TRACKING_MUTATION, {
        fulfillmentId: args.fulfillmentId, trackingInfoInput,
      });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.fulfillmentTrackingInfoUpdate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.fulfillmentTrackingInfoUpdate);
    },
  },
  {
    name: "create-refund",
    description: "Process a refund for an order. Use calculate-refund first to preview amounts.",
    inputSchema: {
      type: "object",
      properties: {
        orderId: { type: "string", description: "Shopify order GID" },
        note: { type: "string", description: "Refund note" },
        notify: { type: "boolean", description: "Notify customer (default true)" },
        shipping: { type: "object", properties: { fullRefund: { type: "boolean" }, amount: { type: "string" } }, description: "Shipping refund details" },
        refundLineItems: {
          type: "array",
          items: { type: "object", properties: { lineItemId: { type: "string" }, quantity: { type: "number" } } },
          description: "Line items to refund",
        },
      },
      required: ["orderId"],
    },
    handler: async (client, args) => {
      const input: Record<string, unknown> = { orderId: args.orderId, notify: args.notify ?? true };
      if (args.note) input.note = args.note;
      if (args.shipping) input.shipping = args.shipping;
      if (args.refundLineItems) input.refundLineItems = args.refundLineItems;

      const result = await client.query<{ refundCreate: any }>(CREATE_REFUND_MUTATION, { input });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.refundCreate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.refundCreate);
    },
  },
  {
    name: "calculate-refund",
    description: "Calculate suggested refund amounts for an order before processing. Shows per-line-item breakdown.",
    inputSchema: {
      type: "object",
      properties: { orderId: { type: "string", description: "Shopify order GID" } },
      required: ["orderId"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ order: { suggestedRefund: any } }>(CALCULATE_REFUND_QUERY, { orderId: args.orderId });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.order) return formatErrorResponse("Order not found");
      return formatSuccess(result.data.order.suggestedRefund);
    },
  },
  {
    name: "list-order-risks",
    description: "Get fraud risk assessments for an order. Returns risk level, display text, and message.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Shopify order GID" } },
      required: ["id"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ order: { risks: any[] } }>(ORDER_RISKS_QUERY, { id: args.id });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.order) return formatErrorResponse("Order not found");
      return formatSuccess(result.data.order.risks);
    },
  },
  {
    name: "add-order-note",
    description: "Add or update the internal note on an order. This note is only visible to staff.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Shopify order GID" },
        note: { type: "string", description: "Note text" },
      },
      required: ["id", "note"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ orderUpdate: any }>(UPDATE_ORDER_NOTE_MUTATION, { input: { id: args.id, note: args.note } });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.orderUpdate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.orderUpdate);
    },
  },
  {
    name: "list-order-transactions",
    description: "List all payment transactions for an order including kind (sale, refund), status, amount, and gateway.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Shopify order GID" } },
      required: ["id"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ order: { transactions: any[] } }>(ORDER_TRANSACTIONS_QUERY, { id: args.id });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.order) return formatErrorResponse("Order not found");
      return formatSuccess(result.data.order.transactions);
    },
  },
];

export const ordersModule: DomainModule = { tools };
registerDomain(ordersModule);
