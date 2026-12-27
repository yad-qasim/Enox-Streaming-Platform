import NextAuth from "next-auth";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import { MongoClient } from "mongodb";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { User } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { env, adminEmails } from "@/lib/env";
import { getClientIP, rateLimit } from "@/lib/rate-limit";

const client = new MongoClient(env.DATABASE_URL);

const isProduction = process.env.NODE_ENV === "production";
const cookiePrefix = isProduction ? "__Secure-" : "";
const cookieSecure = isProduction;

const secureCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: cookieSecure,
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: MongoDBAdapter(client),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  cookies: {
    sessionToken: {
      name: `${cookiePrefix}authjs.session-token`,
      options: secureCookieOptions,
    },
    callbackUrl: {
      name: `${cookiePrefix}authjs.callback-url`,
      options: secureCookieOptions,
    },
    csrfToken: {
      name: `${cookiePrefix}authjs.csrf-token`,
      options: secureCookieOptions,
    },
    pkceCodeVerifier: {
      name: `${cookiePrefix}authjs.pkce-code-verifier`,
      options: secureCookieOptions,
    },
    state: {
      name: `${cookiePrefix}authjs.state`,
      options: secureCookieOptions,
    },
    nonce: {
      name: `${cookiePrefix}authjs.nonce`,
      options: secureCookieOptions,
    },
  },
  providers: [
    ...(env.AUTH_GOOGLE_ID && env.AUTH_GOOGLE_SECRET
      ? [
          Google({
            clientId: env.AUTH_GOOGLE_ID,
            clientSecret: env.AUTH_GOOGLE_SECRET,
            authorization: {
              params: {
                redirect_uri: `${env.NEXTAUTH_URL}/api/auth/callback/google`,
              },
            },
          }),
        ]
      : []),
    ...(env.AUTH_GITHUB_ID && env.AUTH_GITHUB_SECRET
      ? [
          GitHub({
            clientId: env.AUTH_GITHUB_ID,
            clientSecret: env.AUTH_GITHUB_SECRET,
          }),
        ]
      : []),
    Credentials({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = typeof credentials?.email === "string"
          ? credentials.email.trim().toLowerCase()
          : undefined;
        const password = typeof credentials?.password === "string"
          ? credentials.password
          : undefined;
        if (!email || !password || email.length > 320 || password.length > 100) return null;

        await connectDB();
        const user = await User.findOne({ email }).select("+password");
        if (!user?.password) return null;

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return null;

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          isGuest: user.isGuest,
        };
      },
    }),
    Credentials({
      id: "guest",
      name: "Guest",
      credentials: {},
      async authorize(_credentials, request) {
        const limit = rateLimit(`guest:${getClientIP(request)}`, 10);
        if (!limit.success) return null;

        await connectDB();
        const user = await User.create({
          name: "Guest",
          email: `guest-${randomUUID()}@guest.enox`,
          isGuest: true,
          role: "user",
          guestExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });
        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          isGuest: user.isGuest,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "user";
        token.isGuest = user.isGuest ?? false;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const email = (session.user.email ?? "").toLowerCase();
        session.user.id = token.id as string;
        session.user.role = (token.role as string) ?? "user";
        session.user.isGuest = (token.isGuest as boolean) ?? false;
        session.user.isAdmin = session.user.role === "admin" || adminEmails.includes(email);
      }
      return session;
    },
  },
  trustHost: true,
});
