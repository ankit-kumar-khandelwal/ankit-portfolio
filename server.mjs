import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout } from 'node:timers/promises';
import { TracerNestLogger } from 'tracernest-logger';

const docs = fileURLToPath(new URL('./docs', import.meta.url));
const portfolioOrigin = process.env.PORTFOLIO_ORIGIN ? new URL(process.env.PORTFOLIO_ORIGIN).origin : '';
const apiResources = new Set(['profile', 'skills', 'projects', 'experience', 'achievements', 'open-source']);
const scenarios = new Map([
  ['success', { delay: 12, status: 200, message: 'Synthetic request completed' }],
  ['slow', { delay: 150, status: 200, message: 'Synthetic request completed after simulated storage latency' }],
  ['failure', { delay: 8, status: 503, message: 'Synthetic dependency unavailable' }]
]);
const tracer = new TracerNestLogger({
  telemetry: false,
  persistLogs: false,
  bufferSize: 100,
  interceptStdout: false,
  interceptStderr: false,
  interceptHttp: false,
  dataDir: process.env.TRACERNEST_DATA_DIR || './.tracernest',
  ...(process.env.TRACERNEST_MASTER_KEY ? { masterKey: process.env.TRACERNEST_MASTER_KEY } : {})
});
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg',
  '.png': 'image/png', '.pdf': 'application/pdf', '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};
let tokens = 12;
let refillTime = performance.now();

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': types['.json'], 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body, null, 2) + '\n');
}

async function runDemo(request, response, url) {
  if (portfolioOrigin && request.headers.origin === portfolioOrigin) {
    response.setHeader('Access-Control-Allow-Origin', portfolioOrigin);
  }
  response.setHeader('Vary', 'Origin');
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return json(response, 405, { error: 'Method not allowed' });
  }

  const scenario = url.searchParams.get('scenario') ?? 'success';
  const example = scenarios.get(scenario);
  if (!example) return json(response, 400, { error: 'Unknown scenario' });

  const time = performance.now();
  tokens = Math.min(12, tokens + (time - refillTime) / 1500);
  refillTime = time;
  if (tokens < 1) {
    response.setHeader('Retry-After', '2');
    return json(response, 429, { error: 'Demo request limit reached' });
  }
  tokens -= 1;

  const requestId = randomUUID();
  await setTimeout(example.delay);
  const durationMs = Math.round((performance.now() - time) * 100) / 100;
  const level = example.status >= 500 ? 'error' : 'info';
  tracer.log(level, example.message, { requestId, scenario, status: example.status, durationMs });
  const entry = tracer.ringBuffer.toArray().findLast(log => log.metadata?.requestId === requestId);
  if (!entry) return json(response, 500, { error: 'Trace log was not recorded' });
  return json(response, example.status, {
    mode: 'tracernest', requestId, scenario, status: example.status, durationMs,
    log: { level: entry.level, message: entry.message, timestamp: entry.timestamp }
  });
}

async function serve(request, response) {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/api/v1/demo') return runDemo(request, response, url);
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.setHeader('Allow', 'GET, HEAD');
    return json(response, 405, { error: 'Method not allowed' });
  }

  const pathname = decodeURIComponent(url.pathname);
  const resource = pathname.startsWith('/api/v1/') ? pathname.slice('/api/v1/'.length) : null;
  if (resource !== null && !apiResources.has(resource)) return json(response, 404, { error: 'Endpoint not found' });
  let file = resolve(docs, '.' + pathname);
  if (file !== docs && !file.startsWith(docs + sep)) return json(response, 404, { error: 'Not found' });
  try {
    if ((await stat(file)).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        response.writeHead(308, { Location: url.pathname + '/' + url.search });
        return response.end();
      }
      file = resolve(file, 'index.html');
    }
    const data = await readFile(file);
    response.writeHead(200, {
      'Content-Type': resource ? types['.json'] : types[extname(file)] ?? 'application/octet-stream',
      'Content-Length': data.length
    });
    response.end(request.method === 'HEAD' ? undefined : data);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return json(response, 404, { error: 'Not found' });
    throw error;
  }
}

const server = createServer((request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  serve(request, response).catch(error => {
    const status = error instanceof URIError ? 400 : 500;
    if (status === 500) console.error(error.message);
    if (!response.headersSent) json(response, status, { error: status === 400 ? 'Invalid path' : 'Request failed' });
    else response.destroy();
  });
});

server.listen(Number(process.env.PORT ?? 4173), process.env.PORTFOLIO_HOST || '127.0.0.1', () => {
  console.info('Portfolio listening on port ' + server.address().port);
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(() => tracer.stop()));
}
