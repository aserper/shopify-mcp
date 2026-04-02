import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import { LIST_FULFILLMENT_ORDERS_QUERY, CREATE_FULFILLMENT_MUTATION, CANCEL_FULFILLMENT_MUTATION, LIST_FULFILLMENT_SERVICES_QUERY } from "./queries.js";
import { formatSuccess, formatListResponse } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors, formatUserErrors } from "../../utils/errors.js";

const tools: ToolDefinition[] = [
  {
    name: "list-fulfillment-orders",
    description: "List fulfillment orders for a given order. Shows what needs to be fulfilled and from which location.",
    inputSchema: { type: "object", properties: { orderId: { type: "string", description: "Shopify order GID" } }, required: ["orderId"] },
    handler: async (client, args) => {
      const result = await client.query<{ order: { fulfillmentOrders: any } }>(LIST_FULFILLMENT_ORDERS_QUERY, { orderId: args.orderId });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.order) return formatErrorResponse("Order not found");
      const fos = result.data.order.fulfillmentOrders.edges.map((e: any) => ({
        ...e.node,
        lineItems: e.node.lineItems.edges.map((l: any) => l.node),
      }));
      return formatSuccess(fos);
    },
  },
  {
    name: "create-fulfillment",
    description: "Create a fulfillment for one or more fulfillment orders. Optionally include tracking info.",
    inputSchema: {
      type: "object",
      properties: {
        fulfillmentOrderId: { type: "string", description: "Fulfillment order GID" },
        trackingNumber: { type: "string", description: "Tracking number" },
        trackingUrl: { type: "string", description: "Tracking URL" },
        trackingCompany: { type: "string", description: "Carrier name" },
        notifyCustomer: { type: "boolean", description: "Send shipment notification (default true)" },
      },
      required: ["fulfillmentOrderId"],
    },
    handler: async (client, args) => {
      const fulfillment: Record<string, unknown> = {
        lineItemsByFulfillmentOrder: [{ fulfillmentOrderId: args.fulfillmentOrderId }],
        notifyCustomer: args.notifyCustomer ?? true,
      };
      if (args.trackingNumber || args.trackingUrl || args.trackingCompany) {
        fulfillment.trackingInfo = {
          number: args.trackingNumber, url: args.trackingUrl, company: args.trackingCompany,
        };
      }
      const result = await client.query<{ fulfillmentCreate: any }>(CREATE_FULFILLMENT_MUTATION, { fulfillment });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.fulfillmentCreate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.fulfillmentCreate);
    },
  },
  {
    name: "cancel-fulfillment",
    description: "Cancel a fulfillment. Items will be restocked.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: "Fulfillment GID" } }, required: ["id"] },
    handler: async (client, args) => {
      const result = await client.query<{ fulfillmentCancel: any }>(CANCEL_FULFILLMENT_MUTATION, { id: args.id });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.fulfillmentCancel.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.fulfillmentCancel);
    },
  },
  {
    name: "list-fulfillment-services",
    description: "List configured fulfillment services (3PLs, custom services, etc.).",
    inputSchema: { type: "object", properties: {} },
    handler: async (client, _args) => {
      const result = await client.query<{ shop: { fulfillmentServices: any[] } }>(LIST_FULFILLMENT_SERVICES_QUERY);
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      return formatSuccess(result.data!.shop.fulfillmentServices);
    },
  },
];

export const fulfillmentModule: DomainModule = { tools };
registerDomain(fulfillmentModule);
