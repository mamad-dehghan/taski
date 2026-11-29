import {create} from "zustand";

export type SidePanel = "calendar" | "categories" | null;

type UiState = {
    activePanel: SidePanel;
    lastCalendarUrl: string | null;
    setActivePanel: (panel: SidePanel) => void;
    setLastCalendarUrl: (url: string) => void;
    togglePanel: (panel: Exclude<SidePanel, null>) => void;
}

export const useUiStore = create<UiState>(set => ({
    activePanel: null,
    lastCalendarUrl: null,
    setActivePanel: activePanel => set({activePanel}),
    setLastCalendarUrl: lastCalendarUrl => set({lastCalendarUrl}),
    togglePanel: panel => set(state => ({activePanel: state.activePanel === panel ? null : panel})),
}));
