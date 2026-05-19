#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { logger } from "../src/lib/logger.js";
import { registerEnsemblTools } from "./tools/ensembl.js";
import { registerNcbiTools } from "./tools/ncbi.js";
import { registerReactomeTools } from "./tools/reactome.js";
import { registerUniProtTools } from "./tools/uniprot.js";

// Resolve assets/icon.svg relative to this file so it works regardless of CWD.
// __dirname after build: <repo>/dist/mcp-server/. The asset lives at <repo>/assets/icon.svg.
function loadIconDataUri(): string | undefined {
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    const iconPath = join(here, "..", "..", "assets", "icon.svg");
    const svg = readFileSync(iconPath, "utf8");
    return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
  } catch {
    return undefined;
  }
}

async function main(): Promise<void> {
  const iconSrc = loadIconDataUri();

  const server = new McpServer({
    name: "bioscope",
    title: "Bioscope — cell biology research assistant",
    version: "0.1.0",
    description:
      "UniProt, NCBI E-utilities, Ensembl REST, and Reactome as typed MCP tools.",
    websiteUrl: "https://github.com/abayatibrain/Bioscope",
    ...(iconSrc
      ? {
          icons: [{ src: iconSrc, mimeType: "image/svg+xml", sizes: ["any"] }],
        }
      : {}),
  });

  registerUniProtTools(server);
  registerNcbiTools(server);
  registerEnsemblTools(server);
  registerReactomeTools(server);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("bioscope MCP server started on stdio", { icon: !!iconSrc });
}

main().catch((err) => {
  logger.error("fatal MCP server error", { err: String(err) });
  process.exit(1);
});
