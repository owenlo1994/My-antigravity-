import { handleStatus } from '../../server/apiHandlers.mjs';

export default async function handler() {
  return handleStatus(process.env);
}
