import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import { LIST_LOCATIONS_QUERY, GET_LOCATION_QUERY, LOCATION_INVENTORY_QUERY } from "./queries.js";
import { formatSuccess, formatListResponse } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors } from "../../utils/errors.js";
import { buildPaginationArgs, formatPageInfo } from "../../utils/pagination.js";

const tools: ToolDefinition[] = [
  {
    name: "list-locations",
    description: "List all store locations (warehouses, retail stores, etc.) with address and fulfillment status.",
    inputSchema: { type: "object", properties: { first: { type: "number" }, after: { type: "string" } } },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ locations: any }>(LIST_LOCATIONS_QUERY, pagination);
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const locs = result.data!.locations;
      return formatListResponse(locs.edges.map((e: any) => e.node), formatPageInfo(locs.pageInfo));
    },
  },
  {
    name: "get-location",
    description: "Get details for a specific location.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: "Location GID" } }, required: ["id"] },
    handler: async (client, args) => {
      const result = await client.query<{ location: any }>(GET_LOCATION_QUERY, { id: args.id });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.location) return formatErrorResponse("Location not found");
      return formatSuccess(result.data.location);
    },
  },
  {
    name: "list-location-inventory",
    description: "List inventory levels at a specific location with product/variant details.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Location GID" }, first: { type: "number" }, after: { type: "string" } },
      required: ["id"],
    },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ location: { inventoryLevels: any } }>(LOCATION_INVENTORY_QUERY, { id: args.id, ...pagination });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.location) return formatErrorResponse("Location not found");
      const levels = result.data.location.inventoryLevels;
      return formatListResponse(levels.edges.map((e: any) => e.node), formatPageInfo(levels.pageInfo));
    },
  },
];

export const locationsModule: DomainModule = { tools };
registerDomain(locationsModule);
