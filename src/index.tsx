import { Hono } from 'hono';
import { securityHeaders } from './middleware/security';
import { rateLimiter } from './middleware/rateLimit';
import { Layout } from './components/Layout';
import { App } from './components/App';
import { parseHandler } from './handlers/parse';
import { aiSuggestHandler } from './handlers/ai-suggest';
import { inferCountry } from './geo/infer';
import { getOgImageBytes } from './assets/og-image';
import type { Env } from './types';

const app = new Hono<{ Bindings: Env }>();

app.use('*', securityHeaders());
app.use('/api/*', rateLimiter());

app.get('/', (c) => {
  const country = inferCountry(c.req.raw);
  const html = (
    <Layout>
      <App inferredCountry={country} />
    </Layout>
  );
  return c.html(html);
});

app.post('/api/parse', parseHandler);
app.post('/api/ai-suggest', aiSuggestHandler);

app.get('/health', (c) => c.json({ status: 'ok', timestamp: Date.now() }));

// PWA manifest
app.get('/manifest.json', (c) => {
  return c.json({
    name: 'wa.me it all',
    short_name: 'wa.me',
    description: 'Convert any phone number to a WhatsApp chat link',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#25D366',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  });
});

// Service worker - online-first, minimal caching
app.get('/sw.js', (c) => {
  c.header('Content-Type', 'application/javascript');
  c.header('Cache-Control', 'no-cache');
  return c.body(`
self.addEventListener('install', function(e) {
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(clients.claim());
});

self.addEventListener('fetch', function(e) {
  e.respondWith(fetch(e.request));
});
`);
});

// Favicon
app.get('/favicon.ico', (c) => {
  c.header('Content-Type', 'image/svg+xml');
  c.header('Cache-Control', 'public, max-age=86400');
  return c.body(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
<rect width="32" height="32" rx="6" fill="#25D366"/>
<text x="16" y="24" text-anchor="middle" font-family="system-ui" font-size="20" font-weight="bold" fill="white">W</text>
</svg>`);
});

// Simple SVG icon
app.get('/icon-192.png', (c) => {
  c.header('Content-Type', 'image/svg+xml');
  return c.body(`<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192">
<rect width="192" height="192" rx="32" fill="#25D366"/>
<text x="96" y="130" text-anchor="middle" font-family="system-ui" font-size="100" fill="white">W</text>
</svg>`);
});

app.get('/icon-512.png', (c) => {
  c.header('Content-Type', 'image/svg+xml');
  return c.body(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<rect width="512" height="512" rx="64" fill="#25D366"/>
<text x="256" y="340" text-anchor="middle" font-family="system-ui" font-size="280" fill="white">W</text>
</svg>`);
});

// OG social share image - Generated with Nano Banana (Gemini 2.5 Flash Image)
app.get('/og-image.jpg', () => {
  return new Response(getOgImageBytes(), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=604800',
    },
  });
});

app.notFound((c) => c.json({ error: 'Not found' }, 404));

app.onError((err, c) => {
  console.error('Unhandled error:', err);
  return c.json({ error: 'Internal server error' }, 500);
});

export default app;
