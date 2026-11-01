import { notFound } from "next/navigation";
import { getUniverseDef, resolveUniverse } from "@/lib/universes";
import { UniverseDetail } from "./universe-detail";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const def = getUniverseDef(id);
  return {
    title: def ? `${def.name} - Enoxx` : "Universe - Enoxx",
  };
}

export default async function UniversePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const def = getUniverseDef(id);
  if (!def) notFound();

  const universe = await resolveUniverse(def);

  return <UniverseDetail universe={universe} />;
}
