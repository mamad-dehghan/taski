import {db, TaskiDB} from "./database";
import {CategoryModel} from "../dataModels/category";
import {DexieTaskModel} from "../dataModels/task";
import {readAllCategories} from "./category";
import {readAllTaskFromDatabase, MAX_TASK_SPAN} from "./task";

export const BACKUP_VERSION = 1;

export type TaskiBackup = {
    version: typeof BACKUP_VERSION;
    exportedAt: string;
    categories: CategoryModel[];
    tasks: DexieTaskModel[];
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null;

const isCategory = (value: unknown): value is CategoryModel =>
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.color === "string" &&
    (value.description === undefined || typeof value.description === "string");

const isTask = (value: unknown): value is DexieTaskModel =>
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.startTime === "number" &&
    Number.isFinite(value.startTime) &&
    typeof value.endTime === "number" &&
    Number.isFinite(value.endTime) &&
    value.endTime > value.startTime &&
    value.endTime - value.startTime <= MAX_TASK_SPAN &&
    (value.priority === "low" || value.priority === "medium" || value.priority === "high") &&
    typeof value.isDone === "boolean" &&
    typeof value.isAllDay === "boolean" &&
    (value.categoryId === undefined || typeof value.categoryId === "number") &&
    (value.description === undefined || typeof value.description === "string") &&
    (value.tags === undefined || typeof value.tags === "string");

export const parseBackup = (raw: string): TaskiBackup => {
    let value: unknown;
    try {
        value = JSON.parse(raw);
    } catch {
        throw new Error("The selected file is not valid JSON.");
    }
    if (!isRecord(value) || value.version !== BACKUP_VERSION)
        throw new Error("Unsupported backup file.");
    if (!Array.isArray(value.categories) || !value.categories.every(isCategory))
        throw new Error("Invalid categories in the backup file.");
    if (!Array.isArray(value.tasks) || !value.tasks.every(isTask))
        throw new Error("Invalid tasks in the backup file.");
    return {
        version: BACKUP_VERSION,
        exportedAt: typeof value.exportedAt === "string" ? value.exportedAt : "",
        categories: value.categories,
        tasks: value.tasks,
    };
};

export const createBackup = async (database: TaskiDB = db): Promise<TaskiBackup> =>
    database.transaction("r", database.tasks, database.category, async () => ({
        version: BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        categories: await readAllCategories(database),
        tasks: await readAllTaskFromDatabase(database),
    }));

export const importBackup = async (raw: string, database: TaskiDB = db): Promise<TaskiBackup> => {
    const backup = parseBackup(raw);
    await database.transaction("rw", database.tasks, database.category, async () => {
        await database.tasks.clear();
        await database.category.clear();
        await database.category.bulkAdd(backup.categories);
        await database.tasks.bulkAdd(backup.tasks);
    });
    return backup;
};
