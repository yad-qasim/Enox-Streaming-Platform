export const clientConfig = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "Enox",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  googleEnabled: Boolean(process.env.NEXT_PUBLIC_GOOGLE_ENABLED),
  githubEnabled: Boolean(process.env.NEXT_PUBLIC_GITHUB_ENABLED),
};
