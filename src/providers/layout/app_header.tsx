import React, {useContext} from 'react';
import {colorOptions, fillOptions, GroupButton, IconButton, Select, sizeOptions} from "kitty";
import {CaretLeftIcon, CaretRightIcon} from "@phosphor-icons/react";
import {CalendarContext} from "../calendarContext/calendarContext";
import {useLocation} from "wouter";
import dayjs from "dayjs";
import {SearchBar} from "./SearchBar/SearchBar";
import {toRouteDate} from "../../utils/calendar/calendar";

type props = {}

export const AppHeader = ({}: props) => {
    const {mode, day, dayjsLocal} = useContext(CalendarContext)
    const [, navigate] = useLocation()

    const localDay = dayjsLocal(dayjs(day))
    const goToMode = (nextMode: string) => {
        if (!day)
            return
        navigate(`/dashboard/calendar/${nextMode}/${toRouteDate(localDay)}`)
    }
    const goToShiftedDay = (amount: number) => {
        if (!mode || !day)
            return
        // schedule moves by month like a month view
        const unit = mode === "day" ? "day" : mode === "week" ? "week" : "month"
        navigate(`/dashboard/calendar/${mode}/${toRouteDate(localDay.add(amount, unit))}`)
    }

    return (
        <div className="app-header">
            <img alt="" src="/logo.svg" className="header-logo" />
            <div className="left-section">
                {
                    mode && day ?
                        <GroupButton size={sizeOptions.small}>
                            <IconButton
                                fill={fillOptions.tonal}
                                Icon={CaretLeftIcon}
                                onClick={() => goToShiftedDay(-1)}
                                aria-label="previous period"
                            />
                            <Select<string> options={[
                                {label: "day", value: "day"},
                                {label: "week", value: "week"},
                                {label: "month", value: "month"},
                                {label: "schedule", value: "schedule"}
                            ]}
                                            className="header-mode-select"
                                            fill={fillOptions.fill}
                                            hideCaret
                                            colorMode={colorOptions.secondary}
                                            value={mode}
                                            id={"calendar-mode-header"}
                                            aria-label="calendar view"
                                            onChange={goToMode} />
                            <IconButton
                                fill={fillOptions.tonal}
                                Icon={CaretRightIcon}
                                onClick={() => goToShiftedDay(1)}
                                aria-label="next period"
                            />
                        </GroupButton>
                        : undefined
                }
            </div>
            <div className="right-section">
                <SearchBar/>
            </div>
        </div>
    );
};
