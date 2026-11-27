import "fake-indexeddb/auto";
import {afterEach, describe, expect, it} from "bun:test";
import {populate, TaskiDB} from "../src/utils/database/database";

let counter = 0;
let tracked: TaskiDB[] = [];

const uniqueName = (label: string) => `TaskiDB-test-${label}-${process.pid}-${counter++}`;

const makeDb = (label: string, seed = false) => {
    const database = new TaskiDB(uniqueName(label), seed);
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

describe("TaskiDB", () => {
    it("has no profile table", () => {
        const database = makeDb("schema");

        expect(database.tables.map(table => table.name).sort()).toEqual(["category", "tasks"]);
    });

    it("seeds categories and tasks exactly once", async () => {
        const database = makeDb("seed");

        await populate(database);
        await populate(database);

        expect(await database.category.count()).toBe(3);
        expect(await database.tasks.count()).toBe(5);
    });

    it("populates a fresh database on open", async () => {
        const database = makeDb("populate-event", true);

        await database.open();

        expect(await database.category.count()).toBe(3);
        expect(await database.tasks.count()).toBe(5);
    });
});
