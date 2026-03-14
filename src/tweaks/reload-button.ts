import { MarkdownView, EventRef, setIcon, TFile } from "obsidian";
import { ITweak, PluginContext } from "../types";

export class ReloadButtonTweak implements ITweak {
  readonly id = "reload-button";
  readonly name = "Reload Note Button";
  readonly description =
    "Add a reload button to the top-left of the view header and the right-click menu.";

  private eventRefs: EventRef[] = [];
  private buttons: HTMLElement[] = [];

  constructor(private ctx: PluginContext) {}

  enable(): void {
    // Add to editor right-click context menu
    const menuRef = this.ctx.app.workspace.on(
      "editor-menu",
      (menu, editor, info) => {
        const view = info instanceof MarkdownView ? info : null;
        menu.addItem((item) => {
          item
            .setTitle("Reload note")
            .setIcon("refresh-cw")
            .onClick(() => {
              if (view) this.reloadNote(view);
            });
        });
      }
    );
    this.eventRefs.push(menuRef);

    // Add to tab right-click menu and file menu (reading mode)
    const fileMenuRef = this.ctx.app.workspace.on(
      "file-menu",
      (menu, file) => {
        if (!(file instanceof TFile)) return;
        menu.addItem((item) => {
          item
            .setTitle("Reload note")
            .setIcon("refresh-cw")
            .onClick(() => {
              const view =
                this.ctx.app.workspace.getActiveViewOfType(MarkdownView);
              if (view && view.file?.path === file.path) {
                this.reloadNote(view);
              } else {
                // Find the view showing this file
                this.ctx.app.workspace.iterateAllLeaves((leaf) => {
                  if (
                    leaf.view instanceof MarkdownView &&
                    leaf.view.file?.path === file.path
                  ) {
                    this.reloadNote(leaf.view);
                  }
                });
              }
            });
        });
      }
    );
    this.eventRefs.push(fileMenuRef);

    // Add buttons to all existing views
    this.addButtonsToAllViews();

    // Watch for new views
    const layoutRef = this.ctx.app.workspace.on("layout-change", () => {
      this.addButtonsToAllViews();
    });
    this.eventRefs.push(layoutRef);
  }

  disable(): void {
    this.eventRefs.forEach((ref) =>
      this.ctx.app.workspace.offref(ref)
    );
    this.eventRefs = [];
    this.buttons.forEach((btn) => btn.remove());
    this.buttons = [];
  }

  private addButtonsToAllViews(): void {
    this.ctx.app.workspace.iterateAllLeaves((leaf) => {
      if (!(leaf.view instanceof MarkdownView)) return;

      const headerEl = leaf.view.containerEl.querySelector(
        ".view-header-nav-buttons"
      );
      if (!headerEl || headerEl.querySelector(".at-reload-btn")) return;

      const btn = document.createElement("a");
      btn.className = "clickable-icon view-action at-reload-btn";
      btn.setAttribute("aria-label", "Reload note");
      setIcon(btn, "refresh-cw");

      btn.addEventListener("click", (e) => {
        e.preventDefault();
        this.reloadNote(leaf.view as MarkdownView);
      });

      headerEl.appendChild(btn);
      this.buttons.push(btn);
    });
  }

  private reloadNote(view: MarkdownView): void {
    if (!view.file) return;
    const file = view.file;
    const leaf = view.leaf;
    leaf.openFile(file);
  }
}
