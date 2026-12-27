function enabled(value: string | undefined): boolean {
  return value === "true" || value === "1";
}

export const clientConfig = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "Enox",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  googleEnabled: enabled(process.env.NEXT_PUBLIC_GOOGLE_ENABLED),
  githubEnabled: enabled(process.env.NEXT_PUBLIC_GITHUB_ENABLED),
  analyticsId: process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID,
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT,
  adsterra: {
    scriptBase: process.env.NEXT_PUBLIC_ADSTERRA_SCRIPT_BASE,
    leaderboardKey: process.env.NEXT_PUBLIC_ADSTERRA_LEADERBOARD_KEY,
    mobileBannerKey: process.env.NEXT_PUBLIC_ADSTERRA_MOBILE_BANNER_KEY,
    rectangleKey: process.env.NEXT_PUBLIC_ADSTERRA_RECTANGLE_KEY,
    nativeKey: process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_KEY,
    popunderUrl: process.env.NEXT_PUBLIC_ADSTERRA_POPUNDER_URL,
    socialBarUrl: process.env.NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_URL,
  },
};
