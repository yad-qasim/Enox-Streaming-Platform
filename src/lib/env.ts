import { z } from "zod";

const DEV_SECRET = "dev-only-secret-change-me-000000000000000000000000000000";
const OPTIONAL_ENV_KEYS = [
  "AUTH_GOOGLE_ID",
  "AUTH_GOOGLE_SECRET",
  "AUTH_GITHUB_ID",
  "AUTH_GITHUB_SECRET",
  "TMDB_API_KEY",
  "TMDB_API_READ_ACCESS_TOKEN",
  "PLAYER_BACKUP_DOMAINS",
  "ADMIN_EMAILS",
  "CLOUDFLARE_API_TOKEN",
  "CLOUDFLARE_ZONE_ID",
  "ADSENSE_PUBLISHER_ID",
  "NEXT_PUBLIC_GOOGLE_ENABLED",
  "NEXT_PUBLIC_GITHUB_ENABLED",
  "NEXT_PUBLIC_GOOGLE_ANALYTICS_ID",
  "NEXT_PUBLIC_ADSENSE_CLIENT",
  "NEXT_PUBLIC_ADSTERRA_SCRIPT_BASE",
  "NEXT_PUBLIC_ADSTERRA_LEADERBOARD_KEY",
  "NEXT_PUBLIC_ADSTERRA_MOBILE_BANNER_KEY",
  "NEXT_PUBLIC_ADSTERRA_RECTANGLE_KEY",
  "NEXT_PUBLIC_ADSTERRA_NATIVE_KEY",
  "NEXT_PUBLIC_ADSTERRA_POPUNDER_URL",
  "NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_URL",
] as const;

function normalizedProcessEnv() {
  const source: Record<string, string | undefined> = { ...process.env };
  for (const key of OPTIONAL_ENV_KEYS) {
    if (source[key] === "") delete source[key];
  }
  return source;
}

const envSchema = z.object({
  DATABASE_URL: z.string().min(1).default("mongodb://localhost:27017/enox"),
  NEXTAUTH_SECRET: z.string().min(32).default(DEV_SECRET),
  NEXTAUTH_URL: z.string().url().default("http://localhost:3000"),

  AUTH_GOOGLE_ID: z.string().min(1).optional(),
  AUTH_GOOGLE_SECRET: z.string().min(1).optional(),
  AUTH_GITHUB_ID: z.string().min(1).optional(),
  AUTH_GITHUB_SECRET: z.string().min(1).optional(),

  TMDB_API_KEY: z.string().min(1).optional(),
  TMDB_API_READ_ACCESS_TOKEN: z.string().min(1).optional(),

  PLAYER_PROVIDER_DOMAIN: z.string().min(1).default("vidsrc.to"),
  PLAYER_BACKUP_DOMAINS: z.string().optional(),
  PLAYER_SUBTITLE_LANGUAGE: z.string().regex(/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/i).default("en"),

  ADMIN_EMAILS: z.string().optional(),

  APP_NAME: z.string().min(1).max(80).default("Enox"),
  APP_URL: z.string().url().default("http://localhost:3000"),

  CLOUDFLARE_API_TOKEN: z.string().min(1).optional(),
  CLOUDFLARE_ZONE_ID: z.string().regex(/^[a-f0-9]{32}$/i).optional(),
  ADSENSE_PUBLISHER_ID: z.string().regex(/^ca-pub-\d+$/).optional(),

  NEXT_PUBLIC_GOOGLE_ENABLED: z.string().optional(),
  NEXT_PUBLIC_GITHUB_ENABLED: z.string().optional(),
  NEXT_PUBLIC_GOOGLE_ANALYTICS_ID: z.string().regex(/^G-[A-Z0-9]+$/i).optional(),
  NEXT_PUBLIC_ADSENSE_CLIENT: z.string().regex(/^ca-pub-\d+$/).optional(),
  NEXT_PUBLIC_ADSTERRA_SCRIPT_BASE: z.string().url().optional(),
  NEXT_PUBLIC_ADSTERRA_LEADERBOARD_KEY: z.string().regex(/^[a-f0-9]{16,64}$/i).optional(),
  NEXT_PUBLIC_ADSTERRA_MOBILE_BANNER_KEY: z.string().regex(/^[a-f0-9]{16,64}$/i).optional(),
  NEXT_PUBLIC_ADSTERRA_RECTANGLE_KEY: z.string().regex(/^[a-f0-9]{16,64}$/i).optional(),
  NEXT_PUBLIC_ADSTERRA_NATIVE_KEY: z.string().regex(/^[a-f0-9]{16,64}$/i).optional(),
  NEXT_PUBLIC_ADSTERRA_POPUNDER_URL: z.string().url().optional(),
  NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_URL: z.string().url().optional(),
});

export type Env = z.infer<typeof envSchema>;

function assertSecureProductionConfig(env: Env) {
  const isProductionBuild = process.env.NEXT_PHASE === "phase-production-build";
  if (process.env.NODE_ENV !== "production" || isProductionBuild) return;

  const errors: string[] = [];

  if (!process.env.NEXTAUTH_SECRET || process.env.NEXTAUTH_SECRET.length < 32 || process.env.NEXTAUTH_SECRET.includes("replace-with")) {
    errors.push("NEXTAUTH_SECRET must be set to at least 32 random characters");
  }
  if (!process.env.DATABASE_URL) {
    errors.push("DATABASE_URL must be set");
  }
  if (!process.env.TMDB_API_KEY && !process.env.TMDB_API_READ_ACCESS_TOKEN) {
    errors.push("TMDB_API_KEY or TMDB_API_READ_ACCESS_TOKEN must be set");
  }
  if (!env.NEXTAUTH_URL.startsWith("https://")) {
    errors.push("NEXTAUTH_URL must use HTTPS in production");
  }
  if (!env.APP_URL.startsWith("https://")) {
    errors.push("APP_URL must use HTTPS in production");
  }
  if (Boolean(env.AUTH_GOOGLE_ID) !== Boolean(env.AUTH_GOOGLE_SECRET)) {
    errors.push("AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET must be configured together");
  }
  if (Boolean(env.AUTH_GITHUB_ID) !== Boolean(env.AUTH_GITHUB_SECRET)) {
    errors.push("AUTH_GITHUB_ID and AUTH_GITHUB_SECRET must be configured together");
  }
  if (env.NEXT_PUBLIC_GOOGLE_ENABLED === "true" && (!env.AUTH_GOOGLE_ID || !env.AUTH_GOOGLE_SECRET)) {
    errors.push("NEXT_PUBLIC_GOOGLE_ENABLED requires Google OAuth credentials");
  }
  if (env.NEXT_PUBLIC_GITHUB_ENABLED === "true" && (!env.AUTH_GITHUB_ID || !env.AUTH_GITHUB_SECRET)) {
    errors.push("NEXT_PUBLIC_GITHUB_ENABLED requires GitHub OAuth credentials");
  }
  if (Boolean(env.CLOUDFLARE_API_TOKEN) !== Boolean(env.CLOUDFLARE_ZONE_ID)) {
    errors.push("CLOUDFLARE_API_TOKEN and CLOUDFLARE_ZONE_ID must be configured together");
  }

  if (errors.length > 0) {
    throw new Error(`Invalid production environment configuration: ${errors.join("; ")}`);
  }
}

function loadEnv(): Env {
  const env = envSchema.parse(normalizedProcessEnv());
  assertSecureProductionConfig(env);
  return env;
}

export const env = loadEnv();

export const playerConfig = {
  domain: env.PLAYER_PROVIDER_DOMAIN,
  backupDomains: env.PLAYER_BACKUP_DOMAINS
    ? env.PLAYER_BACKUP_DOMAINS.split(",").map((domain) => domain.trim()).filter(Boolean)
    : [],
  subtitleLanguage: env.PLAYER_SUBTITLE_LANGUAGE,
};

export const adminEmails = env.ADMIN_EMAILS
  ? env.ADMIN_EMAILS.split(",").map((email) => email.trim().toLowerCase()).filter(Boolean)
  : [];
