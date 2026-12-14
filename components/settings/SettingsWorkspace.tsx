"use client";

import { useState } from "react";
import {
  Bell,
  Building2,
  Lock,
  SlidersHorizontal,
  User,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import ProfileForm from "@/components/settings/ProfileForm";
import BusinessForm from "@/components/settings/BusinessForm";
import PreferencesForm from "@/components/settings/PreferencesForm";
import NotificationsForm from "@/components/settings/NotificationsForm";
import SecurityForm from "@/components/settings/SecurityForm";

const sections: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "business", label: "Business", icon: Building2 },
  { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Lock },
];

type SectionId = (typeof sections)[number]["id"];

const SettingsWorkspace = () => {
  const [active, setActive] = useState<SectionId>("profile");

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_1fr]">
      <nav className="flex gap-1 overflow-x-auto rounded-xl border border-border/70 bg-card p-1.5 shadow-sm lg:flex-col lg:overflow-visible">
        {sections.map((section) => {
          const Icon = section.icon;
          const isActive = active === section.id;

          return (
            <button
              key={section.id}
              type="button"
              aria-current={isActive ? "page" : undefined}
              onClick={() => setActive(section.id)}
              className={cn(
                "flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {section.label}
            </button>
          );
        })}
      </nav>

      <div>
        {active === "profile" && <ProfileForm />}
        {active === "business" && <BusinessForm />}
        {active === "preferences" && <PreferencesForm />}
        {active === "notifications" && <NotificationsForm />}
        {active === "security" && <SecurityForm />}
      </div>
    </div>
  );
};

export default SettingsWorkspace;
