import React, {useMemo} from 'react';
import {useUiStore} from "../../stores/ui";
import {CalendarPanel} from "./panels/CalendarPanel";
import {CategoriesPanel} from "./panels/CategoriesPanel";

export const AppSidePanel = () => {
    const activePanel = useUiStore(state => state.activePanel)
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
    return (
        <div className="app-side-panel">
            {panel}
        </div>
    );
};
