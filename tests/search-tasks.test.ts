import {describe, expect, it} from "bun:test";
import {filterTasks} from "../src/utils/searchTasks";
import {DexieTaskModel} from "../src/utils/dataModels/task";
import {CategoryModel} from "../src/utils/dataModels/category";

const task = (overrides: Partial<DexieTaskModel>): DexieTaskModel => ({
    id: 1,
    title: "Task",
    startTime: 0,
    endTime: 0,
    priority: "low",
    isDone: false,
    isAllDay: false,
    ...overrides,
});

const category = (id: number, title: string): CategoryModel => ({id, title, color: "#000000"});

describe("filterTasks", () => {
    it("matches the text against title, description and tags", () => {
        const tasks = [
            task({id: 1, title: "Buy milk"}),
            task({id: 2, title: "Other", description: "milk and bread"}),
            task({id: 3, title: "Third", tags: "milk,eggs"}),
        ];

        expect(filterTasks(tasks, "milk", [], []).map((item) => item.id)).toEqual([1, 2, 3]);
    });

    it("filters by task category id, not task id", () => {
        const work = category(7, "work");
        const tasks = [
            task({id: 1, title: "Work task", categoryId: work.id}),
            task({id: 7, title: "Home task", categoryId: 2}),
        ];

        expect(filterTasks(tasks, "", [work], []).map((item) => item.id)).toEqual([1]);
    });

    it("returns every task when no filters are selected", () => {
        const tasks = [task({id: 1}), task({id: 2, tags: "x"})];

        expect(filterTasks(tasks, "", [], [])).toHaveLength(2);
    });
});
