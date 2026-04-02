import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import { LIST_DISCOUNT_CODES_QUERY, CREATE_DISCOUNT_CODE_MUTATION, UPDATE_DISCOUNT_CODE_MUTATION, DELETE_DISCOUNT_CODE_MUTATION, CREATE_AUTOMATIC_DISCOUNT_MUTATION, DELETE_AUTOMATIC_DISCOUNT_MUTATION } from "./queries.js";
import { formatSuccess, formatListResponse } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors, formatUserErrors } from "../../utils/errors.js";
import { buildPaginationArgs, formatPageInfo } from "../../utils/pagination.js";

const tools: ToolDefinition[] = [
  {
    name: "list-discount-codes",
    description: "List all discount codes with their status, codes, start/end dates, and discount values.",
    inputSchema: { type: "object", properties: { first: { type: "number" }, after: { type: "string" } } },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ codeDiscountNodes: any }>(LIST_DISCOUNT_CODES_QUERY, pagination);
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const nodes = result.data!.codeDiscountNodes;
      const items = nodes.edges.map((e: any) => {
        const d = e.node.codeDiscount;
        return { id: e.node.id, title: d.title, status: d.status, startsAt: d.startsAt, endsAt: d.endsAt, codes: d.codes?.edges?.map((c: any) => c.node.code) };
      });
      return formatListResponse(items, formatPageInfo(nodes.pageInfo));
    },
  },
  {
    name: "create-discount-code",
    description: "Create a percentage or fixed-amount discount code.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Discount title (internal name)" },
        code: { type: "string", description: "Discount code customers enter" },
        percentage: { type: "number", description: "Percentage off (0-1, e.g. 0.2 = 20%)" },
        amount: { type: "string", description: "Fixed amount off (alternative to percentage)" },
        startsAt: { type: "string", description: "Start date (ISO 8601)" },
        endsAt: { type: "string", description: "End date (ISO 8601, optional)" },
        appliesOncePerCustomer: { type: "boolean", description: "Limit to once per customer" },
      },
      required: ["title", "code"],
    },
    handler: async (client, args) => {
      const customerGets: Record<string, unknown> = {
        items: { all: true },
        value: args.percentage !== undefined ? { percentage: args.percentage } : { discountAmount: { amount: args.amount, appliesOnEachItem: false } },
      };
      const basicCodeDiscount: Record<string, unknown> = {
        title: args.title,
        code: args.code,
        startsAt: args.startsAt || new Date().toISOString(),
        customerGets,
        customerSelection: { all: true },
      };
      if (args.endsAt) basicCodeDiscount.endsAt = args.endsAt;
      if (args.appliesOncePerCustomer) basicCodeDiscount.appliesOncePerCustomer = args.appliesOncePerCustomer;

      const result = await client.query<{ discountCodeBasicCreate: any }>(CREATE_DISCOUNT_CODE_MUTATION, { basicCodeDiscount });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.discountCodeBasicCreate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.discountCodeBasicCreate);
    },
  },
  {
    name: "update-discount-code",
    description: "Update a discount code's title, dates, or value.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Discount node GID" },
        title: { type: "string" }, startsAt: { type: "string" }, endsAt: { type: "string" },
      },
      required: ["id"],
    },
    handler: async (client, args) => {
      const { id, ...fields } = args;
      const result = await client.query<{ discountCodeBasicUpdate: any }>(UPDATE_DISCOUNT_CODE_MUTATION, { id, basicCodeDiscount: fields });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.discountCodeBasicUpdate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.discountCodeBasicUpdate);
    },
  },
  {
    name: "delete-discount-code",
    description: "Delete a discount code.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: "Discount node GID" } }, required: ["id"] },
    handler: async (client, args) => {
      const result = await client.query<{ discountCodeDelete: any }>(DELETE_DISCOUNT_CODE_MUTATION, { id: args.id });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.discountCodeDelete.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.discountCodeDelete);
    },
  },
  {
    name: "create-automatic-discount",
    description: "Create an automatic discount that applies without a code.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Discount title" },
        percentage: { type: "number", description: "Percentage off (0-1)" },
        amount: { type: "string", description: "Fixed amount off" },
        startsAt: { type: "string", description: "Start date (ISO 8601)" },
        endsAt: { type: "string", description: "End date" },
        minimumSubtotal: { type: "string", description: "Minimum order subtotal" },
      },
      required: ["title"],
    },
    handler: async (client, args) => {
      const customerGets: Record<string, unknown> = {
        items: { all: true },
        value: args.percentage !== undefined ? { percentage: args.percentage } : { discountAmount: { amount: args.amount || "0", appliesOnEachItem: false } },
      };
      const automaticBasicDiscount: Record<string, unknown> = {
        title: args.title,
        startsAt: args.startsAt || new Date().toISOString(),
        customerGets,
      };
      if (args.endsAt) automaticBasicDiscount.endsAt = args.endsAt;
      if (args.minimumSubtotal) {
        automaticBasicDiscount.minimumRequirement = { subtotal: { greaterThanOrEqualToSubtotal: args.minimumSubtotal } };
      }

      const result = await client.query<{ discountAutomaticBasicCreate: any }>(CREATE_AUTOMATIC_DISCOUNT_MUTATION, { automaticBasicDiscount });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.discountAutomaticBasicCreate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.discountAutomaticBasicCreate);
    },
  },
  {
    name: "delete-automatic-discount",
    description: "Delete an automatic discount.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: "Automatic discount node GID" } }, required: ["id"] },
    handler: async (client, args) => {
      const result = await client.query<{ discountAutomaticDelete: any }>(DELETE_AUTOMATIC_DISCOUNT_MUTATION, { id: args.id });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.discountAutomaticDelete.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.discountAutomaticDelete);
    },
  },
];

export const discountsModule: DomainModule = { tools };
registerDomain(discountsModule);
