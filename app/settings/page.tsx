import SettingsHeader from "@/components/settings/SettingsHeader";
import SettingsWorkspace from "@/components/settings/SettingsWorkspace";

const Settings = () => {
  return (
    <div className="flex w-full flex-col gap-4">
      <SettingsHeader />
      <SettingsWorkspace />
    </div>
  );
};

export default Settings;
