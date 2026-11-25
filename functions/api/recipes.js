import { handleRecipesCatalog } from '../../server/apiHandlers.mjs';

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const query = Object.fromEntries(url.searchParams.entries());
  return handleRecipesCatalog(query);
}
