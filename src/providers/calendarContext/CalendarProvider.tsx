import React, {ReactNode, useCallback} from "react";
import {CalendarContext} from "./calendarContext";
import {useCalendarRoute} from "./useCalendarRoute";
import dayjs from "dayjs";
import {Redirect} from "wouter";
import {todayCalendarUrl} from "../../utils/calendar/calendar";
import {usePreferencesStore} from "../../stores/preferences";

type props = {
    children: ReactNode;
};
export const CalendarProvider = ({children}: props) => {
    const {invalid, mode, day} = useCalendarRoute();
    const calendarSystem = usePreferencesStore((state) => state.calendarSystem);

    const dayjsLocal = useCallback(
        (args: ReturnType<typeof dayjs>) =>
            calendarSystem === "jalali" ? args.calendar("jalali").locale("fa") : args,
        [calendarSystem]
    );

    const value = {
        day,
        mode,
        dayjsLocal,
    };

    if (invalid) return <Redirect to={todayCalendarUrl()} replace />;

    return <CalendarContext.Provider value={value}>{children}</CalendarContext.Provider>;
};
