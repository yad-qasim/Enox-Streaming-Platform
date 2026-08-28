import { classifyEpisode } from "@/lib/episode-classify";
import type { TMDBEpisode } from "@/lib/tmdb";
import { Star } from "lucide-react";

interface EpisodeBadgeProps {
  episode: TMDBEpisode;
  className?: string;
}

export function EpisodeBadge({ episode, className = "" }: EpisodeBadgeProps) {
  const classification = classifyEpisode(episode);
  const hasRating = episode.vote_count > 0 && episode.vote_average > 0;

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {hasRating && (
        <span
          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-black/60 backdrop-blur-sm text-white border border-white/10"
          title={`TMDB rating: ${episode.vote_average.toFixed(1)}/10 (${episode.vote_count} votes)`}
        >
          <Star className="h-2.5 w-2.5 text-amber-400 fill-amber-400" />
          {episode.vote_average.toFixed(1)}
        </span>
      )}
      {classification.type !== "essential" && (
        <span
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${classification.badgeClass}`}
          title={classification.description}
        >
          {classification.label}
        </span>
      )}
    </div>
  );
}
