export default async function handler(req, res) {
  const backendBase = (
    process.env.VITE_API_URL || 'https://bughunter-chi.vercel.app'
  ).replace(/\/+$/, '');

  const pathParts = Array.isArray(req.query.path)
    ? req.query.path
    : req.query.path
    ? [req.query.path]
    : [];
  const targetUrl = `${backendBase}/${pathParts.join('/')}`;

  try {
    const fetchOptions = {
      method: req.method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (req.method !== 'GET' && req.method !== 'HEAD' && req.body !== undefined) {
      fetchOptions.body =
        typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    }

    const upstream = await fetch(targetUrl, fetchOptions);
    const text = await upstream.text();

    res.status(upstream.status);
    const contentType = upstream.headers.get('content-type');
    if (contentType) {
      res.setHeader('Content-Type', contentType);
    }
    res.send(text);
  } catch (err) {
    res.status(502).json({
      detail: 'Could not reach the backend service from the proxy.',
    });
  }
}
