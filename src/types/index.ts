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
