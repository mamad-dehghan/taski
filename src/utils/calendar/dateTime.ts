export type TimeParts = {
    hour: number;
    minute: number;
}

export const mergeDate = (current: Date, selected: Date): Date => {
    const next = new Date(current);
    next.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
    return next;
}

export const mergeTime = (current: Date, hour: number, minute: number): Date => {
    const next = new Date(current);
    next.setHours(hour, minute, 0, 0);
    return next;
}

export const toTimeParts = (date: Date): TimeParts => ({
    hour: date.getHours(),
    minute: date.getMinutes(),
});

export type DayRange = {
    start: number;
    end: number;
    dayStart: number;
    dayEnd: number;
}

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
}
