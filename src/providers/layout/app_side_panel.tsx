import React, {useEffect, useMemo, useState} from 'react';
import {BottomSheet, Drawer} from "kitty";
import {useUiStore} from "../../stores/ui";
import type {SidePanel} from "../../stores/ui";
import {useLayoutTier} from "./responsive";
import {CalendarPanel} from "./panels/CalendarPanel";
import {CategoriesPanel} from "./panels/CategoriesPanel";

export const AppSidePanel = () => {
    const activePanel = useUiStore(state => state.activePanel)
    const setActivePanel = useUiStore(state => state.setActivePanel)
    const tier = useLayoutTier()
    // Keep the last panel during the overlay's 200ms close animation.
    const [lastPanel, setLastPanel] = useState<SidePanel>(activePanel)

    useEffect(() => {
        if (activePanel)
            setLastPanel(activePanel)
    }, [activePanel])

    useEffect(() => {
        if (!activePanel || tier === "desktop")
            return
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape")
                setActivePanel(null)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [activePanel, tier, setActivePanel])

    const displayedPanel = activePanel ?? lastPanel
    const panel = useMemo(()=>{
        switch (displayedPanel) {
            case "calendar":
                return <CalendarPanel />
            case "categories":
                return <CategoriesPanel />
            default:
                return undefined
        }
    },[displayedPanel])

    const close = () => setActivePanel(null)

    if (tier === "desktop")
        return activePanel ? <div className="app-side-panel">{panel}</div> : <></>

    if (tier === "phone")
        return <BottomSheet open={Boolean(activePanel)} onClose={close}>
            <div className="app-side-panel app-side-panel--sheet">{panel}</div>
        </BottomSheet>

    return <Drawer isOpen={Boolean(activePanel)} direction="left" onClose={close} className="app-side-drawer" aria-label="side panel">
        <div className="app-side-panel">{panel}</div>
    </Drawer>
};
