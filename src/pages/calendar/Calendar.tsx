import React, {useContext} from "react";
import {MonthGrid} from "../../components/monthGrid/MonthGrid";
import {TimeGrid} from "../../components/timeGrid/TimeGrid";
import {ScheduleView} from "../../components/schedule/ScheduleView";
import {CalendarContext} from "../../providers/calendarContext/calendarContext";
import {CalendarShowModel} from "../../utils/calendar/calendar";

export const Calendar = () => {
    const {mode, day} = useContext(CalendarContext);
    if (!day || !mode) return <></>;

    if (mode === CalendarShowModel.schedule) return <ScheduleView key={day.toJSON() + mode} />;

    if (mode === CalendarShowModel.month) return <MonthGrid key={day.toJSON() + mode} date={day} />;

    return <TimeGrid key={day.toJSON() + mode} date={day} mode={mode} />;
};
