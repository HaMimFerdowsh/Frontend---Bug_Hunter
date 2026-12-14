async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export default async function handler(req, res) {
  const backendBase = (
    process.env.VITE_API_URL || 'https://bughunter-chi.vercel.app'
  ).replace(/\/+$/, '');

  // Extract path directly from req.url (more reliable than req.query.path on non-Next Vercel functions)
  const rawUrl = req.url || '/';
  const upstreamPath = rawUrl.replace(/^\/api(?=\/|$|\?)/, '') || '/';
  const targetUrl = `${backendBase}${upstreamPath.startsWith('/') ? '' : '/'}${upstreamPath}`;

  try {
    const fetchOptions = {
      method: req.method,
      headers: {
        'Content-Type': req.headers['content-type'] || 'application/json',
      },
    };

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      if (req.body !== undefined) {
        fetchOptions.body =
          typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      } else {
        const rawBody = await readRawBody(req);
        if (rawBody) {
          fetchOptions.body = rawBody;
        }
      }
    }

    const upstream = await fetch(targetUrl, fetchOptions);
    const text = await upstream.text();

    res.status(upstream.status);
    const contentType = upstream.headers.get('content-type');
    if (contentType) {
      res.setHeader('Content-Type', contentType);
    }
    res.send(text);
  } catch {
    res.status(502).json({
      detail: 'Could not reach the backend service from the proxy.',
    });
  }
}
