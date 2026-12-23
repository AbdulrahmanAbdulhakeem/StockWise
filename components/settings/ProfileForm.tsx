"use client";

import { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import { Input } from "@/components/ui/input";
import { initials } from "@/lib/format";
import { SaveBar, SettingsCard } from "@/components/settings/SettingsUI";

interface ProfileRecord {
  name: string | null;
  email: string;
}

const ProfileForm = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const response = await fetch("/api/settings/profile");

        if (!response.ok) {
          throw new Error("Unable to load profile.");
        }

        const { data } = (await response.json()) as { data: ProfileRecord };

        if (!active) return;

        setName(data.name ?? "");
        setEmail(data.email);
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error ? caught.message : "Unable to load profile.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(false);
    setError("");

    try {
      const response = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;

        throw new Error(payload?.message ?? "Unable to update profile.");
      }

      setSaved(true);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to update profile.",
      );
    }
  };

  return (
    <SettingsCard
      title="Profile"
      description="Your personal account information."
    >
      <form onSubmit={handleSubmit}>
        <div className="space-y-3 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-info text-sm font-bold text-primary-foreground shadow-sm">
              {initials(name || email)}
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-card px-2.5 py-1.5 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
            >
              <Camera className="h-3.5 w-3.5" />
              Change photo
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Full name
              </label>
              <Input
                id="profile-name"
                value={name}
                disabled={loading}
                onChange={(event) => {
                  setName(event.target.value);
                  setSaved(false);
                }}
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Email
              </label>
              <Input
                id="profile-email"
                type="email"
                value={email}
                disabled={loading}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setSaved(false);
                }}
              />
            </div>
          </div>

          {error && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400">{error}</p>
          )}
        </div>

        <SaveBar saved={saved} savedMessage="Profile updated" />
      </form>
    </SettingsCard>
  );
};

export default ProfileForm;
