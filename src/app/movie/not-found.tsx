import { notFound } from "next/navigation";
import { tmdb } from "@/lib/tmdb";

export default async function MovieNotFound() {
  return notFound();
}
