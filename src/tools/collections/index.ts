import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import { LIST_COLLECTIONS_QUERY, GET_COLLECTION_QUERY, CREATE_COLLECTION_MUTATION, UPDATE_COLLECTION_MUTATION, ADD_PRODUCTS_MUTATION, REMOVE_PRODUCTS_MUTATION } from "./queries.js";
import { formatSuccess, formatListResponse } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors, formatUserErrors } from "../../utils/errors.js";
import { buildPaginationArgs, formatPageInfo } from "../../utils/pagination.js";

const tools: ToolDefinition[] = [
  {
    name: "list-collections",
    description: "List all collections (smart and custom) with product counts.",
    inputSchema: { type: "object", properties: { first: { type: "number" }, after: { type: "string" } } },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ collections: any }>(LIST_COLLECTIONS_QUERY, pagination);
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const cols = result.data!.collections;
      return formatListResponse(cols.edges.map((e: any) => ({ ...e.node, productsCount: e.node.productsCount?.count })), formatPageInfo(cols.pageInfo));
    },
  },
  {
    name: "get-collection",
    description: "Get collection details including products and rules (for smart collections).",
    inputSchema: { type: "object", properties: { id: { type: "string", description: "Collection GID" } }, required: ["id"] },
    handler: async (client, args) => {
      const result = await client.query<{ collection: any }>(GET_COLLECTION_QUERY, { id: args.id });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.collection) return formatErrorResponse("Collection not found");
      const c = result.data.collection;
      return formatSuccess({ ...c, productsCount: c.productsCount?.count, products: c.products.edges.map((e: any) => e.node) });
    },
  },
  {
    name: "create-collection",
    description: "Create a new collection. For smart collections, provide rules. For custom collections, add products separately.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Collection title" },
        descriptionHtml: { type: "string", description: "Description (HTML)" },
        ruleSet: { type: "object", properties: { appliedDisjunctively: { type: "boolean" }, rules: { type: "array", items: { type: "object", properties: { column: { type: "string" }, relation: { type: "string" }, condition: { type: "string" } } } } }, description: "Rules for smart collection" },
      },
      required: ["title"],
    },
    handler: async (client, args) => {
      const input: Record<string, unknown> = { title: args.title };
      if (args.descriptionHtml) input.descriptionHtml = args.descriptionHtml;
      if (args.ruleSet) input.ruleSet = args.ruleSet;
      const result = await client.query<{ collectionCreate: any }>(CREATE_COLLECTION_MUTATION, { input });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.collectionCreate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.collectionCreate);
    },
  },
  {
    name: "update-collection",
    description: "Update a collection's title, description, or rules.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Collection GID" },
        title: { type: "string" }, descriptionHtml: { type: "string" },
        ruleSet: { type: "object" },
      },
      required: ["id"],
    },
    handler: async (client, args) => {
      const { id, ...fields } = args;
      const result = await client.query<{ collectionUpdate: any }>(UPDATE_COLLECTION_MUTATION, { input: { id, ...fields } });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.collectionUpdate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.collectionUpdate);
    },
  },
  {
    name: "manage-collection-products",
    description: "Add or remove products from a custom collection.",
    inputSchema: {
      type: "object",
      properties: {
        collectionId: { type: "string", description: "Collection GID" },
        action: { type: "string", enum: ["add", "remove"], description: "Add or remove products" },
        productIds: { type: "array", items: { type: "string" }, description: "Product GIDs" },
      },
      required: ["collectionId", "action", "productIds"],
    },
    handler: async (client, args) => {
      const mutation = args.action === "add" ? ADD_PRODUCTS_MUTATION : REMOVE_PRODUCTS_MUTATION;
      const result = await client.query<any>(mutation, { id: args.collectionId, productIds: args.productIds });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const data = Object.values(result.data!)[0] as any;
      const userError = formatUserErrors(data.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(data);
    },
  },
];

export const collectionsModule: DomainModule = { tools };
registerDomain(collectionsModule);
