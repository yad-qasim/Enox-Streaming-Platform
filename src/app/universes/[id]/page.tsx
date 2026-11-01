import { notFound } from "next/navigation";
import { resolveUniverse } from "@/lib/universes";
import { UniverseDetail } from "./universe-detail";

export const revalidate = 3600;

export async function generateMetadata() {
  return { title: "Universe - Enoxx" };
}

export default async function UniversePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const universe = await resolveUniverse(id);
  if (!universe) notFound();

  return <UniverseDetail universe={universe} />;
}
