import { Hono } from 'hono';
import { securityHeaders } from './middleware/security';
import { rateLimiter } from './middleware/rateLimit';
import { Layout } from './components/Layout';
import { App } from './components/App';
import { parseHandler } from './handlers/parse';
import { aiSuggestHandler } from './handlers/ai-suggest';
import { inferCountry } from './geo/infer';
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

app.notFound((c) => c.json({ error: 'Not found' }, 404));

app.onError((err, c) => {
  console.error('Unhandled error:', err);
  return c.json({ error: 'Internal server error' }, 500);
});

export default app;
