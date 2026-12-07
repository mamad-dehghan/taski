import {describe, expect, it} from "bun:test";
import dayjs, {Dayjs} from "dayjs";
import {
    calendarDayUrl,
    findDateFromParams,
    isCalendarMode,
    toRouteDate,
    todayCalendarUrl,
} from "../src/utils/calendar/calendar";
import {calcMonthObject, getMonthCellTasks} from "../src/utils/calendar/month";
import {calcWeekObject} from "../src/utils/calendar/week";

describe("findDateFromParams", () => {
    it("parses a Gregorian URL date in local time", () => {
        const date = findDateFromParams("2024-05-10");

        expect(date).toBeInstanceOf(Date);
        expect(date?.getFullYear()).toBe(2024);
        expect(date?.getMonth()).toBe(4);
        expect(date?.getDate()).toBe(10);
    });

    it("rejects malformed and normalized dates", () => {
        expect(findDateFromParams("")).toBeUndefined();
        expect(findDateFromParams("hello")).toBeUndefined();
        expect(findDateFromParams("2024-5-1")).toBeUndefined();
        expect(findDateFromParams("2024-13-01")).toBeUndefined();
        expect(findDateFromParams("2024-02-31")).toBeUndefined();
    });
});

describe("calendar mode", () => {
    it("accepts only known modes", () => {
        expect(isCalendarMode("day")).toBe(true);
        expect(isCalendarMode("schedule")).toBe(true);
        expect(isCalendarMode("year")).toBe(false);
        expect(isCalendarMode(undefined)).toBe(false);
    });
});

describe("calendar URLs", () => {
    it("formats a local date as a Gregorian route", () => {
        expect(toRouteDate(new Date(2024, 4, 10))).toBe("2024-05-10");
        expect(calendarDayUrl(new Date(2024, 4, 10))).toBe("/dashboard/calendar/day/2024-05-10");
        expect(todayCalendarUrl()).toMatch(/^\/dashboard\/calendar\/day\/\d{4}-\d{2}-\d{2}$/);
    });
});

describe("week days", () => {
    it("returns seven consecutive days from the start of the week", () => {
        const date = dayjs("2024-05-10");
        const days = calcWeekObject(date, (value) => value);

        expect(days).toHaveLength(7);
        expect(days[0].isSame(date.startOf("week"), "day")).toBe(true);
        days.forEach((day, index) =>
            expect(day.isSame(days[0].add(index, "day"), "day")).toBe(true)
        );
    });
});

describe("month cell tasks", () => {
    it("shows the first two tasks and counts the rest", () => {
        expect(getMonthCellTasks([1, 2, 3])).toEqual({visible: [1, 2], more: 1});
    });

    it("never reports a negative overflow", () => {
        expect(getMonthCellTasks([])).toEqual({visible: [], more: 0});
        expect(getMonthCellTasks([1])).toEqual({visible: [1], more: 0});
    });
});

describe("month grid alignment", () => {
    const expectAlignedRows = (days: Dayjs[], weekStartDay: number) => {
        expect(days.length % 7).toBe(0);
        days.forEach((day, index) => {
            expect(day.day()).toBe((weekStartDay + index) % 7);
            if (index > 0) expect(day.isSame(days[index - 1].add(1, "day"), "day")).toBe(true);
        });
    };

    it("aligns a Jalali month under the Saturday week start", () => {
        const local = dayjs("2026-11-22").calendar("jalali").locale("fa");
        const days = calcMonthObject(local, (value) => value.calendar("jalali").locale("fa"));

        expectAlignedRows(days, 6);
        expect(days[0].format("YYYY-MM-DD")).toBe("1405-08-30");
        expect(days[1].format("YYYY-MM-DD")).toBe("1405-09-01");
    });

    it("aligns a Gregorian month under the Sunday week start", () => {
        const days = calcMonthObject(dayjs("2024-05-10"), (value) => value);

        expectAlignedRows(days, 0);
        expect(days[0].format("YYYY-MM-DD")).toBe("2024-04-28");
        expect(days[3].format("YYYY-MM-DD")).toBe("2024-05-01");
    });
});
