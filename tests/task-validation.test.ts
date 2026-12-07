import {describe, expect, it} from "bun:test";
import {object} from "yup";
import {taskValidations} from "../src/utils/modelValidations/task";

const schema = object().shape(taskValidations);

const values = (overrides: Record<string, unknown> = {}) => ({
    title: "task",
    description: "",
    startTime: new Date(2024, 4, 10, 10, 0),
    endTime: new Date(2024, 4, 10, 11, 0),
    tags: "",
    priority: "low",
    isDone: false,
    isAllDay: false,
    ...overrides,
});

describe("task time validation", () => {
    it("requires a timed task to end after it starts", async () => {
        await expect(schema.isValid(values({endTime: new Date(2024, 4, 10, 10, 0)}))).resolves.toBe(
            false
        );
        await expect(schema.isValid(values({endTime: new Date(2024, 4, 10, 9, 0)}))).resolves.toBe(
            false
        );
        await expect(schema.isValid(values())).resolves.toBe(true);
    });

    it("lets an all-day task carry an end before its start for normalization", async () => {
        await expect(
            schema.isValid(
                values({
                    isAllDay: true,
                    startTime: new Date(2024, 4, 11, 0, 0),
                    endTime: new Date(2024, 4, 10, 13, 0),
                })
            )
        ).resolves.toBe(true);
    });
});
