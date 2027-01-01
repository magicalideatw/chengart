const WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS = 5;

const hitsByIp = new Map<string, number[]>();

function pruneExpiredHits(now: number) {
  for (const [ip, timestamps] of hitsByIp) {
    const recentHits = timestamps.filter(
      (timestamp) => now - timestamp < WINDOW_MS,
    );
    if (recentHits.length === 0) {
      hitsByIp.delete(ip);
    } else {
      hitsByIp.set(ip, recentHits);
    }
  }
}

export function consumePublicFormRateLimit(ip: string): boolean {
  const now = Date.now();
  pruneExpiredHits(now);
  const recentHits = (hitsByIp.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < WINDOW_MS,
  );

  if (recentHits.length >= MAX_SUBMISSIONS) {
    hitsByIp.set(ip, recentHits);
    return false;
  }

  recentHits.push(now);
  hitsByIp.set(ip, recentHits);
  return true;
}
