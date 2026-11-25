import { handleVisionRecognize } from '../../server/apiHandlers.mjs';
import { readJsonBody, sendWebResponse } from '../../server/vercelAdapter.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }
  const body = await readJsonBody(req);
  const response = await handleVisionRecognize(body, process.env);
  return sendWebResponse(response, res);
}
