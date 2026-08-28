"use client";

import { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import { MediaCard } from "@/components/media-card";

interface RecItem {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  overview: string;
}

interface RecSection {
  title: string;
  items: RecItem[];
}

export function PersonalizedRecommendations() {
  const [sections, setSections] = useState<RecSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/recommendations")
      .then((res) => res.json())
      .then((data) => {
        setSections(data.sections ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(2)].map((_, i) => (
          <section key={i} className="relative">
            <div className="flex items-center gap-2 mb-4 px-4 sm:px-6 lg:px-8">
              <div className="h-5 w-40 rounded skeleton" />
            </div>
            <div className="flex gap-4 overflow-x-auto hide-scrollbar px-4 sm:px-6 lg:px-8 pb-4">
              {[...Array(8)].map((_, j) => (
                <div key={j} className="w-[140px] sm:w-[180px] md:w-[200px] shrink-0">
                  <div className="aspect-[2/3] rounded-2xl skeleton" />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    );
  }

  if (sections.length === 0) return null;

  return (
    <div className="space-y-6">
      {sections.map((section, si) => (
        <section key={si} className="relative">
          <div className="flex items-center gap-2 mb-4 px-4 sm:px-6 lg:px-8">
            <Sparkles className="h-4 w-4 text-primary" />
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">{section.title}</h2>
          </div>
          <div className="flex gap-4 overflow-x-auto hide-scrollbar scroll-smooth px-4 sm:px-6 lg:px-8 pb-4">
            {section.items.slice(0, 20).map((item, i) => (
              <MediaCard
                key={`${section.title}-${item.id}-${i}`}
                id={item.id}
                mediaType={item.name ? "tv" : "movie"}
                title={item.title || item.name || "Unknown"}
                posterPath={item.poster_path}
                releaseDate={item.release_date || item.first_air_date}
                voteAverage={item.vote_average}
                overview={item.overview}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
