import { getRedisClient } from './_redis.js';
import { normalizeSale } from './_time.js';
import { verifyAdmin } from './_auth.js';

export default async function handler(req, res) {
    // ADMIN CHECK
    try {
        verifyAdmin(req);
    } catch {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
        const redis = getRedisClient();

        const sales = await redis.lrange('sales:history', 0, -1);

        const parsedSales = sales.map(sale =>
            normalizeSale(typeof sale === 'string'
                ? JSON.parse(sale)
                : sale)
        );

        res.status(200).json(parsedSales);

    } catch (err) {
        console.error(err);

        res.status(500).json({
            error: err.message
        });
    }
}