// Matches Django backend password regex in views.py
export const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export const PASSWORD_RULES_MESSAGE =
  'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character (@$!%*?&).';

/**
 * Resolves profile picture URLs returned by Django (`http://localhost:8000/media/...` or `/media/...`)
 * so they work cleanly both with Vite's `/media` dev proxy and direct backend URLs.
 */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('/media/')) return url;
  try {
    const parsed = new URL(url);
    if (parsed.pathname.startsWith('/media/')) {
      return parsed.pathname;
    }
  } catch {
    // Keep original URL if not parseable
  }
  return url;
}

export function getOverallRisk(
  safeCount: number,
  moderateCount: number,
  dangerousCount: number
): 'Safe' | 'Moderate' | 'Dangerous' {
  if (dangerousCount > 0) return 'Dangerous';
  if (moderateCount > 0) return 'Moderate';
  if (safeCount > 0) return 'Safe';
  return 'Safe';
}

export function classifyIngredientLocally(name: string): 'Safe' | 'Moderate' | 'Dangerous' {
  const lower = name.trim().toLowerCase();
  const dangerous = ['sugar', 'maltodextrin', 'aspartame', 'high fructose corn syrup'];
  const moderate = ['palm oil', 'soy lecithin', 'citric acid'];
  if (dangerous.includes(lower)) return 'Dangerous';
  if (moderate.includes(lower)) return 'Moderate';
  return 'Safe';
}
