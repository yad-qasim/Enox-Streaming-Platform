import { resolveUniverseCards } from "@/lib/universes";
import { UniversesGrid } from "./universes-grid";
import { AdRectangle } from "@/components/ads";

export const metadata = {
  title: "Universes - Enoxx",
  description: "Explore interconnected film and television universes",
};

export const dynamic = "force-dynamic";

export default async function UniversesPage() {
  const cards = await resolveUniverseCards();

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Universes</h1>
          <p className="text-muted-foreground">
            Explore interconnected film and television franchises
          </p>
        </div>
        <UniversesGrid cards={cards} />
        <AdRectangle />
      </div>
    </div>
  );
}
