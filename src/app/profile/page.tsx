import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Favorite, WatchHistory, ContinueWatching, UserSettings, User } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { Types } from "mongoose";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getInitials } from "@/lib/utils";
import { Heart, Clock, Bookmark } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your Enox profile.",
};

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  await connectDB();
  const userId = new Types.ObjectId(session.user.id);

  const [favoritesCount, historyCount, watchLaterCount, user, settings] = await Promise.all([
    Favorite.countDocuments({ userId }),
    WatchHistory.countDocuments({ userId }),
    ContinueWatching.countDocuments({ userId }),
    User.findById(userId).lean(),
    UserSettings.findOne({ userId }).lean(),
  ]);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 pb-12 max-w-4xl mx-auto">
      <div className="flex items-center gap-6 mb-8">
        <Avatar className="h-24 w-24">
          {session.user.image && <AvatarImage src={session.user.image} alt={session.user.name ?? "User"} />}
          <AvatarFallback className="bg-primary/20 text-primary text-2xl font-bold">
            {getInitials(session.user.name ?? "User")}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-black tracking-tight">{session.user.name}</h1>
          <p className="text-muted-foreground">{session.user.email}</p>
          {session.user.isGuest && (
            <p className="text-sm text-primary mt-1">Guest Account</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <Heart className="h-5 w-5 text-primary" />
            <CardTitle className="text-sm font-medium">Favorites</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{favoritesCount}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <Clock className="h-5 w-5 text-primary" />
            <CardTitle className="text-sm font-medium">Watch History</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{historyCount}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <Bookmark className="h-5 w-5 text-primary" />
            <CardTitle className="text-sm font-medium">Watch Later</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{watchLaterCount}</p>
          </CardContent>
        </Card>
      </div>

      {settings && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtitle Language</span>
              <span className="font-medium">{(settings as { subtitleLanguage: string }).subtitleLanguage.toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Autoplay</span>
              <span className="font-medium">{(settings as { autoplay: boolean }).autoplay ? "Enabled" : "Disabled"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Preferred Quality</span>
              <span className="font-medium uppercase">{(settings as { preferredQuality: string }).preferredQuality}</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
