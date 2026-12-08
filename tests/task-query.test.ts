import {afterEach, describe, expect, it} from "bun:test";
import {TaskiDB} from "../src/utils/database/database";
import {
    createTaskInDatabase,
    MAX_TASK_SPAN,
    readTasksForDays,
    readTasksInRange,
    taskDayKey,
    updateTaskInDatabase,
} from "../src/utils/database/task";
import {TaskModel} from "../src/utils/dataModels/task";

let counter = 0;
let tracked: TaskiDB[] = [];

const makeDb = () => {
    const database = new TaskiDB(`TaskiDB-task-test-${process.pid}-${counter++}`, false);
    tracked.push(database);
    return database;
};

afterEach(async () => {
    for (const database of tracked) {
        try {
            await database.delete();
        } catch {
            // already closed/deleted
        }
    }
    tracked = [];
});

const at = (day: number, hour: number) => new Date(2024, 4, day, hour, 0, 0, 0);

const task = (overrides: Partial<TaskModel> = {}): Omit<TaskModel, "id"> => ({
    title: "task",
    startTime: at(10, 10),
    endTime: at(10, 11),
    priority: "low",
    isDone: false,
    isAllDay: false,
    ...overrides,
});

describe("task range queries", () => {
    it("includes tasks that start before the range and overlap it", async () => {
        const database = makeDb();
        await database.tasks.bulkAdd([
            {
                ...task({title: "overlap", startTime: at(9, 23), endTime: at(10, 1)}),
                startTime: at(9, 23).getTime(),
                endTime: at(10, 1).getTime(),
            },
            {
                ...task({title: "inside"}),
                startTime: at(10, 10).getTime(),
                endTime: at(10, 11).getTime(),
            },
            {
                ...task({title: "boundary", startTime: at(11, 0), endTime: at(11, 1)}),
                startTime: at(11, 0).getTime(),
                endTime: at(11, 1).getTime(),
            },
        ]);

        const rows = await readTasksInRange(at(10, 0), at(11, 0), database);

        expect(rows.map((row) => row.title)).toEqual(["overlap", "inside"]);
    });

    it("groups multi-day tasks on every overlapping day", async () => {
        const database = makeDb();
        await database.tasks.add({
            ...task({title: "multi-day", startTime: at(9, 22), endTime: at(11, 2)}),
            startTime: at(9, 22).getTime(),
            endTime: at(11, 2).getTime(),
        });

        const byDay = await readTasksForDays([at(10, 0), at(11, 0)], database);

        expect(byDay.get(taskDayKey(at(10, 0)))?.map((task) => task.title)).toEqual(["multi-day"]);
        expect(byDay.get(taskDayKey(at(11, 0)))?.map((task) => task.title)).toEqual(["multi-day"]);
    });

    it("keeps days with no tasks as empty entries", async () => {
        const database = makeDb();

        const byDay = await readTasksForDays([at(10, 0), at(12, 0)], database);

        expect(byDay.get(taskDayKey(at(12, 0)))).toEqual([]);
    });

    it("finds a task that started just inside the maximum span", async () => {
        const database = makeDb();
        const rangeStart = at(10, 0);
        const start = new Date(rangeStart.getTime() - MAX_TASK_SPAN + 60_000);
        const end = new Date(rangeStart.getTime() + 60_000);
        await database.tasks.add({
            ...task({title: "long"}),
            startTime: start.getTime(),
            endTime: end.getTime(),
        });

        const rows = await readTasksInRange(rangeStart, at(11, 0), database);

        expect(rows.map((row) => row.title)).toEqual(["long"]);
    });
});

describe("task conflicts", () => {
    it("rejects overlaps only within the same category", async () => {
        const database = makeDb();
        await createTaskInDatabase(task({categoryId: 1}), database);

        await expect(
            createTaskInDatabase(
                task({
                    categoryId: 1,
                    startTime: at(10, 10),
                    endTime: at(10, 30),
                }),
                database
            )
        ).rejects.toThrow("تداخل");

        await expect(
            createTaskInDatabase(
                task({
                    categoryId: 2,
                    startTime: at(10, 10),
                    endTime: at(10, 30),
                }),
                database
            )
        ).resolves.toBeNumber();

        await expect(
            createTaskInDatabase(
                task({
                    startTime: at(10, 10),
                    endTime: at(10, 30),
                }),
                database
            )
        ).resolves.toBeNumber();
    });

    it("does not block all-day tasks", async () => {
        const database = makeDb();
        await createTaskInDatabase(task({categoryId: 1}), database);

        await expect(
            createTaskInDatabase(
                task({
                    categoryId: 1,
                    isAllDay: true,
                    startTime: at(10, 10),
                    endTime: at(10, 30),
                }),
                database
            )
        ).resolves.toBeNumber();
    });

    it("keeps concurrent creates in the same window atomic", async () => {
        const database = makeDb();

        const results = await Promise.allSettled([
            createTaskInDatabase(task({categoryId: 1}), database),
            createTaskInDatabase(task({categoryId: 1}), database),
        ]);

        expect(results.map((result) => result.status).sort()).toEqual(["fulfilled", "rejected"]);
        expect(await database.tasks.count()).toBe(1);
    });

    it("excludes the edited task from its own conflict check", async () => {
        const database = makeDb();
        const id = await createTaskInDatabase(task({categoryId: 1}), database);
        const stored = await database.tasks.get(id);

        await expect(
            updateTaskInDatabase(
                {
                    ...task({categoryId: 1}),
                    id,
                    title: stored?.title ?? "task",
                },
                database
            )
        ).resolves.toMatchObject({id});
    });
});

describe("task times", () => {
    it("normalizes an all-day task to the start and end of its start day", async () => {
        const database = makeDb();
        const id = await createTaskInDatabase(
            task({
                isAllDay: true,
                startTime: at(11, 0),
                endTime: at(10, 13),
            }),
            database
        );

        const stored = await database.tasks.get(id);
        expect(stored?.startTime).toBe(at(11, 0).getTime());
        expect(stored?.endTime).toBe(new Date(2024, 4, 11, 23, 59, 59, 999).getTime());

        const byDay = await readTasksForDays([at(11, 0)], database);
        expect(byDay.get(taskDayKey(at(11, 0)))?.map((item) => item.title)).toEqual(["task"]);
    });

    it("rejects a timed task whose end is not after its start", async () => {
        const database = makeDb();
        const id = await createTaskInDatabase(task(), database);

        await expect(createTaskInDatabase(task({endTime: at(10, 10)}), database)).rejects.toThrow(
            "End time must be after start time."
        );
        await expect(
            updateTaskInDatabase(
                {
                    ...task({endTime: at(10, 9)}),
                    id,
                },
                database
            )
        ).rejects.toThrow("End time must be after start time.");
    });

    it("rejects a task spanning more than one year", async () => {
        const database = makeDb();

        await expect(
            createTaskInDatabase(
                task({
                    startTime: new Date(2024, 0, 1),
                    endTime: new Date(2025, 6, 1),
                }),
                database
            )
        ).rejects.toThrow("more than one year");
    });
});
