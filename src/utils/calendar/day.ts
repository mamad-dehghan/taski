import {useContext, useMemo} from "react";
import dayjs, {Dayjs} from "dayjs";
import {CalendarContext} from "../../providers/calendarContext/calendarContext";

export const useDayObject = (date: Dayjs) => {
    const {dayjsLocal} = useContext(CalendarContext);
    return useMemo(() => [dayjsLocal(dayjs(date))], [date, dayjsLocal]);
};
