import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import { SHOP_INFO_QUERY, SHOP_POLICIES_QUERY, PAYMENT_SETTINGS_QUERY, CURRENCIES_QUERY } from "./queries.js";
import { formatSuccess } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors } from "../../utils/errors.js";

const tools: ToolDefinition[] = [
  {
    name: "get-shop-info",
    description: "Get store information including name, email, plan, domain, timezone, and billing address. Use this to understand the basic configuration of the Shopify store.",
    inputSchema: { type: "object", properties: {}, required: [] },
    handler: async (client, _args) => {
      const result = await client.query<{ shop: Record<string, unknown> }>(SHOP_INFO_QUERY);
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const shop = result.data!.shop;
      return formatSuccess({
        name: shop.name, email: shop.email, myshopifyDomain: shop.myshopifyDomain,
        plan: (shop.plan as any)?.displayName, primaryDomain: (shop.primaryDomain as any)?.url,
        contactEmail: shop.contactEmail, billingAddress: shop.billingAddress,
        timezone: shop.timezoneAbbreviation, currency: shop.currencyCode, weightUnit: shop.weightUnit,
      });
    },
  },
  {
    name: "list-shop-policies",
    description: "List store policies (refund, privacy, terms of service, shipping). Returns policy type, title, body text, and URL.",
    inputSchema: { type: "object", properties: {}, required: [] },
    handler: async (client, _args) => {
      const result = await client.query<{ shop: { shopPolicies: Array<Record<string, string>> } }>(SHOP_POLICIES_QUERY);
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      return formatSuccess(result.data!.shop.shopPolicies);
    },
  },
  {
    name: "list-payment-settings",
    description: "List accepted payment methods including card brands and digital wallets (Apple Pay, Google Pay, etc.).",
    inputSchema: { type: "object", properties: {}, required: [] },
    handler: async (client, _args) => {
      const result = await client.query<{ shop: { paymentSettings: Record<string, unknown> } }>(PAYMENT_SETTINGS_QUERY);
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      return formatSuccess(result.data!.shop.paymentSettings);
    },
  },
  {
    name: "list-currencies",
    description: "List all enabled currencies for the store with exchange rates. Returns currency code, name, and last rate update time.",
    inputSchema: { type: "object", properties: {}, required: [] },
    handler: async (client, _args) => {
      const result = await client.query<{ shop: { currencySettings: { edges: Array<{ node: Record<string, unknown> }> } } }>(CURRENCIES_QUERY);
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      return formatSuccess(result.data!.shop.currencySettings.edges.map((e) => e.node));
    },
  },
];

export const shopModule: DomainModule = { tools };
registerDomain(shopModule);
