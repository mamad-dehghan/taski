import {afterEach, describe, expect, it} from "bun:test";
import {TodoDB} from "../src/utils/database/database";
import {createProfile, readProfile, updateProfile} from "../src/utils/database/profile";
import {createCategory, readAllCategories, readCategoryById} from "../src/utils/database/category";

let counter = 0;
let tracked: TodoDB[] = [];

const makeDb = () => {
    const database = new TodoDB(`TodoDB-profile-test-${process.pid}-${counter++}`, false);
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

describe("profile storage", () => {
    it("upserts a single profile and keeps the existing preference", async () => {
        const database = makeDb();

        await createProfile({name: "First", email: "first@example.com", preference: '{"primary":10}'}, database);
        await createProfile({name: "Second", preference: '{"primary":20}'}, database);

        expect(await database.profile.count()).toBe(1);
        expect(await readProfile(database)).toMatchObject({
            id: 1,
            name: "Second",
            preference: '{"primary":10}',
        });
    });

    it("awaits updates and reports a missing profile", async () => {
        const database = makeDb();
        await createProfile({name: "First", preference: "{}"}, database);

        await updateProfile({name: "Updated"}, database);
        expect((await readProfile(database))?.name).toBe("Updated");

        const empty = makeDb();
        await expect(updateProfile({name: "Missing"}, empty)).rejects.toThrow("Profile not found.");
    });
});

describe("category storage", () => {
    it("rejects duplicate titles and reads categories by id", async () => {
        const database = makeDb();

        const id = await createCategory({title: "work", color: "#138433"}, database);

        await expect(createCategory({title: "work", color: "#000000"}, database))
            .rejects.toThrow("Another category with this title exist");

        expect(await readAllCategories(database)).toHaveLength(1);
        expect(await readCategoryById(id, database)).toMatchObject({title: "work"});
    });
});
