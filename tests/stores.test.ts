import {beforeEach, describe, expect, it} from "bun:test";
import {defaultThemeHues} from "../src/providers/theme/storage";
import {usePreferencesStore} from "../src/stores/preferences";
import {useTaskDialogStore} from "../src/stores/taskDialog";
import {useUiStore} from "../src/stores/ui";
import {TaskModel} from "../src/utils/dataModels/task";

const makeTask = (id = 1): TaskModel => ({
    id,
    title: `Task ${id}`,
    startTime: new Date(0),
    endTime: new Date(1),
    priority: "low",
    isDone: false,
    isAllDay: false,
});

describe("task dialog store", () => {
    beforeEach(() => useTaskDialogStore.setState({task: undefined, mode: null}));

    it("switches between show and edit and keeps the task on close", () => {
        const task = makeTask();
        const store = useTaskDialogStore.getState();

        store.openShow(task);
        expect(useTaskDialogStore.getState().task).toEqual(task);
        expect(useTaskDialogStore.getState().mode).toBe("show");

        store.openEdit(task);
        expect(useTaskDialogStore.getState().mode).toBe("edit");

        store.close();
        expect(useTaskDialogStore.getState().mode).toBeNull();
        expect(useTaskDialogStore.getState().task).toEqual(task);
    });

    it("keeps a done toggle in the snapshot used by the edit dialog", () => {
        const task = makeTask();
        const store = useTaskDialogStore.getState();

        store.openShow(task);
        store.setTaskDone(task.id, true);
        store.setTaskDone(task.id + 1, false);

        const updated = useTaskDialogStore.getState().task;
        expect(updated?.isDone).toBe(true);

        store.openEdit(updated ?? task);
        expect(useTaskDialogStore.getState().mode).toBe("edit");
        expect(useTaskDialogStore.getState().task?.isDone).toBe(true);
    });
});

describe("ui store", () => {
    beforeEach(() => useUiStore.setState({activePanel: null, lastCalendarUrl: null}));

    it("toggles a panel and replaces the open one", () => {
        useUiStore.getState().togglePanel("calendar");
        expect(useUiStore.getState().activePanel).toBe("calendar");

        useUiStore.getState().togglePanel("categories");
        expect(useUiStore.getState().activePanel).toBe("categories");

        useUiStore.getState().togglePanel("categories");
        expect(useUiStore.getState().activePanel).toBeNull();
    });

    it("remembers the last calendar URL", () => {
        useUiStore.getState().setLastCalendarUrl("/dashboard/calendar/month/2026-11-29");

        expect(useUiStore.getState().lastCalendarUrl).toBe("/dashboard/calendar/month/2026-11-29");
    });
});

describe("preferences store", () => {
    beforeEach(() =>
        usePreferencesStore.setState({
            themeHues: defaultThemeHues,
            calendarSystem: "jalali",
        })
    );

    it("updates hues and the calendar system", () => {
        usePreferencesStore.getState().setThemeHues({primary: 10, secondary: 20, tertiary: 30});
        usePreferencesStore.getState().setCalendarSystem("gregory");

        expect(usePreferencesStore.getState().themeHues).toEqual({
            primary: 10,
            secondary: 20,
            tertiary: 30,
        });
        expect(usePreferencesStore.getState().calendarSystem).toBe("gregory");
    });
});
