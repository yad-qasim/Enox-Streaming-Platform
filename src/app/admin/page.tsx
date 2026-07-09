import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Announcement, FeatureFlag, AppSettings } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { AdminPanel } from "@/components/admin-panel";
import { playerConfig } from "@/lib/env";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Panel",
  description: "Manage Enox application settings.",
};

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (!session.user.isAdmin) redirect("/");

  await connectDB();
  const [announcements, featureFlags, appSettings] = await Promise.all([
    Announcement.find().sort({ createdAt: -1 }).lean(),
    FeatureFlag.find().sort({ createdAt: -1 }).lean(),
    AppSettings.find().lean(),
  ]);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 pb-12 max-w-6xl mx-auto">
      <h1 className="text-3xl font-black tracking-tight mb-6">Admin Panel</h1>
      <AdminPanel
        announcements={announcements.map((a) => ({
          id: a._id.toString(),
          message: a.message,
          type: a.type,
          active: a.active,
          createdAt: a.createdAt,
        }))}
        featureFlags={featureFlags.map((f) => ({
          id: f._id.toString(),
          key: f.key,
          name: f.name,
          enabled: f.enabled,
          description: f.description,
        }))}
        appSettings={appSettings.map((s) => ({
          id: s._id.toString(),
          key: s.key,
          value: s.value,
        }))}
        playerConfig={playerConfig}
      />
    </div>
  );
}
