import React, {ReactNode} from 'react';
import {CalendarContext} from "./calendarContext";
import {useCalendarRoute} from "./useCalendarRoute";
import dayjs from "dayjs";
import {Redirect} from "wouter";
import {todayCalendarUrl} from "../../utils/calendar/calendar";

type props = {
    children: ReactNode
}
const isJalali = true;
export const CalendarProvider = ({children}: props) => {
    const {invalid, mode, day} = useCalendarRoute()

    const value = {
        day,
        mode,
        dayjsLocal: (args: ReturnType<typeof dayjs>) =>
            isJalali ?
                args.calendar('jalali').locale('fa') :
                args
    }

    if (invalid)
        return <Redirect to={todayCalendarUrl()} replace />

    return (
        <CalendarContext.Provider value={value}>
            {children}
        </CalendarContext.Provider>
    );
};
