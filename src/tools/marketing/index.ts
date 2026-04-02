import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import { LIST_MARKETING_EVENTS_QUERY, LIST_MARKETING_ACTIVITIES_QUERY } from "./queries.js";
import { formatSuccess, formatListResponse } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors } from "../../utils/errors.js";
import { buildPaginationArgs, formatPageInfo } from "../../utils/pagination.js";

const tools: ToolDefinition[] = [
  {
    name: "list-marketing-events",
    description: "List marketing events/campaigns with type, channel, dates, and URLs.",
    inputSchema: { type: "object", properties: { first: { type: "number" }, after: { type: "string" } } },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ marketingEvents: any }>(LIST_MARKETING_EVENTS_QUERY, pagination);
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const events = result.data!.marketingEvents;
      return formatListResponse(events.edges.map((e: any) => e.node), formatPageInfo(events.pageInfo));
    },
  },
  {
    name: "create-marketing-event",
    description: "Create a marketing event to track a campaign. Note: some event types require a marketing app.",
    inputSchema: {
      type: "object",
      properties: {
        startedAt: { type: "string", description: "Start date (ISO 8601)" },
        endedAt: { type: "string", description: "End date" },
        channel: { type: "string", description: "Marketing channel" },
        description: { type: "string", description: "Event description" },
      },
      required: ["startedAt"],
    },
    handler: async (client, args) => {
      const query = `mutation marketingEventCreate($input: MarketingEventInput!) {
        marketingEventCreate(input: $input) { marketingEvent { id } userErrors { field message } } }`;
      const result = await client.query<any>(query, { input: args });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const data = result.data!.marketingEventCreate;
      if (data.userErrors?.length > 0) return formatErrorResponse(data.userErrors.map((e: any) => e.message).join("; "));
      return formatSuccess(data);
    },
  },
  {
    name: "get-marketing-activity",
    description: "List marketing activities with title, type, status, and budget information.",
    inputSchema: { type: "object", properties: { first: { type: "number" }, after: { type: "string" } } },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ marketingActivities: any }>(LIST_MARKETING_ACTIVITIES_QUERY, pagination);
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const activities = result.data!.marketingActivities;
      return formatListResponse(activities.edges.map((e: any) => e.node), formatPageInfo(activities.pageInfo));
    },
  },
];

export const marketingModule: DomainModule = { tools };
registerDomain(marketingModule);
