"use client";

import { useState } from "react";
import { Camera } from "lucide-react";
import { Input } from "@/components/ui/input";
import { initials } from "@/lib/format";
import {
  SaveBar,
  SettingsCard,
  textareaClass,
} from "@/components/settings/SettingsUI";

const ProfileForm = () => {
  const [name, setName] = useState("John Anderson");
  const [email, setEmail] = useState("john@stockwise.app");
  const [phone, setPhone] = useState("+234 801 234 5678");
  const [role, setRole] = useState("Administrator");
  const [bio, setBio] = useState(
    "Inventory manager keeping Stockwise shelves stocked and customers happy.",
  );
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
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
              {initials(name)}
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
                onChange={(event) => {
                  setEmail(event.target.value);
                  setSaved(false);
                }}
              />
            </div>

            <div>
              <label
                htmlFor="profile-phone"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Phone
              </label>
              <Input
                id="profile-phone"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setSaved(false);
                }}
              />
            </div>

            <div>
              <label
                htmlFor="profile-role"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Role
              </label>
              <Input
                id="profile-role"
                value={role}
                onChange={(event) => {
                  setRole(event.target.value);
                  setSaved(false);
                }}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-bio"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Bio
            </label>
            <textarea
              id="profile-bio"
              rows={3}
              value={bio}
              onChange={(event) => {
                setBio(event.target.value);
                setSaved(false);
              }}
              className={textareaClass}
            />
          </div>
        </div>

        <SaveBar saved={saved} />
      </form>
    </SettingsCard>
  );
};

export default ProfileForm;
