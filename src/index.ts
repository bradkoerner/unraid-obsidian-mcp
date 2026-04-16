import OAuthProvider from "@cloudflare/workers-oauth-provider";
import { handleAccessRequest } from "./access-handler";

const UPSTREAM = "https://obsidian-mcp.bradleykoerner.com";

const apiHandler = {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    const upstreamUrl = `${UPSTREAM}${url.pathname}${url.search}`;

    const headers = new Headers(request.headers);
    headers.set("CF-Access-Client-Id", env.TUNNEL_SERVICE_CLIENT_ID);
    headers.set("CF-Access-Client-Secret", env.TUNNEL_SERVICE_CLIENT_SECRET);

    const body = request.body ? await request.arrayBuffer() : null;

    return fetch(upstreamUrl, {
      method: request.method,
      headers,
      body,
      redirect: "follow",
    });
  },
};

export default new OAuthProvider({
  apiHandler,
  apiRoute: "/mcp",
  authorizeEndpoint: "/authorize",
  clientRegistrationEndpoint: "/register",
  defaultHandler: { fetch: handleAccessRequest as any },
  tokenEndpoint: "/token",
});