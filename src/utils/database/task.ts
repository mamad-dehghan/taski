import {db, TaskiDB} from "./database";
import {DexieTaskModel, TaskModel} from "../dataModels/task";
import dayjs from "dayjs";

export type TaskRow = DexieTaskModel;

const convertToDexieTaskModel = ({
    startTime,
    endTime,
    ...task
}: Omit<TaskModel, "id">): Omit<DexieTaskModel, "id"> => {
    return {
        ...task,
        startTime: startTime.getTime(),
        endTime: endTime.getTime(),
    };
};

export const convertToTaskModel = ({
    startTime,
    endTime,
    ...task
}: Omit<DexieTaskModel, "id">): Omit<TaskModel, "id"> => {
    return {
        ...task,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
    };
};

export const toTaskModel = (task: TaskRow): TaskModel => ({
    ...convertToTaskModel(task),
    id: task.id,
});

export const taskDayKey = (date: Date) => dayjs(date).format("YYYY-MM-DD");

export const readTasksInRange = async (
    startTime: Date,
    endTime: Date,
    database: TaskiDB = db
): Promise<TaskRow[]> => {
    return database.tasks
        .where("startTime")
        .below(endTime.getTime())
        .and((task) => task.endTime > startTime.getTime())
        .toArray() as unknown as Promise<TaskRow[]>;
};

export const readTasksForDays = async (
    days: Date[],
    database: TaskiDB = db
): Promise<Map<string, TaskModel[]>> => {
    const result = new Map<string, TaskModel[]>();
    if (!days.length) return result;

    const dayStarts = days.map((day) => dayjs(day).startOf("day"));
    const rangeStart = dayStarts.reduce((min, day) => (day.isBefore(min) ? day : min));
    const rangeEnd = dayStarts.reduce((max, day) => (day.isAfter(max) ? day : max)).add(1, "day");
    const tasks = await readTasksInRange(rangeStart.toDate(), rangeEnd.toDate(), database);

    for (const day of days) {
        const dayStart = dayjs(day).startOf("day").valueOf();
        const dayEnd = dayjs(day).startOf("day").add(1, "day").valueOf();
        result.set(
            taskDayKey(day),
            tasks
                .filter((task) => task.startTime < dayEnd && task.endTime > dayStart)
                .map(toTaskModel)
        );
    }

    return result;
};

export const deleteTaskInDatabase = async (id: number, database: TaskiDB = db): Promise<number> => {
    const task = await database.tasks.get(id);
    if (!task) throw new Error("Task not found.");
    await database.tasks.delete(id);
    return id;
};

const normalizeTaskTimes = <T extends Pick<TaskModel, "startTime" | "endTime" | "isAllDay">>(
    task: T
): T => {
    if (task.isAllDay) {
        const startTime = dayjs(task.startTime).startOf("day").toDate();
        return {...task, startTime, endTime: dayjs(startTime).endOf("day").toDate()};
    }
    if (task.endTime.getTime() <= task.startTime.getTime())
        throw new Error("End time must be after start time.", {cause: "InvalidTime"});
    return task;
};

const assertNoConflict = async (
    task: Pick<TaskModel, "startTime" | "endTime" | "categoryId" | "isAllDay">,
    excludeId: number | undefined,
    database: TaskiDB
): Promise<void> => {
    const conflictTask = await getConflictTask(task, excludeId, database);
    if (conflictTask) {
        throw new Error("رویداد با رویدادی دیگر تداخل دارد.", {cause: "Conflict"});
    }
};

export const createTaskInDatabase = async (
    task: Omit<TaskModel, "id">,
    database: TaskiDB = db
): Promise<number> => {
    const normalizedTask = normalizeTaskTimes(task);
    return database.transaction("rw", database.tasks, async () => {
        await assertNoConflict(normalizedTask, undefined, database);
        return database.tasks.add(convertToDexieTaskModel(normalizedTask));
    });
};

export const updateTaskInDatabase = async (
    {id, ...task}: TaskModel,
    database: TaskiDB = db
): Promise<TaskModel> => {
    const normalizedTask = normalizeTaskTimes(task);
    return database.transaction("rw", database.tasks, async () => {
        await assertNoConflict(normalizedTask, id, database);
        const convertedTask = convertToDexieTaskModel(normalizedTask);
        const updated = await database.tasks.update(id, convertedTask);
        if (!updated) throw new Error("Task not found.");
        return {id, ...normalizedTask};
    });
};

export const updateTaskDoneInDatabase = async (
    id: number,
    isDone: boolean,
    database: TaskiDB = db
): Promise<void> => {
    const updated = await database.tasks.update(id, {isDone});
    if (!updated) throw new Error("Task not found.");
};

export const readAllTaskFromDatabase = async (database: TaskiDB = db): Promise<TaskRow[]> => {
    return database.tasks.toArray() as unknown as Promise<TaskRow[]>;
};

export const readDayTasksFromDatabase = async (
    day: Date,
    database: TaskiDB = db
): Promise<TaskRow[]> => {
    const start = dayjs(day).startOf("day").toDate();
    const end = dayjs(day).startOf("day").add(1, "day").toDate();
    return readTasksInRange(start, end, database);
};

export const readDayTasksCountFromDatabase = async (
    day: Date,
    database: TaskiDB = db
): Promise<number> => {
    return (await readDayTasksFromDatabase(day, database)).length;
};

const getConflictTask = async (
    task: Pick<TaskModel, "startTime" | "endTime" | "categoryId" | "isAllDay">,
    excludeId: number | undefined,
    database: TaskiDB
): Promise<TaskRow | undefined> => {
    if (!task.categoryId || task.isAllDay) return undefined;

    const start = task.startTime.getTime();
    const end = task.endTime.getTime();

    return database.tasks
        .where("startTime")
        .below(end)
        .and(
            (candidate) =>
                candidate.categoryId === task.categoryId &&
                !candidate.isAllDay &&
                candidate.endTime > start &&
                (candidate as TaskRow).id !== excludeId
        )
        .first() as unknown as Promise<TaskRow | undefined>;
};
