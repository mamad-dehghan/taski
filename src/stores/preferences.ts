import {create} from "zustand";
import {persist} from "zustand/middleware";
import {defaultThemeHues, readThemeHues, StoredThemeHues} from "../providers/theme/storage";

export type CalendarSystem = "jalali" | "gregory";

type PreferencesState = {
    themeHues: StoredThemeHues;
    calendarSystem: CalendarSystem;
    setThemeHues: (hues: StoredThemeHues) => void;
    setCalendarSystem: (system: CalendarSystem) => void;
}

export const usePreferencesStore = create<PreferencesState>()(persist(
    set => ({
        // Seeds from the pre-zustand key once, then persists under taski-preferences.
        themeHues: readThemeHues() ?? defaultThemeHues,
        calendarSystem: "jalali",
        setThemeHues: themeHues => set({themeHues}),
        setCalendarSystem: calendarSystem => set({calendarSystem}),
    }),
    {
        name: "taski-preferences",
        partialize: ({themeHues, calendarSystem}) => ({themeHues, calendarSystem}),
    },
));
