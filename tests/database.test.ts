import "fake-indexeddb/auto";
import {afterEach, describe, expect, it} from "bun:test";
import Dexie from "dexie";
import {populate, TodoDB} from "../src/utils/database/database";

let counter = 0;
let tracked: TodoDB[] = [];

const uniqueName = (label: string) => `TodoDB-test-${label}-${process.pid}-${counter++}`;

const makeDb = (label: string, seed = false) => {
    const database = new TodoDB(uniqueName(label), seed);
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

describe("TodoDB seeding", () => {
    it("seeds profile, categories and tasks exactly once", async () => {
        const database = makeDb("seed");

        await populate(database);
        await populate(database);

        expect(await database.profile.count()).toBe(1);
        expect(await database.profile.get(1)).toMatchObject({name: "Guest"});
        expect(await database.category.count()).toBe(3);
        expect(await database.tasks.count()).toBe(5);
    });

    it("populates a fresh database on open", async () => {
        const database = makeDb("populate-event", true);

        await database.open();

        expect(await database.profile.get(1)).toMatchObject({name: "Guest"});
        expect(await database.tasks.count()).toBe(5);
    });
});

describe("TodoDB v1 to v2 migration", () => {
    it("keeps data and normalizes the profile to key 1", async () => {
        const name = uniqueName("migration");
        const legacy = new Dexie(name);
        legacy.version(1).stores({
            tasks: "++id, [startTime+endTime]",
            profile: "++id",
            category: "++id, title",
        });
        await legacy.open();
        await legacy.table("profile").add({name: "Legacy", preference: '{"primary":123}'}, 5);
        await legacy.table("category").add({title: "legacy", color: "#000"});
        await legacy.table("tasks").add({
            title: "legacy task",
            startTime: Date.UTC(2024, 4, 10, 9),
            endTime: Date.UTC(2024, 4, 10, 10),
            priority: "low",
            isDone: false,
            isAllDay: false,
        });
        legacy.close();

        const upgraded = new TodoDB(name, false);
        tracked.push(upgraded);
        await upgraded.open();

        expect(await upgraded.profile.get(1)).toMatchObject({name: "Legacy"});
        expect(await upgraded.profile.get(5)).toBeUndefined();
        expect(await upgraded.category.count()).toBe(1);
        expect(await upgraded.tasks.count()).toBe(1);
        expect(await upgraded.tasks.where("startTime").aboveOrEqual(0).count()).toBe(1);
    });
});
