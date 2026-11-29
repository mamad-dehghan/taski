import { BottomSheet, Drawer, useDeferredState } from "kitty";
import { useEffect, useMemo } from "react";
import { useUiStore } from "../../stores/ui";
import { CalendarPanel } from "./panels/CalendarPanel";
import { CategoriesPanel } from "./panels/CategoriesPanel";
import { useLayoutTier } from "./responsive";

export const AppSidePanel = () => {
  const activePanel = useUiStore((state) => state.activePanel);
  const setActivePanel = useUiStore((state) => state.setActivePanel);
  const tier = useLayoutTier();
  // Keep the panel content during the overlay's 200ms close animation.
  const displayedPanel = useDeferredState(
    activePanel,
    activePanel ? 0 : 200,
  );

  useEffect(() => {
    if (!activePanel || tier === "desktop") return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActivePanel(null);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePanel, tier, setActivePanel]);

  const panel = useMemo(() => {
    switch (displayedPanel) {
      case "calendar":
        return <CalendarPanel />;
      case "categories":
        return <CategoriesPanel />;
      default:
        return undefined;
    }
  }, [displayedPanel]);

  const close = () => setActivePanel(null);

  if (tier === "desktop")
    return activePanel ? <div className="app-side-panel">{panel}</div> : <></>;

  if (tier === "phone")
    return (
      <BottomSheet open={Boolean(activePanel)} onClose={close}>
        <div className="app-side-panel app-side-panel--sheet">{panel}</div>
      </BottomSheet>
    );

  return (
    <Drawer
      isOpen={Boolean(activePanel)}
      direction="left"
      onClose={close}
      className="app-side-drawer"
      aria-label="side panel"
    >
      <div className="app-side-panel">{panel}</div>
    </Drawer>
  );
};
