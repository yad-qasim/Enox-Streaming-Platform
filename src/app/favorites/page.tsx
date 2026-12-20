import { auth } from "@/lib/auth";
import { Favorite } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { Types } from "mongoose";
import { MediaCard } from "@/components/media-card";
import { LocalList } from "@/components/local-list";
import { AdRectangle } from "@/components/ads";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Favorites",
  description: "Your favorite movies and TV shows on Enox.",
};

export default async function FavoritesPage() {
  const session = await auth();

  if (!session?.user?.id) {
    return <LocalList type="favorites" />;
  }

  await connectDB();
  const userId = new Types.ObjectId(session.user.id);
  const favorites = await Favorite.find({ userId }).sort({ createdAt: -1 }).lean();

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 pb-12">
      <h1 className="text-3xl font-black tracking-tight mb-6">Favorites</h1>

      {favorites.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground text-lg">No favorites yet</p>
          <p className="text-muted-foreground text-sm mt-2">
            Browse and add movies or TV shows to your favorites
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {favorites.map((item) => (
            <MediaCard
              key={`${item.tmdbId}-${item.mediaType}`}
              id={item.tmdbId}
              mediaType={item.mediaType as "movie" | "tv"}
              title={item.title}
              posterPath={item.posterPath}
            />
          ))}
        </div>
      )}

      <AdRectangle />
    </div>
  );
}
