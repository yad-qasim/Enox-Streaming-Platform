import { notFound } from "next/navigation";
import { resolveUniverse } from "@/lib/universes";
import { UniverseDetail } from "./universe-detail";
import { AdRectangle } from "@/components/ads";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return { title: "Universe - Enoxx" };
}

export default async function UniversePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const universe = await resolveUniverse(id);
  if (!universe) notFound();

  return (
    <div>
      <UniverseDetail universe={universe} />
      <div className="container mx-auto px-4 pb-10">
        <AdRectangle />
      </div>
    </div>
  );
}
