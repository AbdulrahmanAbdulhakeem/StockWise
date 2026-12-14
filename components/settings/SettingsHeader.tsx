import { Settings } from "lucide-react";

const SettingsHeader = () => {
  return (
    <div className="animate-fade-up flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-violet-600 ring-1 ring-inset ring-violet-500/15 dark:text-violet-400">
          <Settings className="h-3 w-3" />
          Workspace
        </span>
      </div>
      <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
        Settings
      </h1>
      <p className="text-sm text-muted-foreground">
        Manage your profile, business details, and account preferences.
      </p>
    </div>
  );
};

export default SettingsHeader;
