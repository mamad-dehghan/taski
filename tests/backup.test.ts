import {afterEach, describe, expect, it} from "bun:test";
import {TaskiDB} from "../src/utils/database/database";
import {BACKUP_VERSION, createBackup, importBackup} from "../src/utils/database/backup";
import {createCategory} from "../src/utils/database/category";
import {createTaskInDatabase, readTasksForDays, taskDayKey} from "../src/utils/database/task";

let counter = 0;
let tracked: TaskiDB[] = [];

const makeDb = () => {
    const database = new TaskiDB(`TaskiDB-backup-test-${process.pid}-${counter++}`, false);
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

const taskRow = (id: number) => ({
    id,
    title: "duplicate",
    startTime: at(10, 10).getTime(),
    endTime: at(10, 11).getTime(),
    priority: "low",
    isDone: false,
    isAllDay: false,
});

describe("JSON backup", () => {
    it("round-trips categories and tasks into another database", async () => {
        const source = makeDb();
        const categoryId = await createCategory({title: "work", color: "#138433"}, source);
        await createTaskInDatabase(
            {
                title: "task",
                startTime: at(10, 10),
                endTime: at(10, 11),
                priority: "low",
                isDone: false,
                isAllDay: false,
                categoryId,
            },
            source
        );

        const target = makeDb();
        await importBackup(JSON.stringify(await createBackup(source)), target);

        expect(await target.category.count()).toBe(1);
        expect(await target.tasks.count()).toBe(1);
        const [stored] = await target.tasks.toArray();
        expect(stored).toMatchObject({title: "task", categoryId});
        const byDay = await readTasksForDays([at(10, 0)], target);
        expect(byDay.get(taskDayKey(at(10, 0)))?.map((item) => item.title)).toEqual(["task"]);
    });

    it("replaces the current data", async () => {
        const target = makeDb();
        await createCategory({title: "old", color: "#000000"}, target);

        await importBackup(
            JSON.stringify({
                version: BACKUP_VERSION,
                exportedAt: "",
                categories: [],
                tasks: [],
            }),
            target
        );

        expect(await target.category.count()).toBe(0);
        expect(await target.tasks.count()).toBe(0);
    });

    it("rejects invalid files before touching stored data", async () => {
        const database = makeDb();
        await createCategory({title: "keep", color: "#000000"}, database);

        await expect(importBackup("{not json", database)).rejects.toThrow("not valid JSON");
        await expect(
            importBackup(JSON.stringify({version: 99, categories: [], tasks: []}), database)
        ).rejects.toThrow("Unsupported");
        await expect(
            importBackup(
                JSON.stringify({
                    version: BACKUP_VERSION,
                    categories: [],
                    tasks: [{...taskRow(1), startTime: "yesterday"}],
                }),
                database
            )
        ).rejects.toThrow("Invalid tasks");

        expect(await database.category.count()).toBe(1);
    });

    it("rejects a task longer than the maximum span", async () => {
        const database = makeDb();

        await expect(
            importBackup(
                JSON.stringify({
                    version: BACKUP_VERSION,
                    exportedAt: "",
                    categories: [],
                    tasks: [
                        {
                            ...taskRow(1),
                            startTime: new Date(2020, 0, 1).getTime(),
                            endTime: new Date(2022, 0, 1).getTime(),
                        },
                    ],
                }),
                database
            )
        ).rejects.toThrow("Invalid tasks");

        expect(await database.tasks.count()).toBe(0);
    });

    it("rolls back a failed write and keeps the previous data", async () => {
        const database = makeDb();
        await createCategory({title: "keep", color: "#000000"}, database);

        await expect(
            importBackup(
                JSON.stringify({
                    version: BACKUP_VERSION,
                    exportedAt: "",
                    categories: [],
                    tasks: [taskRow(1), taskRow(1)],
                }),
                database
            )
        ).rejects.toThrow();

        expect(await database.category.count()).toBe(1);
        expect(await database.tasks.count()).toBe(0);
    });
});
