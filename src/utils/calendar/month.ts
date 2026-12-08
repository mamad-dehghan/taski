import dayjs, {Dayjs} from "dayjs";
import {useContext, useMemo} from "react";
import {CalendarContext} from "../../providers/calendarContext/calendarContext";

export const useMonthDet = () => {
    const {dayjsLocal} = useContext(CalendarContext);
    return Array.from({length: 12}).map((_, i) =>
        dayjsLocal(dayjs(new Date())).startOf("year").set("month", i)
    );
};

export const useMonthObject = (date: Dayjs) => {
    const {dayjsLocal} = useContext(CalendarContext);
    return useMemo(() => calcMonthObject(date, dayjsLocal), [date, dayjsLocal]);
};
export const getMonthCellTasks = <T>(tasks: T[], limit = 2): {visible: T[]; more: number} => ({
    visible: tasks.slice(0, limit),
    more: Math.max(tasks.length - limit, 0),
});

export const calcMonthObject = (date: Dayjs, dayjsLocal: (a: Dayjs) => dayjs.Dayjs): Dayjs[] => {
    const firstCurrMonDay = dayjsLocal(dayjs(date)).set("D", 1);
    const lastCurrMonDay = firstCurrMonDay.endOf("month").startOf("day");
    const currMonLength = lastCurrMonDay.get("D");
    // Offset from the locale week start; jalaliday's startOf("week") is 01:00, so diff is unreliable.
    const weekStartDay = firstCurrMonDay.startOf("week").day();
    const preMonDays = (firstCurrMonDay.day() - weekStartDay + 7) % 7;
    const nextMonthDays = 6 - ((lastCurrMonDay.day() - weekStartDay + 7) % 7);
    const preMonth = Array.from({length: preMonDays})
        .map((_, i) => dayjsLocal(dayjs(firstCurrMonDay)).subtract(i + 1, "day"))
        .reverse();
    const currMonth = Array.from({length: currMonLength}).map((_, i) =>
        dayjsLocal(dayjs(firstCurrMonDay)).add(i, "day")
    );
    const nextMonth = Array.from({length: nextMonthDays}).map((_, i) =>
        dayjsLocal(dayjs(lastCurrMonDay)).add(i + 1, "day")
    );
    return [...preMonth, ...currMonth, ...nextMonth];
};
