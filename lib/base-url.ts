const LOCAL_BASE_URL = "http://localhost:3000";
const isProduction = process.env.NODE_ENV === "production";

function normalizeUrl(url: string): string {
  return url.replace(/\/$/, "");
}

function isLocalhostLike(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "0.0.0.0" ||
      parsed.hostname === "::1"
    );
  } catch {
    return false;
  }
}

function getPreferredEnvUrl(): string | undefined {
  const candidates = [
    process.env.NEXT_PUBLIC_BASE_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.BETTER_AUTH_URL,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const normalized = normalizeUrl(candidate);
    if (isProduction && isLocalhostLike(normalized)) {
      continue;
    }
    return normalized;
  }

  return undefined;
}

function vercelHostUrl(host: string | undefined): string | undefined {
  return host ? normalizeUrl(`https://${host}`) : undefined;
}

export function getBaseUrl(): string {
  // An explicit URL wins in production, so the custom domain is used rather
  // than the per-deployment *.vercel.app host. Set it for Production only on
  // Vercel; previews then fall through to their own VERCEL_URL.
  const envUrl = isProduction ? getPreferredEnvUrl() : undefined;
  if (envUrl) return envUrl;

  const vercelUrl = vercelHostUrl(process.env.VERCEL_URL);
  if (vercelUrl) return vercelUrl;

  if (!isProduction) return LOCAL_BASE_URL;

  throw new Error(
    "Unable to resolve a valid production base URL. Set NEXT_PUBLIC_BASE_URL, NEXT_PUBLIC_SITE_URL, or BETTER_AUTH_URL.",
  );
}

export function getSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (envUrl) return normalizeUrl(envUrl);

  return getBaseUrl();
}

/**
 * Origins Better Auth accepts sign-in requests from: the configured site, the
 * project's production domain, this deployment's own host, and the original
 * vercel.app alias. Localhost only outside production. Server-only.
 */
export function getTrustedOrigins(): string[] {
  const origins = [
    getSiteUrl(),
    getBaseUrl(),
    vercelHostUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL),
    vercelHostUrl(process.env.VERCEL_URL),
    "https://thureinhtet-portfolio.vercel.app",
    isProduction ? undefined : LOCAL_BASE_URL,
  ];
  return [...new Set(origins.filter((origin) => origin !== undefined))];
}
