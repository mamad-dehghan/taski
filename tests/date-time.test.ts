import {describe, expect, it} from "bun:test";
import {
    clampToDay,
    dayRangePercent,
    dayRangePosition,
    formatClampedTime,
    formatHourLabel,
    from12Hour,
    mergeDate,
    mergeTime,
    to12Hour,
} from "../src/utils/calendar/dateTime";

const at = (year: number, month: number, day: number, hour: number, minute: number) =>
    new Date(year, month, day, hour, minute, 0, 0);

describe("date/time merging", () => {
    it("changes the date but keeps the time", () => {
        const current = at(2026, 10, 27, 14, 30);
        const selected = at(2024, 4, 10, 0, 0);

        const merged = mergeDate(current, selected);

        expect([merged.getFullYear(), merged.getMonth(), merged.getDate()]).toEqual([2024, 4, 10]);
        expect([merged.getHours(), merged.getMinutes()]).toEqual([14, 30]);
    });

    it("changes the time but keeps the date", () => {
        const current = at(2026, 10, 27, 14, 30);

        const midnight = mergeTime(current, 0, 5);
        const noon = mergeTime(current, 12, 30);
        const late = mergeTime(current, 23, 59);

        expect([midnight.getDate(), midnight.getHours(), midnight.getMinutes()]).toEqual([
            27, 0, 5,
        ]);
        expect([noon.getDate(), noon.getHours(), noon.getMinutes()]).toEqual([27, 12, 30]);
        expect([late.getDate(), late.getHours(), late.getMinutes()]).toEqual([27, 23, 59]);
    });

    it("converts a 24-hour value to the 12-hour clock", () => {
        expect(to12Hour(at(2026, 10, 27, 0, 5))).toEqual({hour: 12, minute: 5, pm: false});
        expect(to12Hour(at(2026, 10, 27, 11, 59))).toEqual({hour: 11, minute: 59, pm: false});
        expect(to12Hour(at(2026, 10, 27, 12, 30))).toEqual({hour: 12, minute: 30, pm: true});
        expect(to12Hour(at(2026, 10, 27, 13, 0))).toEqual({hour: 1, minute: 0, pm: true});
        expect(to12Hour(at(2026, 10, 27, 23, 59))).toEqual({hour: 11, minute: 59, pm: true});
    });

    it("converts the 12-hour clock back without shifting the date", () => {
        const current = at(2026, 10, 27, 8, 0);

        expect([
            from12Hour(current, 12, 5, false).getHours(),
            from12Hour(current, 12, 5, false).getDate(),
        ]).toEqual([0, 27]);
        expect([
            from12Hour(current, 12, 30, true).getHours(),
            from12Hour(current, 12, 30, true).getDate(),
        ]).toEqual([12, 27]);
        expect(from12Hour(current, 1, 15, true).getHours()).toBe(13);
        expect(from12Hour(current, 1, 15, false).getHours()).toBe(1);
    });

    it("clamps out-of-range input instead of rolling into the next hour or day", () => {
        const current = at(2026, 10, 27, 8, 0);

        const zeroHour = from12Hour(current, 0, 0, false);
        expect([zeroHour.getDate(), zeroHour.getHours(), zeroHour.getMinutes()]).toEqual([
            27, 1, 0,
        ]);

        expect(from12Hour(current, 13, 0, false).getHours()).toBe(0);

        const overflow = from12Hour(current, 99, 99, true);
        expect([overflow.getDate(), overflow.getHours(), overflow.getMinutes()]).toEqual([
            27, 12, 59,
        ]);

        expect(from12Hour(current, 1, -5, false).getMinutes()).toBe(0);
    });
});

describe("hour labels", () => {
    it("labels midnight, noon and the last hour of the day correctly", () => {
        expect(formatHourLabel(0)).toBe("12 AM");
        expect(formatHourLabel(11)).toBe("11 AM");
        expect(formatHourLabel(12)).toBe("12 PM");
        expect(formatHourLabel(23)).toBe("11 PM");
    });

    it("produces one unique label per hour of the day", () => {
        const labels = Array.from({length: 24}, (_, hour) => formatHourLabel(hour));

        expect(new Set(labels).size).toBe(24);
    });
});

describe("date range positions", () => {
    const jan30 = new Date(2026, 0, 30);
    const feb2 = new Date(2026, 1, 2);
    const range = {start: jan30, end: feb2};

    it("marks a range that crosses a month boundary by date, not day number", () => {
        expect(dayRangePosition(jan30, range)).toBe("start");
        expect(dayRangePosition(new Date(2026, 0, 31), range)).toBe("in");
        expect(dayRangePosition(new Date(2026, 1, 1), range)).toBe("in");
        expect(dayRangePosition(feb2, range)).toBe("end");
        expect(dayRangePosition(new Date(2026, 0, 29), range)).toBeUndefined();
        expect(dayRangePosition(new Date(2026, 1, 3), range)).toBeUndefined();
        expect(dayRangePosition(new Date(2026, 0, 2), range)).toBeUndefined();
    });

    it("handles reversed drags and single-day ranges", () => {
        const reversed = {start: feb2, end: jan30};

        expect(dayRangePosition(jan30, reversed)).toBe("start");
        expect(dayRangePosition(new Date(2026, 0, 31), reversed)).toBe("in");
        expect(dayRangePosition(feb2, reversed)).toBe("end");
        expect(dayRangePosition(jan30, {start: jan30, end: jan30})).toBeUndefined();
        expect(dayRangePosition(jan30, undefined)).toBeUndefined();
    });

    it("ignores the time of day", () => {
        expect(dayRangePosition(new Date(2026, 0, 30, 23, 59), range)).toBe("start");
        expect(dayRangePosition(new Date(2026, 1, 2, 23, 59), range)).toBe("end");
    });
});

describe("clamping tasks to a day", () => {
    const day = at(2026, 10, 27, 0, 0);

    it("starts a task that began on an earlier day at midnight", () => {
        const range = clampToDay(at(2026, 10, 26, 22, 0), at(2026, 10, 27, 2, 0), day);

        expect(new Date(range.start).getTime()).toBe(at(2026, 10, 27, 0, 0).getTime());
        expect(new Date(range.end).getTime()).toBe(at(2026, 10, 27, 2, 0).getTime());
    });

    it("ends a task that continues into the next day at midnight", () => {
        const range = clampToDay(at(2026, 10, 27, 22, 0), at(2026, 10, 28, 2, 0), day);

        expect(new Date(range.start).getTime()).toBe(at(2026, 10, 27, 22, 0).getTime());
        expect(new Date(range.end).getTime()).toBe(at(2026, 10, 28, 0, 0).getTime());
    });

    it("formats a cross-day task clipped to each shown day", () => {
        const format = (value: Date) =>
            `${value.getHours()}:${String(value.getMinutes()).padStart(2, "0")}`;

        expect(
            formatClampedTime(
                at(2026, 10, 27, 22, 0),
                at(2026, 10, 28, 2, 0),
                at(2026, 10, 27, 0, 0),
                format
            )
        ).toBe("22:00 – 0:00");
        expect(
            formatClampedTime(
                at(2026, 10, 27, 22, 0),
                at(2026, 10, 28, 2, 0),
                at(2026, 10, 28, 0, 0),
                format
            )
        ).toBe("0:00 – 2:00");
    });

    it("leaves a same-day task untouched", () => {
        const start = at(2026, 10, 27, 9, 0);
        const end = at(2026, 10, 27, 10, 30);

        const range = clampToDay(start, end, day);

        expect(range).toEqual({
            start: start.getTime(),
            end: end.getTime(),
            dayStart: at(2026, 10, 27, 0, 0).getTime(),
            dayEnd: at(2026, 10, 28, 0, 0).getTime(),
        });
    });

    it("converts a clamped task into day percentages", () => {
        const position = dayRangePercent(
            clampToDay(at(2026, 10, 27, 9, 0), at(2026, 10, 27, 18, 0), day)
        );

        expect(position.start).toBeCloseTo(37.5);
        expect(position.duration).toBeCloseTo(37.5);
    });

    it("converts a multi-day task from midnight to midnight", () => {
        const range = clampToDay(at(2026, 10, 26, 22, 0), at(2026, 10, 28, 2, 0), day);
        const position = dayRangePercent(range);

        expect(position.start).toBe(0);
        expect(position.duration).toBe(100);
    });
});
