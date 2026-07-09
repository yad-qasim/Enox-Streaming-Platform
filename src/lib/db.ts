import mongoose from "mongoose";

const MONGODB_URI = process.env.DATABASE_URL ?? "mongodb://localhost:27017/enox";

let cached = (global as Record<string, unknown>).mongoose;

if (!cached) {
  cached = (global as Record<string, unknown>).mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if ((cached as { conn: typeof mongoose | null }).conn) return (cached as { conn: typeof mongoose | null }).conn;

  if (!(cached as { promise: Promise<typeof mongoose> | null }).promise) {
    (cached as { promise: Promise<typeof mongoose> | null }).promise = mongoose
      .connect(MONGODB_URI)
      .then((m) => m);
  }

  (cached as { conn: typeof mongoose | null }).conn = await (cached as { promise: Promise<typeof mongoose> }).promise;
  return (cached as { conn: typeof mongoose | null }).conn;
}

export { mongoose };
