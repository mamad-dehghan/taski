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
