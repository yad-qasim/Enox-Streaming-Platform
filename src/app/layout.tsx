import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { env } from "@/lib/env";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${env.APP_NAME} — Stream Movies & TV Shows`,
    template: `%s — ${env.APP_NAME}`,
  },
  description: "Stream your favorite movies and TV shows in HD. Discover trending content, create watchlists, and enjoy a premium cinematic experience.",
  keywords: ["streaming", "movies", "tv shows", "watch online", "enox", "cinema"],
  authors: [{ name: env.APP_NAME }],
  openGraph: {
    title: `${env.APP_NAME} — Stream Movies & TV Shows`,
    description: "Stream your favorite movies and TV shows in HD.",
    type: "website",
    url: env.APP_URL,
    siteName: env.APP_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: `${env.APP_NAME} — Stream Movies & TV Shows`,
    description: "Stream your favorite movies and TV shows in HD.",
  },
  metadataBase: new URL(env.APP_URL),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <meta name="google-adsense-account" content="ca-pub-6941359487695831" />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-HFCY7JJNB5"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-HFCY7JJNB5');
          `}
        </Script>
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6941359487695831"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <Script
          src="https://bancadeltempoidea.org/14/bd30796c4515ae3b1117e69a558c359f"
          data-cfasync="false"
          strategy="afterInteractive"
        />
        <Script
          src="https://aarems.org/1/d95ea3ce8dc53abf3314b2a6cfaa768c"
          data-cfasync="false"
          strategy="afterInteractive"
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Providers>
          <Navbar />
          <main className="flex-1 pt-16">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
