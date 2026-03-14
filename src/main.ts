import { Plugin, PluginSettingTab, Setting, App } from "obsidian";
import {
  AdvancedToolsSettings,
  DEFAULT_SETTINGS,
  ITweak,
  PluginContext,
} from "./types";
import { createTweaks } from "./tweaks/index";

export default class AdvancedToolsPlugin extends Plugin {
  settings!: AdvancedToolsSettings;
  private tweaks: ITweak[] = [];

  async onload(): Promise<void> {
    await this.loadSettings();

    const ctx: PluginContext = {
      app: this.app,
      settings: this.settings,
      saveSettings: () => this.saveSettings(),
    };

    this.tweaks = createTweaks(ctx);

    // Enable tweaks that are toggled on
    for (const tweak of this.tweaks) {
      if (this.settings.tweaks[tweak.id]) {
        tweak.enable();
      }
    }

    this.addSettingTab(new AdvancedToolsSettingTab(this.app, this));
  }

  onunload(): void {
    for (const tweak of this.tweaks) {
      if (this.settings.tweaks[tweak.id]) {
        tweak.disable();
      }
    }
  }

  async loadSettings(): Promise<void> {
    const data = await this.loadData();
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
    // Merge tweak toggles so new tweaks get their defaults
    this.settings.tweaks = Object.assign(
      {},
      DEFAULT_SETTINGS.tweaks,
      data?.tweaks
    );
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  getTweaks(): ITweak[] {
    return this.tweaks;
  }
}

class AdvancedToolsSettingTab extends PluginSettingTab {
  plugin: AdvancedToolsPlugin;

  constructor(app: App, plugin: AdvancedToolsPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl("h2", { text: "Advanced Tools" });
    containerEl.createEl("p", {
      text: "Toggle individual tweaks on or off. Changes take effect immediately.",
      cls: "setting-item-description",
    });

    for (const tweak of this.plugin.getTweaks()) {
      new Setting(containerEl)
        .setName(tweak.name)
        .setDesc(tweak.description)
        .addToggle((toggle) =>
          toggle
            .setValue(this.plugin.settings.tweaks[tweak.id] ?? false)
            .onChange(async (value) => {
              this.plugin.settings.tweaks[tweak.id] = value;
              await this.plugin.saveSettings();

              if (value) {
                tweak.enable();
              } else {
                tweak.disable();
              }
            })
        );
    }
  }
}
