import Dexie, {Table} from 'dexie';
import {DexieTaskModel} from "../dataModels/task";
import {DexieProfileModel} from "../dataModels/profile";
import {CategoryModel} from "../dataModels/category";

type SampleDataType = {
    profile: DexieProfileModel,
    categories: CategoryModel[],
    tasks: DexieTaskModel[],
}

enum Time {
    minute = 60000,
    hour = 3600000,
    day = 86400000,
    week = 604800000,
    month = 2592000000,
}

const sampleData: SampleDataType = {
    profile: {name: "Guest", preference: '{}'},
    categories: [
        {id: 1, title: "work", color: "#138433", description: "for work"},
        {id: 2, title: "business", color: "#138433", description: "for work"},
        {id: 3, title: "school", color: "#138433", description: "for work"},
    ],
    tasks: [
        {id: 1, title: "sample task 1", startTime: Date.now() - (2 * Time.week), endTime: Date.now() - (2 * Time.week - 3 * Time.hour), priority: "high", isDone: true, isAllDay: false, description: "", File: undefined, tags: ""},
        {id: 2, title: "homework", startTime: Date.now() - (2 * Time.week + 4 * Time.day), endTime: Date.now() - (2 * Time.week + 4 * Time.day - Time.hour - 14 * Time.minute), priority: "medium", isDone: false, isAllDay: true, categoryId: 1, description: "", File: undefined, tags: ""},
        {id: 3, title: "database", startTime: Date.now() - (9 * Time.day + 7 * Time.hour + 39 * Time.minute), endTime: Date.now() - (9 * Time.day + 7 * Time.hour + 12 * Time.minute), priority: "high", isDone: true, isAllDay: false, categoryId: 2, description: "", File: undefined, tags: ""},
        {id: 4, title: "UI/UX", startTime: Date.now(), endTime: Date.now() + (2 * Time.hour + 9 * Time.minute), priority: "low", isDone: false, isAllDay: false, categoryId: 1, description: "", File: undefined, tags: ""},
        {id: 5, title: "frontend", startTime: Date.now() + (Time.week - 5 * Time.hour - 18 * Time.minute), endTime: Date.now() + (Time.week - 3 * Time.hour + 24 * Time.minute), priority: "low", isDone: false, isAllDay: false, categoryId: 3, description: "", File: undefined, tags: ""},
    ]
}

export class TodoDB extends Dexie {
    tasks!: Table<Omit<DexieTaskModel, "id">, number>;
    profile!: Table<DexieProfileModel, number>;
    category!: Table<Omit<CategoryModel, "id">, number>;

    constructor(name = "TodoDB", seed = true) {
        super(name);
        this.version(1).stores({
            tasks: '++id, [startTime+endTime]',
            profile: '++id',
            category: '++id, title'
        });
        this.version(2).stores({
            tasks: '++id, startTime, endTime, categoryId',
            // Dexie cannot change the primary key from ++id to id; keep ++id and always use key 1.
            profile: '++id',
            category: '++id, title'
        }).upgrade(async tx => {
            const profile = tx.table<DexieProfileModel>("profile");
            const keys = await profile.toCollection().primaryKeys();
            const [firstKey, ...extraKeys] = keys;

            for (const key of extraKeys)
                await profile.delete(key);

            if (firstKey !== undefined && firstKey !== 1) {
                const first = await profile.get(firstKey);
                if (first) {
                    await profile.delete(firstKey);
                    await profile.put({...first, id: 1} as DexieProfileModel);
                }
            }
        });
        if (seed)
            this.on("populate", () => populate(this));
    }
}

export const db = new TodoDB();

export const STORAGE_EVENT = "taski:storage";

export type StorageEventDetail = {
    type: "versionchange" | "blocked" | "error";
    error?: unknown;
}

export const notifyStorage = (detail: StorageEventDetail): void => {
    if (typeof window !== "undefined")
        window.dispatchEvent(new CustomEvent<StorageEventDetail>(STORAGE_EVENT, {detail}));
}

db.on("versionchange", () => {
    db.close();
    notifyStorage({type: "versionchange"});
});
db.on("blocked", () => notifyStorage({type: "blocked"}));

if (typeof navigator !== "undefined" && navigator.storage?.persist)
    void navigator.storage.persist().catch(() => undefined);

export async function populate(database: TodoDB = db) {
    if (await database.profile.get(1))
        return

    await database.profile.put({...sampleData.profile, id: 1} as DexieProfileModel & {id: number});
    await database.category.bulkAdd(sampleData.categories);
    await database.tasks.bulkAdd(sampleData.tasks);
}
