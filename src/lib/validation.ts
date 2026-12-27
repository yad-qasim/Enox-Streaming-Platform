import { z } from "zod";
import { Types } from "mongoose";

export const mediaTypeSchema = z.enum(["movie", "tv"]);
export const tmdbIdSchema = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
export const titleSchema = z.string().trim().min(1).max(300);
export const imagePathSchema = z.string().trim().max(300).nullable().optional();
export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const mediaPayloadSchema = z.object({
  tmdbId: tmdbIdSchema,
  mediaType: mediaTypeSchema,
  title: titleSchema,
  posterPath: imagePathSchema,
  backdropPath: imagePathSchema,
});

export function parseBoundedInt(
  value: string | null,
  fallback: number,
  min: number,
  max: number
): number {
  const parsed = Number(value ?? fallback);
  if (!Number.isInteger(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export function parseTmdbId(value: string | null | undefined): number | null {
  if (!value) return null;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0 || parsed > Number.MAX_SAFE_INTEGER) return null;
  return parsed;
}

export function toObjectId(value: string | null | undefined): Types.ObjectId | null {
  if (!value || !Types.ObjectId.isValid(value)) return null;
  return new Types.ObjectId(value);
}

export function isValidHttpsUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidYouTubeKey(value: string | null | undefined): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{6,20}$/.test(value);
}
