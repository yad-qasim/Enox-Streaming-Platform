"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { clientConfig } from "@/lib/client-config";
import { toast } from "sonner";
import { Plus, Trash2, ToggleLeft, ToggleRight } from "lucide-react";

interface AdminPanelProps {
  announcements: Array<{ id: string; message: string; type: string; active: boolean; createdAt: Date }>;
  featureFlags: Array<{ id: string; key: string; name: string; enabled: boolean; description: string | null }>;
  appSettings: Array<{ id: string; key: string; value: string }>;
  playerConfig: { domain: string; backupDomains: string[]; subtitleLanguage: string };
}

export function AdminPanel({ announcements, featureFlags, appSettings, playerConfig }: AdminPanelProps) {
  const [announcementMsg, setAnnouncementMsg] = useState("");
  const [announcementType, setAnnouncementType] = useState("info");

  const createAnnouncement = async () => {
    if (!announcementMsg.trim()) return;
    try {
      await fetch("/api/admin/announcement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: announcementMsg, type: announcementType }),
      });
      setAnnouncementMsg("");
      toast.success("Announcement created");
      window.location.reload();
    } catch {
      toast.error("Failed to create announcement");
    }
  };

  const toggleAnnouncement = async (id: string, active: boolean) => {
    try {
      await fetch("/api/admin/announcement", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, active: !active }),
      });
      toast.success("Announcement updated");
      window.location.reload();
    } catch {
      toast.error("Failed to update announcement");
    }
  };

  const deleteAnnouncement = async (id: string) => {
    try {
      await fetch(`/api/admin/announcement?id=${id}`, { method: "DELETE" });
      toast.success("Announcement deleted");
      window.location.reload();
    } catch {
      toast.error("Failed to delete announcement");
    }
  };

  const toggleFeatureFlag = async (id: string, enabled: boolean) => {
    try {
      await fetch("/api/admin/feature-flag", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, enabled: !enabled }),
      });
      toast.success("Feature flag updated");
      window.location.reload();
    } catch {
      toast.error("Failed to update feature flag");
    }
  };

  const updateSetting = async (key: string, value: string) => {
    try {
      await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      toast.success("Setting updated");
    } catch {
      toast.error("Failed to update setting");
    }
  };

  return (
    <Tabs defaultValue="general">
      <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="player">Player</TabsTrigger>
        <TabsTrigger value="announcements">Announcements</TabsTrigger>
        <TabsTrigger value="features">Features</TabsTrigger>
        <TabsTrigger value="tmdb">TMDB</TabsTrigger>
      </TabsList>

      <TabsContent value="general" className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle>Application Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {appSettings.map((setting) => (
              <SettingRow
                key={setting.id}
                settingKey={setting.key}
                value={setting.value}
                onSave={updateSetting}
              />
            ))}
            {appSettings.length === 0 && (
              <p className="text-sm text-muted-foreground">No custom settings configured.</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="player" className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle>Player Provider Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Primary Domain</Label>
              <Input
                defaultValue={playerConfig.domain}
                readOnly
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">
                Configured via PLAYER_PROVIDER_DOMAIN environment variable
              </p>
            </div>
            <div className="space-y-2">
              <Label>Backup Domains</Label>
              <Input
                defaultValue={playerConfig.backupDomains.join(", ") || "None"}
                readOnly
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">
                Configured via PLAYER_BACKUP_DOMAINS environment variable (comma-separated)
              </p>
            </div>
            <div className="space-y-2">
              <Label>Subtitle Language</Label>
              <Input
                defaultValue={playerConfig.subtitleLanguage}
                readOnly
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">
                Configured via PLAYER_SUBTITLE_LANGUAGE environment variable
              </p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="announcements" className="mt-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Create Announcement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea
                value={announcementMsg}
                onChange={(e) => setAnnouncementMsg(e.target.value)}
                placeholder="Announcement message..."
              />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <select
                value={announcementType}
                onChange={(e) => setAnnouncementType(e.target.value)}
                className="w-full rounded-xl border border-border bg-secondary px-3 py-2 text-sm"
              >
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="success">Success</option>
                <option value="error">Error</option>
              </select>
            </div>
            <Button onClick={createAnnouncement}>
              <Plus className="h-4 w-4" /> Create
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-3">
          {announcements.map((ann) => (
            <Card key={ann.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge className={
                      ann.type === "warning" ? "bg-yellow-500/20 text-yellow-500" :
                      ann.type === "error" ? "bg-red-500/20 text-red-500" :
                      ann.type === "success" ? "bg-green-500/20 text-green-500" :
                      "bg-blue-500/20 text-blue-500"
                    }>
                      {ann.type}
                    </Badge>
                    {!ann.active && <Badge className="bg-muted text-muted-foreground">Inactive</Badge>}
                  </div>
                  <p className="text-sm">{ann.message}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleAnnouncement(ann.id, ann.active)}
                  >
                    {ann.active ? <ToggleRight className="h-5 w-5 text-primary" /> : <ToggleLeft className="h-5 w-5" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteAnnouncement(ann.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {announcements.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">No announcements</p>
          )}
        </div>
      </TabsContent>

      <TabsContent value="features" className="mt-4 space-y-3">
        {featureFlags.map((flag) => (
          <Card key={flag.id}>
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-sm">{flag.name}</p>
                <p className="text-xs text-muted-foreground">{flag.key}</p>
                {flag.description && <p className="text-xs text-muted-foreground mt-1">{flag.description}</p>}
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => toggleFeatureFlag(flag.id, flag.enabled)}
              >
                {flag.enabled ? <ToggleRight className="h-6 w-6 text-primary" /> : <ToggleLeft className="h-6 w-6" />}
              </Button>
            </CardContent>
          </Card>
        ))}
        {featureFlags.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">No feature flags</p>
        )}
      </TabsContent>

      <TabsContent value="tmdb" className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle>TMDB Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>TMDB API Key</Label>
              <Input
                type="password"
                defaultValue="••••••••••••"
                readOnly
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">
                Configured via TMDB_API_KEY environment variable
              </p>
            </div>
            <div className="space-y-2">
              <Label>TMDB Image Base URL</Label>
              <Input defaultValue="https://image.tmdb.org/t/p" readOnly className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label>TMDB API Base URL</Label>
              <Input defaultValue="https://api.themoviedb.org/3" readOnly className="bg-muted" />
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function SettingRow({
  settingKey,
  value,
  onSave,
}: {
  settingKey: string;
  value: string;
  onSave: (key: string, value: string) => void;
}) {
  const [editValue, setEditValue] = useState(value);

  return (
    <div className="flex items-center gap-3">
      <Label className="w-40 shrink-0 text-xs">{settingKey}</Label>
      <Input
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        className="flex-1"
      />
      <Button
        size="sm"
        onClick={() => onSave(settingKey, editValue)}
        disabled={editValue === value}
      >
        Save
      </Button>
    </div>
  );
}
