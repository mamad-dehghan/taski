import {describe, expect, it} from "bun:test";
import {mergeDate, mergeTime, toTimeParts} from "../src/utils/calendar/dateTime";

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

        expect([midnight.getDate(), midnight.getHours(), midnight.getMinutes()]).toEqual([27, 0, 5]);
        expect([noon.getDate(), noon.getHours(), noon.getMinutes()]).toEqual([27, 12, 30]);
        expect([late.getDate(), late.getHours(), late.getMinutes()]).toEqual([27, 23, 59]);
    });

    it("reads 24-hour parts without the 12-hour boundary bug", () => {
        expect(toTimeParts(at(2026, 10, 27, 0, 5))).toEqual({hour: 0, minute: 5});
        expect(toTimeParts(at(2026, 10, 27, 11, 59))).toEqual({hour: 11, minute: 59});
        expect(toTimeParts(at(2026, 10, 27, 12, 30))).toEqual({hour: 12, minute: 30});
        expect(toTimeParts(at(2026, 10, 27, 23, 59))).toEqual({hour: 23, minute: 59});
    });
});
