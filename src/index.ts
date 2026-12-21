import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";
import { guide } from "./guide.js";
import { browserGame } from "./browser-game.js";

function createServer() {
  const server = new McpServer({ name: "Game Studio", version: "0.2.0" });
  server.registerTool(
    "game_studio_guide",
    { description: "Consulta o fluxo de pesquisa, criação e testes do Game Studio.", inputSchema: z.object({}) },
    async () => ({ content: [{ type: "text", text: guide }] })
  );
  server.registerTool(
    "create_browser_game",
    {
      description: "Gera o HTML completo de um protótipo jogável de clicar ou desviar.",
      inputSchema: z.object({ title: z.string().min(1).max(100), type: z.enum(["clicker", "dodge"]) })
    },
    async ({ title, type }) => {
      try {
        return { content: [{ type: "text", text: browserGame(title, type) }] };
      } catch (error) {
        return { isError: true, content: [{ type: "text", text: String(error) }] };
      }
    }
  );
  return server;
}

const handler = createMcpHandler(createServer);
export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    return handler(request, env, ctx);
  }
} satisfies ExportedHandler<Env>;
