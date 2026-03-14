import { App } from "obsidian";

export interface PluginContext {
  app: App;
  settings: AdvancedToolsSettings;
  saveSettings(): Promise<void>;
}

export interface ITweak {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  enable(): void;
  disable(): void;
}

export interface AdvancedToolsSettings {
  tweaks: Record<string, boolean>;
}

export const DEFAULT_SETTINGS: AdvancedToolsSettings = {
  tweaks: {
    "double-click-word-edit": false,
    "reload-button": false,
    "double-click-pin-tab": false,
  },
};
