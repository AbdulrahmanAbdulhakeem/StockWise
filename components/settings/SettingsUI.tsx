"use client";

import type { ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const textareaClass =
  "min-h-20 w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

interface SettingsCardProps {
  title: string;
  description: string;
  children: ReactNode;
}

export const SettingsCard = ({
  title,
  description,
  children,
}: SettingsCardProps) => {
  return (
    <div className="rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="border-b border-border/70 px-4 py-3">
        <h2 className="font-heading text-sm font-semibold text-foreground">
          {title}
        </h2>
        <p className="text-[11px] text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
};

interface SaveBarProps {
  saved: boolean;
  label?: string;
  savedMessage?: string;
}

export const SaveBar = ({
  saved,
  label = "Save changes",
  savedMessage = "Saved locally",
}: SaveBarProps) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-4 py-3">
      {saved ? (
        <p className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {savedMessage}
        </p>
      ) : (
        <p className="text-[11px] text-muted-foreground">
          Changes are not persisted yet.
        </p>
      )}
      <button
        type="submit"
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        {label}
      </button>
    </div>
  );
};

interface ToggleProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

export const Toggle = ({
  label,
  description,
  checked,
  onChange,
}: ToggleProps) => {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div>
        <p className="text-xs font-medium text-foreground">{label}</p>
        <p className="text-[11px] text-muted-foreground">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-muted",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
            checked ? "translate-x-[18px]" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
};
