import { handleRecipesCatalog } from '../server/apiHandlers.mjs';
import { sendWebResponse } from '../server/vercelAdapter.mjs';

export default async function handler(req, res) {
  const url = new URL(req.url || '/api/recipes', 'http://localhost');
  const query = Object.fromEntries(url.searchParams.entries());
  const response = await handleRecipesCatalog(query);
  return sendWebResponse(response, res);
}
