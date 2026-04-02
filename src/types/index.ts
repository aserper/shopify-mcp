import { z } from "zod";

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  endCursor: string | null;
  startCursor: string | null;
}

export interface PaginationArgs {
  first?: number;
  after?: string;
}

export interface ToolResponse {
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}

export interface ShopifyConfig {
  storeDomain: string;
  accessToken?: string;
  clientId?: string;
  clientSecret?: string;
  apiVersion: string;
}

export const PaginationSchema = z.object({
  first: z.number().min(1).max(250).optional().describe("Number of items to return (1-250, default 50)"),
  after: z.string().optional().describe("Cursor for next page (from previous response's endCursor)"),
});
