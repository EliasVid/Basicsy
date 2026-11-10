import { getRedisClient } from './_redis.js';
import { normalizeSale } from './_time.js';
import { verifyAdmin } from './_auth.js';

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    return response.status(405).json({ error: 'Method not allowed' });
  }

  // ADMIN CHECK
  try {
    verifyAdmin(request);
  } catch {
    return response.status(401).json({ error: "Unauthorized" });
  }

  try {
    const redis = getRedisClient();

    // Full history (newest first) so daily/monthly totals are complete;
    // the page only renders the most recent rows in the table.
    const sales = await redis.lrange('sales:history', 0, -1);

    const parsedSales = sales.map(item =>
      normalizeSale(typeof item === 'string' ? JSON.parse(item) : item)
    );

    return response.status(200).json(parsedSales);

  } catch (error) {
    return response.status(500).json({ error: error.message });
  }
}