// The store operates in Colombia. Vercel servers run in UTC, so every date/time
// shown or grouped by "day" must be computed explicitly in this time zone.
export const STORE_TZ = 'America/Bogota';

// YYYY-MM-DD of the given instant in the store's time zone
export function storeDateISO(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: STORE_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
}

export function storeTimeString(date = new Date()) {
  return date.toLocaleTimeString('es-CO', {
    timeZone: STORE_TZ,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

// Older sale records only have `date` (UTC YYYY-MM-DD) and `timestamp`
// (UTC time like "07:15:32 p. m."). Rebuild the real instant from those.
function legacyCreatedAt(sale) {
  if (!sale.date || !sale.timestamp) return null;
  const m = String(sale.timestamp).match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap])?/i);
  if (!m) return null;

  let hours = parseInt(m[1], 10);
  const minutes = parseInt(m[2], 10);
  const seconds = m[3] ? parseInt(m[3], 10) : 0;
  const meridiem = m[4] ? m[4].toLowerCase() : null;
  if (meridiem === 'p' && hours < 12) hours += 12;
  if (meridiem === 'a' && hours === 12) hours = 0;

  const [y, mo, d] = sale.date.split('-').map(Number);
  if (!y || !mo || !d) return null;
  const ms = Date.UTC(y, mo - 1, d, hours, minutes, seconds);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

// Ensures every sale has `createdAt` (ISO instant) and a `date` / `timestamp`
// expressed in the store's time zone.
export function normalizeSale(sale) {
  if (!sale || typeof sale !== 'object') return sale;
  const createdAt = sale.createdAt || legacyCreatedAt(sale);
  if (!createdAt) return sale;
  const instant = new Date(createdAt);
  return {
    ...sale,
    createdAt,
    date: storeDateISO(instant),
    timestamp: storeTimeString(instant)
  };
}
