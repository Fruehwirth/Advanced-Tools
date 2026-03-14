import { ITweak, PluginContext } from "../types";

export class DoubleClickPinTabTweak implements ITweak {
  readonly id = "double-click-pin-tab";
  readonly name = "Double-Click Tab to Pin";
  readonly description =
    "Double-click a tab header to pin or unpin it.";

  private handler: ((e: MouseEvent) => void) | null = null;

  constructor(private ctx: PluginContext) {}

  enable(): void {
    this.handler = (e: MouseEvent) => {
      const tabHeader = (e.target as HTMLElement).closest(
        ".workspace-tab-header"
      );
      if (!tabHeader) return;

      // Find the leaf that owns this tab header
      this.ctx.app.workspace.iterateAllLeaves((leaf: any) => {
        if (leaf.tabHeaderEl === tabHeader) {
          if (typeof leaf.setPinned === "function") {
            leaf.setPinned(!leaf.pinned);
          }
        }
      });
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
