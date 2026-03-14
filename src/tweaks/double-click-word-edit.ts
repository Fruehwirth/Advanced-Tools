import { MarkdownView } from "obsidian";
import { ITweak, PluginContext } from "../types";

export class DoubleClickWordEditTweak implements ITweak {
  readonly id = "double-click-word-edit";
  readonly name = "Double-Click Word to Edit";
  readonly description =
    "Double-click a word in reading mode to switch to edit mode.";

  private handler: ((e: MouseEvent) => void) | null = null;

  constructor(private ctx: PluginContext) {}

  enable(): void {
    this.handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".markdown-preview-view")) return;

      // Only trigger on text content, not on empty space
      if (
        target.classList.contains("markdown-preview-view") ||
        target.classList.contains("markdown-preview-sizer") ||
        target.classList.contains("markdown-preview-section")
      )
        return;

      const view =
        this.ctx.app.workspace.getActiveViewOfType(MarkdownView);
      if (!view || view.getMode() !== "preview") return;

      const selection = window.getSelection()?.toString()?.trim() || "";

      // Switch to edit mode
      const state = view.getState();
      state.mode = "source";
      view.setState(state, { history: false });

      // Try to place cursor at the double-clicked word
      if (selection) {
        setTimeout(() => {
          const editor = view.editor;
          if (!editor) return;
          const content = editor.getValue();
          const idx = content.indexOf(selection);
          if (idx !== -1) {
            const pos = editor.offsetToPos(idx);
            editor.setCursor(pos);
            editor.focus();
          }
        }, 150);
      }
    };

    document.addEventListener("dblclick", this.handler);
  }

  disable(): void {
    if (this.handler) {
      document.removeEventListener("dblclick", this.handler);
      this.handler = null;
    }
  }
}
