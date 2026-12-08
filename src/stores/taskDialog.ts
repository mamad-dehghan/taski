import {create} from "zustand";
import {TaskModel} from "../utils/dataModels/task";

export type TaskDialogMode = "show" | "edit" | null;

type TaskDialogState = {
    task?: TaskModel;
    mode: TaskDialogMode;
    openShow: (task: TaskModel) => void;
    openEdit: (task: TaskModel) => void;
    setTaskDone: (id: number, isDone: boolean) => void;
    close: () => void;
};

export const useTaskDialogStore = create<TaskDialogState>((set) => ({
    task: undefined,
    mode: null,
    openShow: (task) => set({task, mode: "show"}),
    openEdit: (task) => set({task, mode: "edit"}),
    setTaskDone: (id, isDone) =>
        set((state) => (state.task?.id === id ? {task: {...state.task, isDone}} : state)),
    close: () => set({mode: null}),
}));
