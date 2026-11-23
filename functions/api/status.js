import { handleStatus } from '../../server/apiHandlers.mjs';

export async function onRequestGet(context) {
  return handleStatus(context.env);
}
