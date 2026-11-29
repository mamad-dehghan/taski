import React, {useEffect, useMemo} from 'react';
import {BottomSheet, Drawer} from "kitty";
import {useUiStore} from "../../stores/ui";
import {useLayoutTier} from "./responsive";
import {CalendarPanel} from "./panels/CalendarPanel";
import {CategoriesPanel} from "./panels/CategoriesPanel";

export const AppSidePanel = () => {
    const activePanel = useUiStore(state => state.activePanel)
    const setActivePanel = useUiStore(state => state.setActivePanel)
    const tier = useLayoutTier()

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

    const panel = useMemo(()=>{
        switch (activePanel) {
            case "calendar":
                return <CalendarPanel />
            case "categories":
                return <CategoriesPanel />
            default:
                return undefined
        }
    },[activePanel])

    if (!activePanel)
        return <></>

    const close = () => setActivePanel(null)

    if (tier === "desktop")
        return <div className="app-side-panel">{panel}</div>

    if (tier === "phone")
        return <BottomSheet open onClose={close}>
            <div className="app-side-panel app-side-panel--sheet">{panel}</div>
        </BottomSheet>

    return <Drawer isOpen direction="left" onClose={close} className="app-side-drawer" aria-label="side panel">
        <div className="app-side-panel">{panel}</div>
    </Drawer>
};
