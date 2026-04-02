import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import { LIST_INVENTORY_LEVELS_QUERY, ADJUST_INVENTORY_MUTATION, SET_INVENTORY_MUTATION, LIST_INVENTORY_ITEMS_QUERY, MOVE_INVENTORY_MUTATION } from "./queries.js";
import { formatSuccess, formatListResponse } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors, formatUserErrors } from "../../utils/errors.js";
import { buildPaginationArgs, formatPageInfo } from "../../utils/pagination.js";

const tools: ToolDefinition[] = [
  {
    name: "list-inventory-levels",
    description: "List inventory levels across all locations. Shows available, incoming, committed, damaged, and on-hand quantities per item per location.",
    inputSchema: {
      type: "object",
      properties: {
        first: { type: "number", description: "Number of items (1-250, default 50)" },
        after: { type: "string", description: "Pagination cursor" },
      },
    },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ inventoryItems: any }>(LIST_INVENTORY_LEVELS_QUERY, pagination);
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const items = result.data!.inventoryItems;
      const flat = items.edges.map((e: any) => ({
        ...e.node,
        inventoryLevels: e.node.inventoryLevels.edges.map((l: any) => l.node),
      }));
      return formatListResponse(flat, formatPageInfo(items.pageInfo));
    },
  },
  {
    name: "adjust-inventory",
    description: "Adjust inventory quantity by a delta (positive or negative). Use for corrections, counts, or manual adjustments.",
    inputSchema: {
      type: "object",
      properties: {
        inventoryItemId: { type: "string", description: "Inventory item GID" },
        locationId: { type: "string", description: "Location GID" },
        delta: { type: "number", description: "Quantity change (positive to add, negative to subtract)" },
        reason: { type: "string", enum: ["correction", "cycle_count_available", "damaged", "movement_created", "movement_received", "movement_canceled", "other", "promotion", "quality_control", "received", "reservation_created", "reservation_deleted", "reservation_updated", "restock", "safety_stock", "shrinkage"], description: "Reason for adjustment" },
      },
      required: ["inventoryItemId", "locationId", "delta"],
    },
    handler: async (client, args) => {
      const input = {
        reason: args.reason || "correction",
        name: "available",
        changes: [{ inventoryItemId: args.inventoryItemId, locationId: args.locationId, delta: args.delta }],
      };
      const result = await client.query<{ inventoryAdjustQuantities: any }>(ADJUST_INVENTORY_MUTATION, { input });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.inventoryAdjustQuantities.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.inventoryAdjustQuantities);
    },
  },
  {
    name: "set-inventory",
    description: "Set absolute inventory quantity at a location. Use when you know the exact count (e.g. after a physical inventory count).",
    inputSchema: {
      type: "object",
      properties: {
        inventoryItemId: { type: "string", description: "Inventory item GID" },
        locationId: { type: "string", description: "Location GID" },
        quantity: { type: "number", description: "New absolute quantity" },
      },
      required: ["inventoryItemId", "locationId", "quantity"],
    },
    handler: async (client, args) => {
      const input = {
        reason: "correction",
        name: "available",
        ignoreCompareQuantity: true,
        quantities: [{ inventoryItemId: args.inventoryItemId, locationId: args.locationId, quantity: args.quantity }],
      };
      const result = await client.query<{ inventorySetQuantities: any }>(SET_INVENTORY_MUTATION, { input });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.inventorySetQuantities.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.inventorySetQuantities);
    },
  },
  {
    name: "list-inventory-items",
    description: "List inventory items with product/variant details and quantities. Supports searching by SKU.",
    inputSchema: {
      type: "object",
      properties: {
        first: { type: "number", description: "Number of items (1-250, default 50)" },
        after: { type: "string", description: "Pagination cursor" },
        query: { type: "string", description: "Search by SKU or other attributes" },
      },
    },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ inventoryItems: any }>(LIST_INVENTORY_ITEMS_QUERY, { ...pagination, query: args.query });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const items = result.data!.inventoryItems;
      const flat = items.edges.map((e: any) => ({
        ...e.node,
        inventoryLevels: e.node.inventoryLevels.edges.map((l: any) => l.node),
      }));
      return formatListResponse(flat, formatPageInfo(items.pageInfo));
    },
  },
  {
    name: "move-inventory",
    description: "Move inventory between two locations. Decrements source and increments destination.",
    inputSchema: {
      type: "object",
      properties: {
        inventoryItemId: { type: "string", description: "Inventory item GID" },
        fromLocationId: { type: "string", description: "Source location GID" },
        toLocationId: { type: "string", description: "Destination location GID" },
        quantity: { type: "number", description: "Quantity to move" },
      },
      required: ["inventoryItemId", "fromLocationId", "toLocationId", "quantity"],
    },
    handler: async (client, args) => {
      const input = {
        reason: "movement_created",
        name: "available",
        changes: [{
          inventoryItemId: args.inventoryItemId,
          from: { locationId: args.fromLocationId },
          to: { locationId: args.toLocationId },
          quantity: args.quantity,
        }],
      };
      const result = await client.query<{ inventoryMoveQuantities: any }>(MOVE_INVENTORY_MUTATION, { input });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.inventoryMoveQuantities.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.inventoryMoveQuantities);
    },
  },
];

export const inventoryModule: DomainModule = { tools };
registerDomain(inventoryModule);
