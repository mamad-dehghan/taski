import React, {useCallback, useContext} from 'react';
import {fillOptions, IconButton, Select, Tooltip} from "kitty";
import {ArrowCircleLeftIcon, ArrowCircleRightIcon, MagnifyingGlassIcon} from "@phosphor-icons/react";
import {CalendarContext} from "../calendarContext/calendarContext";
import {useNavigate} from "react-router-dom";
import dayjs from "dayjs";
import {SearchBar} from "./SearchBar/SearchBar";

type props = {}

export const AppHeader = ({}: props) => {
    const {mode, day, dayjsLocal} = useContext(CalendarContext)
    const navigate = useNavigate()
    const handleChangeMode = useCallback((mode: string) => {
        navigate(`/dashboard/calendar/${mode}/${dayjsLocal(dayjs(day)).calendar('gregory').locale('en').format("YYYY-MM-DD")}`)
    }, [day])

    const goToPrevious = useCallback(() => {
        switch (mode) {
            case "day":
                navigate(`/dashboard/calendar/${mode}/${dayjsLocal(dayjs(day)).subtract(1, "day").calendar('gregory').locale('en').format("YYYY-MM-DD")}`)
                break
            case "week":
                navigate(`/dashboard/calendar/${mode}/${dayjsLocal(dayjs(day)).subtract(1, "week").calendar('gregory').locale('en').format("YYYY-MM-DD")}`)
                break
            case "month":
                navigate(`/dashboard/calendar/${mode}/${dayjsLocal(dayjs(day)).subtract(1, "month").calendar('gregory').locale('en').format("YYYY-MM-DD")}`)
                break
            case "schedule":
                navigate(`/dashboard/calendar/${mode}/${dayjsLocal(dayjs(day)).subtract(1, "month").calendar('gregory').locale('en').format("YYYY-MM-DD")}`)
        }
    }, [day, mode])

    const goToNext = useCallback(() => {
        switch (mode) {
            case "day":
                navigate(`/dashboard/calendar/${mode}/${dayjsLocal(dayjs(day)).add(1, "day").calendar('gregory').locale('en').format("YYYY-MM-DD")}`)
                break
            case "week":
                navigate(`/dashboard/calendar/${mode}/${dayjsLocal(dayjs(day)).add(1, "week").calendar('gregory').locale('en').format("YYYY-MM-DD")}`)
                break
            case "month":
                navigate(`/dashboard/calendar/${mode}/${dayjsLocal(dayjs(day)).add(1, "month").calendar('gregory').locale('en').format("YYYY-MM-DD")}`)
                break
            case "schedule":
                navigate(`/dashboard/calendar/${mode}/${dayjsLocal(dayjs(day)).add(1, "month").calendar('gregory').locale('en').format("YYYY-MM-DD")}`)
        }
    }, [day, mode])

    return (
        <div className="app-header">
            <div className="left-section">
                {
                    mode && day ?
                        <>
                        <IconButton
                            fill={fillOptions.link}
                            Icon={ArrowCircleLeftIcon}
                            onClick={goToPrevious}
                            aria-label="previous period"
                        />
                        <Select<string> options={[
                            {label: "day", value: "day"},
                            {label: "week", value: "week"},
                            {label: "month", value: "month"},
                            {label: "schedule", value: "schedule"}
                        ]}
                                        value={mode}
                                        id={"calendar-mode-header"}
                                        aria-label="calendar view"
                                        onChange={handleChangeMode} />
                        <IconButton
                            fill={fillOptions.link}
                            Icon={ArrowCircleRightIcon}
                            onClick={goToNext}
                            aria-label="next period"
                        />
                        </>
                        : undefined
                }
            </div>
            <div className="right-section">
                <SearchBar/>
            </div>
        </div>
    );
};
