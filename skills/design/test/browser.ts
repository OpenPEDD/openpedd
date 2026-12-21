// The browser for the tests that need one: Playwright from the project, or from NODE_PATH
// (NODE_PATH=<a folder with playwright and @axe-core/playwright>/node_modules npm test). Without it,
// those tests are skipped, and say so.

import type { IncomingMessage } from 'node:http';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import type { AddressInfo } from 'node:net';

const req = createRequire(import.meta.url);
const load = (n: string) => {
  try {
    return req(n);
  } catch {
    return null;
  }
};
export const pw = load('playwright');
export const SKIP = pw ? false : 'not run: Playwright is not installed (set NODE_PATH to a node_modules that has it)';

/** What a route answers: the page's HTML, or the whole reply. */
export type Reply = string | { body?: string; type?: string; delay?: number; status?: number; headers?: Record<string, string> };
export type Routes = Record<string, (url: URL, request: IncomingMessage) => Reply>;
export type Server = Awaited<ReturnType<typeof serve>>;

/**
 * A server for fixture pages. routes maps a path to (url, request) => html, or to an object
 * { body, type, delay, headers }. Returns its base URL and close.
 */
export async function serve(routes: Routes) {
  const server = createServer(async (rq, rs) => {
    const url = new URL(rq.url!, 'http://x');
    const route = routes[url.pathname];
    if (!route) {
      rs.writeHead(404);
      rs.end();
      return;
    }
    let out = route(url, rq);
    if (typeof out === 'string') out = { body: out };
    if (out.delay) await new Promise((ok) => setTimeout(ok, out.delay));
    rs.writeHead(out.status ?? 200, { 'content-type': out.type ?? 'text/html', ...(out.headers ?? {}) });
    rs.end(out.body ?? '');
  });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  return { base: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, close: () => new Promise((ok) => server.close(ok)) };
}
