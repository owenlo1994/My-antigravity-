import { handleVisionRecognize, jsonResponse } from '../../server/apiHandlers.mjs';

export default async function handler(req) {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }
  const body = await req.json().catch(() => ({}));
  return handleVisionRecognize(body, process.env);
}
