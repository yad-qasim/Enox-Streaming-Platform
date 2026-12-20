import { auth } from "@/lib/auth";
import { WatchHistory } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { Types } from "mongoose";
import { MediaCard } from "@/components/media-card";
import { LocalList } from "@/components/local-list";
import { AdRectangle } from "@/components/ads";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "History",
  description: "Your watch history on Enox.",
};

export default async function HistoryPage() {
  const session = await auth();

  if (!session?.user?.id) {
    return <LocalList type="history" />;
  }

  await connectDB();
  const userId = new Types.ObjectId(session.user.id);
  const history = await WatchHistory.find({ userId }).sort({ createdAt: -1 }).limit(50).lean();

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 pb-12">
      <h1 className="text-3xl font-black tracking-tight mb-6">Watch History</h1>

      {history.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground text-lg">No watch history yet</p>
          <p className="text-muted-foreground text-sm mt-2">
            Start watching to see your history here
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {history.map((item) => (
            <MediaCard
              key={`${item.tmdbId}-${item.mediaType}-${item._id}`}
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
