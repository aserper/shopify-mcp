import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import { LIST_METAFIELDS_QUERY, GET_METAFIELD_QUERY, SET_METAFIELD_MUTATION, DELETE_METAFIELD_MUTATION } from "./queries.js";
import { formatSuccess, formatListResponse } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors, formatUserErrors } from "../../utils/errors.js";
import { buildPaginationArgs, formatPageInfo } from "../../utils/pagination.js";

const tools: ToolDefinition[] = [
  {
    name: "list-metafields",
    description: "List metafields for any resource (product, order, customer, etc.). Provide the resource GID and optionally filter by namespace.",
    inputSchema: {
      type: "object",
      properties: {
        ownerId: { type: "string", description: "Resource GID (e.g. gid://shopify/Product/123)" },
        namespace: { type: "string", description: "Filter by namespace" },
        first: { type: "number" }, after: { type: "string" },
      },
      required: ["ownerId"],
    },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ node: { metafields: any } }>(LIST_METAFIELDS_QUERY, { ownerId: args.ownerId, namespace: args.namespace, ...pagination });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.node?.metafields) return formatErrorResponse("Resource not found or has no metafields");
      const mf = result.data.node.metafields;
      return formatListResponse(mf.edges.map((e: any) => e.node), formatPageInfo(mf.pageInfo));
    },
  },
  {
    name: "get-metafield",
    description: "Get a specific metafield by namespace and key on a resource.",
    inputSchema: {
      type: "object",
      properties: {
        ownerId: { type: "string", description: "Resource GID" },
        namespace: { type: "string", description: "Metafield namespace" },
        key: { type: "string", description: "Metafield key" },
      },
      required: ["ownerId", "namespace", "key"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ node: { metafield: any } }>(GET_METAFIELD_QUERY, { ownerId: args.ownerId, namespace: args.namespace, key: args.key });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.node?.metafield) return formatErrorResponse("Metafield not found");
      return formatSuccess(result.data.node.metafield);
    },
  },
  {
    name: "set-metafield",
    description: "Create or update a metafield on a resource. If the namespace+key already exists, it will be updated.",
    inputSchema: {
      type: "object",
      properties: {
        ownerId: { type: "string", description: "Resource GID" },
        namespace: { type: "string", description: "Metafield namespace" },
        key: { type: "string", description: "Metafield key" },
        type: { type: "string", description: "Value type (single_line_text_field, number_integer, json, boolean, etc.)" },
        value: { type: "string", description: "Value (as string, even for numbers/JSON)" },
      },
      required: ["ownerId", "namespace", "key", "type", "value"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ metafieldsSet: any }>(SET_METAFIELD_MUTATION, {
        metafields: [{ ownerId: args.ownerId, namespace: args.namespace, key: args.key, type: args.type, value: args.value }],
      });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.metafieldsSet.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.metafieldsSet);
    },
  },
  {
    name: "delete-metafield",
    description: "Delete a metafield by its GID.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Metafield GID" } },
      required: ["id"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ metafieldDelete: any }>(DELETE_METAFIELD_MUTATION, { input: { id: args.id } });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.metafieldDelete.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.metafieldDelete);
    },
  },
];

export const metafieldsModule: DomainModule = { tools };
registerDomain(metafieldsModule);
