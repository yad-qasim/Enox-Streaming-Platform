import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  NEXTAUTH_SECRET: z.string().min(1),
  NEXTAUTH_URL: z.string().min(1),

  AUTH_GOOGLE_ID: z.string().optional(),
  AUTH_GOOGLE_SECRET: z.string().optional(),
  AUTH_GITHUB_ID: z.string().optional(),
  AUTH_GITHUB_SECRET: z.string().optional(),

  TMDB_API_KEY: z.string().min(1),
  TMDB_API_READ_ACCESS_TOKEN: z.string().optional(),

  PLAYER_PROVIDER_DOMAIN: z.string().default("vidsrc.to"),
  PLAYER_BACKUP_DOMAINS: z.string().default(""),
  PLAYER_SUBTITLE_LANGUAGE: z.string().default("en"),

  ADMIN_EMAILS: z.string().default(""),

  APP_NAME: z.string().default("Enox"),
  APP_URL: z.string().min(1).default("http://localhost:3000"),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error("Invalid environment variables:", result.error.flatten().fieldErrors);
    throw new Error("Invalid environment variables. Check .env file.");
  }

  return result.data;
}

export const env = loadEnv();

export const playerConfig = {
  domain: env.PLAYER_PROVIDER_DOMAIN,
  backupDomains: env.PLAYER_BACKUP_DOMAINS
    ? env.PLAYER_BACKUP_DOMAINS.split(",").map((d) => d.trim()).filter(Boolean)
    : [],
  subtitleLanguage: env.PLAYER_SUBTITLE_LANGUAGE,
};

export const adminEmails = env.ADMIN_EMAILS
  ? env.ADMIN_EMAILS.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
  : [];

export const authConfig = {
  google: {
    clientId: env.AUTH_GOOGLE_ID,
    clientSecret: env.AUTH_GOOGLE_SECRET,
    enabled: Boolean(env.AUTH_GOOGLE_ID && env.AUTH_GOOGLE_SECRET),
  },
  github: {
    clientId: env.AUTH_GITHUB_ID,
    clientSecret: env.AUTH_GITHUB_SECRET,
    enabled: Boolean(env.AUTH_GITHUB_ID && env.AUTH_GITHUB_SECRET),
  },
};
