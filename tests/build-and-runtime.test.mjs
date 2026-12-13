import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const NEXT_BIN = path.join(REPO_ROOT, 'node_modules', 'next', 'dist', 'bin', 'next');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const address = srv.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      srv.close((err) => {
        if (err) reject(err);
        else resolve(port);
      });
    });
  });
}

function runProcess(command, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: REPO_ROOT,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      resolve({ code, stdout, stderr });
    });
  });
}

async function startNextServer(port, env) {
  const child = spawn(process.execPath, [NEXT_BIN, 'start', '-H', '127.0.0.1', '-p', String(port)], {
    cwd: REPO_ROOT,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let logs = '';
  child.stdout.on('data', (chunk) => {
    logs += chunk.toString();
  });
  child.stderr.on('data', (chunk) => {
    logs += chunk.toString();
  });

  const baseUrl = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 30_000;
  let ready = false;

  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`next start exited prematurely (${child.exitCode}):\n${logs}`);
    }
    try {
      const res = await fetch(`${baseUrl}/robots.txt`);
      if (res.status < 500) {
        ready = true;
        break;
      }
    } catch {
      // Server still booting
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  if (!ready) {
    child.kill();
    throw new Error(`Timed out waiting for next start on ${baseUrl}:\n${logs}`);
  }

  const stop = () =>
    new Promise((resolve) => {
      if (child.exitCode !== null) {
        resolve();
        return;
      }
      child.once('close', () => resolve());
      child.kill('SIGTERM');
      setTimeout(() => {
        if (child.exitCode === null) {
          child.kill('SIGKILL');
        }
      }, 3_000).unref();
    });

  return { baseUrl, stop };
}

function createMockSanityServer() {
  const receivedQueries = [];

  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
    const query = reqUrl.searchParams.get('query') ?? '';
    receivedQueries.push(query);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    if (query.includes('[0]')) {
      res.end(JSON.stringify({ result: null }));
    } else {
      res.end(JSON.stringify({ result: [] }));
    }
  });

  return {
    receivedQueries,
    start: () =>
      new Promise((resolve, reject) => {
        server.on('error', reject);
        server.listen(0, '127.0.0.1', () => {
          const address = server.address();
          const port = typeof address === 'object' && address ? address.port : 0;
          resolve(`http://127.0.0.1:${port}`);
        });
      }),
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
      }),
  };
}

describe('Next.js production build & runtime smoke tests', { timeout: 180_000 }, () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gadgetsense-build-test-'));

  after(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('builds and runs cleanly when Sanity CMS returns [] (empty-CMS state, verifying R1)', async () => {
    const mockSanity = createMockSanityServer();
    const mockOrigin = await mockSanity.start();
    const proxyScriptPath = path.join(tempDir, 'sanity-fetch-proxy.cjs');

    fs.writeFileSync(
      proxyScriptPath,
      [
        "const targetOrigin = process.env.MOCK_SANITY_ORIGIN;",
        "const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;",
        "if (targetOrigin && projectId) {",
        "  const expectedHost = `${projectId}.api.sanity.io`;",
        "  const origFetch = globalThis.fetch;",
        "  globalThis.fetch = function patchedFetch(input, init) {",
        "    const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;",
        "    const parsed = new URL(rawUrl);",
        "    if (parsed.hostname === expectedHost) {",
        "      const redirected = new URL(parsed.pathname + parsed.search, targetOrigin);",
        "      return origFetch(redirected.toString(), init);",
        "    }",
        "    return origFetch(input, init);",
        "  };",
        "}",
      ].join('\n'),
      'utf8',
    );

    const requireFlag = proxyScriptPath.includes(' ')
      ? `--require="${proxyScriptPath}"`
      : `--require=${proxyScriptPath}`;

    const env = {
      ...process.env,
      NEXT_PUBLIC_SANITY_PROJECT_ID: 'mockempty',
      NEXT_PUBLIC_SANITY_DATASET: 'production',
      NEXT_PUBLIC_SANITY_API_VERSION: '2025-01-01',
      MOCK_SANITY_ORIGIN: mockOrigin,
      NODE_OPTIONS: process.env.NODE_OPTIONS
        ? `${process.env.NODE_OPTIONS} ${requireFlag}`
        : requireFlag,
    };

    try {
      const buildRes = await runProcess(process.execPath, [NEXT_BIN, 'build'], env);
      assert.equal(
        buildRes.code,
        0,
        `Empty-CMS next build failed:\n${buildRes.stdout}\n${buildRes.stderr}`,
      );
      assert.ok(
        mockSanity.receivedQueries.some((q) => q.includes('defined(slug.current)')),
        'Expected next build to query ALL_ARTICLES_QUERY against mock Sanity server',
      );

      const appPort = await getFreePort();
      const server = await startNextServer(appPort, env);
      try {
        const homeRes = await fetch(`${server.baseUrl}/`);
        assert.equal(homeRes.status, 200);
        const homeHtml = await homeRes.text();
        assert.ok(homeHtml.includes('Belum ada artikel yang dipublikasikan saat ini.'));

        const placeholderRes = await fetch(`${server.baseUrl}/artikel/__placeholder__`);
        assert.equal(placeholderRes.status, 404);

        const missingDemoRes = await fetch(`${server.baseUrl}/artikel/ulasan-samsung-galaxy-a56-5g`);
        const missingDemoHtml = await missingDemoRes.text();
        assert.equal(missingDemoHtml.includes('Exynos 1580'), false);
        assert.ok(
          missingDemoHtml.includes('noindex') || missingDemoRes.status === 404,
          'Expected not-found UI / noindex when Sanity returns null',
        );
      } finally {
        await server.stop();
      }
    } finally {
      await mockSanity.close();
    }
  });

  it('builds and serves all routes cleanly in populated fallback mode (unset Sanity env)', async () => {
    const env = {
      ...process.env,
      REVALIDATE_SECRET: 'test-revalidate-secret',
    };
    delete env.NEXT_PUBLIC_SANITY_PROJECT_ID;
    delete env.NEXT_PUBLIC_SANITY_DATASET;
    delete env.NEXT_PUBLIC_SANITY_API_VERSION;
    delete env.MOCK_SANITY_ORIGIN;
    delete env.NODE_OPTIONS;

    const buildRes = await runProcess(process.execPath, [NEXT_BIN, 'build'], env);
    assert.equal(
      buildRes.code,
      0,
      `Populated fallback next build failed:\n${buildRes.stdout}\n${buildRes.stderr}`,
    );

    const appPort = await getFreePort();
    const server = await startNextServer(appPort, env);
    try {
      const okRoutes = [
        { path: '/', needle: 'Ulasan Samsung Galaxy A56 5G' },
        { path: '/artikel/ulasan-samsung-galaxy-a56-5g', needle: 'Exynos 1580' },
        { path: '/kategori/hp', needle: 'HP &amp; Smartphone' },
        { path: '/kategori/hp?harga=3m-5m', needle: 'Belum ada produk HP di rentang harga ini.' },
        { path: '/kategori/hp?harga=under-3m', needle: 'Redmi Note 14' },
        { path: '/tentang', needle: 'GadgetSense' },
        { path: '/disclaimer', needle: 'GadgetSense' },
        { path: '/kebijakan-privasi', needle: 'GadgetSense' },
      ];

      for (const route of okRoutes) {
        const res = await fetch(`${server.baseUrl}${route.path}`);
        assert.equal(res.status, 200, `Expected 200 for ${route.path}`);
        const html = (await res.text()).replace(/<!--[\s\S]*?-->/g, '');
        assert.ok(html.includes(route.needle), `Expected "${route.needle}" in ${route.path}`);
      }

      const placeholderRes = await fetch(`${server.baseUrl}/artikel/__placeholder__`);
      const placeholderHtml = await placeholderRes.text();
      assert.ok(
        placeholderRes.status === 404 ||
          (placeholderRes.status === 200 &&
            placeholderHtml.includes('noindex') &&
            placeholderHtml.includes('Halaman Tidak Ditemukan')),
        `Expected 404 or PPR not-found shell for /artikel/__placeholder__, got ${placeholderRes.status}`,
      );

      const missingArticleRes = await fetch(`${server.baseUrl}/artikel/tidak-ada`);
      const missingArticleHtml = await missingArticleRes.text();
      assert.ok(missingArticleHtml.includes('noindex'));

      const missingCategoryRes = await fetch(`${server.baseUrl}/kategori/tidak-ada`);
      const missingCategoryHtml = await missingCategoryRes.text();
      assert.ok(missingCategoryHtml.includes('noindex'));

      const sitemapRes = await fetch(`${server.baseUrl}/sitemap.xml`);
      assert.equal(sitemapRes.status, 200);
      const sitemapXml = await sitemapRes.text();
      assert.ok(sitemapXml.includes('/artikel/ulasan-samsung-galaxy-a56-5g'));

      const robotsRes = await fetch(`${server.baseUrl}/robots.txt`);
      assert.equal(robotsRes.status, 200);
      const robotsTxt = await robotsRes.text();
      assert.ok(robotsTxt.includes('Sitemap:'));

      const trackRes = await fetch(`${server.baseUrl}/api/track-click`, {
        method: 'POST',
        body: JSON.stringify({ productId: 'hp-samsung-galaxy-a56' }),
      });
      assert.equal(trackRes.status, 204);

      const revalBadSecret = await fetch(`${server.baseUrl}/api/revalidate`, {
        method: 'POST',
        headers: { 'x-revalidate-secret': 'wrong' },
      });
      assert.equal(revalBadSecret.status, 401);

      const revalBadJson = await fetch(`${server.baseUrl}/api/revalidate`, {
        method: 'POST',
        headers: {
          'x-revalidate-secret': 'test-revalidate-secret',
          'content-type': 'application/json',
        },
        body: 'null',
      });
      assert.equal(revalBadJson.status, 400);

      const revalOk = await fetch(`${server.baseUrl}/api/revalidate`, {
        method: 'POST',
        headers: {
          'x-revalidate-secret': 'test-revalidate-secret',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ slug: 'ulasan-samsung-galaxy-a56-5g', category: 'hp' }),
      });
      assert.equal(revalOk.status, 200);
    } finally {
      await server.stop();
    }
  });
});
