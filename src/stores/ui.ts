import {create} from "zustand";

export type SidePanel = "calendar" | "categories" | null;

type UiState = {
    activePanel: SidePanel;
    setActivePanel: (panel: SidePanel) => void;
    togglePanel: (panel: Exclude<SidePanel, null>) => void;
}

export const useUiStore = create<UiState>(set => ({
    activePanel: null,
    setActivePanel: activePanel => set({activePanel}),
    togglePanel: panel => set(state => ({activePanel: state.activePanel === panel ? null : panel})),
}));
