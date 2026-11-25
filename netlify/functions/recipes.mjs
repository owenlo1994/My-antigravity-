import { handleRecipesCatalog } from '../../server/apiHandlers.mjs';

export default async (req) => {
  const url = new URL(req.url);
  const query = Object.fromEntries(url.searchParams.entries());
  return handleRecipesCatalog(query);
};
