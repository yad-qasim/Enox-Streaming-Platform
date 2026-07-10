import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Calendar, MapPin, User } from "lucide-react";
import { tmdb } from "@/lib/tmdb";
import { MediaCard } from "@/components/media-card";
import { Carousel } from "@/components/carousel";
import { formatDate, truncate } from "@/lib/utils";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const person = await tmdb.person.details(Number(id));
    return {
      title: person.name,
      description: truncate(person.biography || `${person.name} - ${person.known_for_department}`, 160),
      openGraph: {
        title: `${person.name} — Enox`,
        description: truncate(person.biography || "", 160),
        images: person.profile_path ? [tmdb.image.profile(person.profile_path, "original")!] : [],
      },
    };
  } catch {
    return { title: "Person Not Found" };
  }
}

export default async function PersonPage({ params }: PageProps) {
  const { id } = await params;
  const personId = Number(id);

  let person;
  let credits;
  try {
    [person, credits] = await Promise.all([
      tmdb.person.details(personId),
      tmdb.person.combinedCredits(personId),
    ]);
  } catch {
    notFound();
  }

  const profileImage = tmdb.image.profile(person.profile_path, "w300");
  const movieCast = (credits.cast || [])
    .filter((c) => c.media_type === "movie")
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
    .slice(0, 20);
  const tvCast = (credits.cast || [])
    .filter((c) => c.media_type === "tv")
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
    .slice(0, 20);

  return (
    <div className="min-h-screen">
      <div className="relative h-[40vh] min-h-[300px] w-full overflow-hidden bg-gradient-to-b from-primary/10 to-background">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="relative -mt-32 px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex flex-col sm:flex-row gap-6 max-w-6xl mx-auto">
          <div className="shrink-0 mx-auto sm:mx-0">
            <div className="relative w-32 h-48 sm:w-40 sm:h-60 rounded-2xl overflow-hidden shadow-2xl border border-border">
              {profileImage ? (
                <Image src={profileImage} alt={person.name} fill sizes="200px" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center bg-muted">
                  <User className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{person.name}</h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              {person.birthday && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" /> {formatDate(person.birthday)}
                  {person.deathday && ` — ${formatDate(person.deathday)}`}
                </span>
              )}
              {person.place_of_birth && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" /> {person.place_of_birth}
                </span>
              )}
              {person.known_for_department && (
                <span className="rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-medium">
                  {person.known_for_department}
                </span>
              )}
            </div>

            {person.also_known_as && person.also_known_as.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {person.also_known_as.slice(0, 5).map((alias) => (
                  <span key={alias} className="text-xs text-muted-foreground bg-white/5 px-2 py-1 rounded">
                    {alias}
                  </span>
                ))}
              </div>
            )}

            {person.biography && (
              <p className="text-foreground/80 leading-relaxed max-w-3xl whitespace-pre-line">{person.biography}</p>
            )}
          </div>
        </div>

        <div className="max-w-6xl mx-auto mt-12 space-y-8">
          {movieCast.length > 0 && (
            <Carousel title="Movies">
              {movieCast.map((item) => (
                <MediaCard
                  key={`movie-${item.id}`}
                  id={item.id}
                  mediaType="movie"
                  title={item.title || "Unknown"}
                  posterPath={item.poster_path}
                  releaseDate={item.release_date}
                />
              ))}
            </Carousel>
          )}

          {tvCast.length > 0 && (
            <Carousel title="TV Shows">
              {tvCast.map((item) => (
                <MediaCard
                  key={`tv-${item.id}`}
                  id={item.id}
                  mediaType="tv"
                  title={item.name || "Unknown"}
                  posterPath={item.poster_path}
                  releaseDate={item.first_air_date}
                />
              ))}
            </Carousel>
          )}
        </div>
      </div>
    </div>
  );
}
