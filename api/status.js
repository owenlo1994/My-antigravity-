import { handleStatus } from '../server/apiHandlers.mjs';
import { sendWebResponse } from '../server/vercelAdapter.mjs';

export default async function handler(_req, res) {
  const response = await handleStatus(process.env);
  return sendWebResponse(response, res);
}
