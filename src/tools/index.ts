import type { Server } from "@modelcontextprotocol/sdk/server/index.js";
import type { ShopifyClient } from "../client/graphql.js";

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  handler: (client: ShopifyClient, args: Record<string, unknown>) => Promise<{
    content: Array<{ type: "text"; text: string }>;
    isError?: boolean;
  }>;
}

export interface DomainModule {
  tools: ToolDefinition[];
}

const domainModules: DomainModule[] = [];

export function registerDomain(module: DomainModule): void {
  domainModules.push(module);
}

export function getAllTools(): ToolDefinition[] {
  return domainModules.flatMap((m) => m.tools);
}

export function setupTools(server: Server, client: ShopifyClient): void {
  const allTools = getAllTools();

  server.setRequestHandler(
    { method: "tools/list" } as any,
    async () => ({
      tools: allTools.map((t) => ({
        name: t.name,
        description: t.description,
        inputSchema: t.inputSchema,
      })),
    })
  );

  server.setRequestHandler(
    { method: "tools/call" } as any,
    async (request: any) => {
      const toolName = request.params.name;
      const tool = allTools.find((t) => t.name === toolName);
      if (!tool) {
        return { content: [{ type: "text", text: `Error: Unknown tool "${toolName}"` }], isError: true };
      }
      try {
        return await tool.handler(client, request.params.arguments ?? {});
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return { content: [{ type: "text", text: `Error: ${message}` }], isError: true };
      }
    }
  );
}
