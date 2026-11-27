import {afterEach, describe, expect, it} from "bun:test";
import {TaskiDB} from "../src/utils/database/database";
import {createCategory, readAllCategories, readCategoryById} from "../src/utils/database/category";

let counter = 0;
let tracked: TaskiDB[] = [];

const makeDb = () => {
    const database = new TaskiDB(`TaskiDB-category-test-${process.pid}-${counter++}`, false);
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
