export const mergeDate = (current: Date, selected: Date): Date => {
    const next = new Date(current);
    next.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
    return next;
};

export const mergeTime = (current: Date, hour: number, minute: number): Date => {
    const next = new Date(current);
    next.setHours(hour, minute, 0, 0);
    return next;
};

export type TwelveHourTime = {
    hour: number;
    minute: number;
    pm: boolean;
};

export const to12Hour = (date: Date): TwelveHourTime => {
    const hour = date.getHours();
    return {
        hour: hour % 12 || 12,
        minute: date.getMinutes(),
        pm: hour >= 12,
    };
};

export const formatHourLabel = (hour: number): string =>
    `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;

export const from12Hour = (current: Date, hour: number, minute: number, pm: boolean): Date =>
    mergeTime(
        current,
        (Math.min(12, Math.max(1, Math.trunc(hour))) % 12) + (pm ? 12 : 0),
        Math.min(59, Math.max(0, Math.trunc(minute)))
    );

export type DayRangePosition = "in" | "start" | "end";

export const dayRangePosition = (
    item: Date,
    range?: {start: Date; end: Date}
): DayRangePosition | undefined => {
    if (!range) return undefined;
    const day = new Date(item).setHours(0, 0, 0, 0);
    const start = new Date(range.start).setHours(0, 0, 0, 0);
    const end = new Date(range.end).setHours(0, 0, 0, 0);
    if (start === end) return undefined;
    const min = Math.min(start, end);
    const max = Math.max(start, end);
    if (day === min) return "start";
    if (day === max) return "end";
    if (day > min && day < max) return "in";
    return undefined;
};

export type DayRange = {
    start: number;
    end: number;
    dayStart: number;
    dayEnd: number;
};

export const clampToDay = (start: Date, end: Date, day: Date): DayRange => {
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    return {
        start: Math.max(start.getTime(), dayStart.getTime()),
        end: Math.min(end.getTime(), dayEnd.getTime()),
        dayStart: dayStart.getTime(),
        dayEnd: dayEnd.getTime(),
    };
};

export const dayRangePercent = (range: DayRange): {start: number; duration: number} => {
    const dayLength = range.dayEnd - range.dayStart;
    return {
        start: (100 * (range.start - range.dayStart)) / dayLength,
        duration: (100 * (range.end - range.start)) / dayLength,
    };
};

export const formatClampedTime = (
    start: Date,
    end: Date,
    day: Date,
    format: (value: Date) => string
): string => {
    const range = clampToDay(start, end, day);
    return `${format(new Date(range.start))} – ${format(new Date(range.end))}`;
};
