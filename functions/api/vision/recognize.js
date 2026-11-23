import { handleVisionRecognize } from '../../../server/apiHandlers.mjs';

export async function onRequestPost(context) {
  const body = await context.request.json().catch(() => ({}));
  return handleVisionRecognize(body, context.env);
}
