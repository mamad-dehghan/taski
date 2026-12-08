import {useContext, useMemo} from "react";
import {CalendarContext} from "../../providers/calendarContext/calendarContext";
import dayjs, {Dayjs} from "dayjs";

export const useWeekObject = (date: Dayjs) => {
    const {dayjsLocal} = useContext(CalendarContext);
    return useMemo(() => calcWeekObject(date, dayjsLocal), [date, dayjsLocal]);
};
export const calcWeekObject = (
    date: Dayjs,
    dayjsLocal: (a: dayjs.Dayjs) => dayjs.Dayjs
): Dayjs[] => {
    const currDay = dayjsLocal(dayjs(date)).startOf("day");
    const firstWeekDay = dayjsLocal(dayjs(currDay)).startOf("week");
    return Array.from({length: 7}).map((_, i) => dayjsLocal(dayjs(firstWeekDay)).add(i, "day"));
};
