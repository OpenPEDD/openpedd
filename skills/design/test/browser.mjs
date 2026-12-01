// The browser for the tests that need one: Playwright from the project, or from NODE_PATH
// (NODE_PATH=<a folder with playwright and @axe-core/playwright>/node_modules npm test). Without it,
// those tests are skipped, and say so.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';

const req = createRequire(import.meta.url);
const load = (n) => { try { return req(n); } catch { return null; } };
export const pw = load('playwright');
export const SKIP = pw ? false : 'not run: Playwright is not installed (set NODE_PATH to a node_modules that has it)';

/**
 * A server for fixture pages. routes maps a path to (url, request) => html, or to an object
 * { body, type, delay, headers }. Returns its base URL and close.
 */
export async function serve(routes) {
  const server = createServer(async (rq, rs) => {
    const url = new URL(rq.url, 'http://x');
    const route = routes[url.pathname];
    if (!route) { rs.writeHead(404); rs.end(); return; }
    let out = route(url, rq);
    if (typeof out === 'string') out = { body: out };
    if (out.delay) await new Promise((ok) => setTimeout(ok, out.delay));
    rs.writeHead(out.status ?? 200, { 'content-type': out.type ?? 'text/html', ...(out.headers ?? {}) });
    rs.end(out.body ?? '');
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((ok) => server.close(ok)) };
}
