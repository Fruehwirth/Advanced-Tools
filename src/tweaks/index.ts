import { ITweak, PluginContext } from "../types";
import { DoubleClickWordEditTweak } from "./double-click-word-edit";
import { ReloadButtonTweak } from "./reload-button";
import { DoubleClickPinTabTweak } from "./double-click-pin-tab";

export function createTweaks(ctx: PluginContext): ITweak[] {
  return [
    new DoubleClickWordEditTweak(ctx),
    new ReloadButtonTweak(ctx),
    new DoubleClickPinTabTweak(ctx),
  ];
}
