import React, {useCallback, useEffect, useState} from "react";

import "./time-picker.scss";
import classNames from "classnames";
import {from12Hour, to12Hour} from "../../utils/calendar/dateTime";

const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, Math.trunc(value)));

type props = {
    initialTime?: Date;
    onChange: (time: Date) => void;
    value: Date;
};

export const TimePicker = ({initialTime, onChange, value}: props) => {
    const [time, setTime] = useState(() => to12Hour(initialTime ?? value));
    const onTimeChange = useCallback(
        (type: "minute" | "hour", raw: string) => {
            if (raw === "") return;
            const numeric = Number(raw);
            if (Number.isNaN(numeric)) return;

            const next = {
                ...time,
                [type]: type === "hour" ? clamp(numeric, 1, 12) : clamp(numeric, 0, 59),
            };
            onChange(from12Hour(value, next.hour, next.minute, next.pm));
            setTime(next);
        },
        [time, value]
    );
    const onZoneChange = useCallback(
        (pm: boolean) => {
            const next = {...time, pm};
            onChange(from12Hour(value, next.hour, next.minute, next.pm));
            setTime(next);
        },
        [time, value]
    );
    useEffect(() => {
        setTime(to12Hour(value));
    }, [value]);
    return (
        <div className="time-picker vertical">
            <div className="time-picker--title">Select time</div>
            <div className="time-picker--input">
                <div className="time">
                    <input
                        className="hour"
                        min={1}
                        max={12}
                        type={"number"}
                        value={time.hour}
                        onChange={(e) => onTimeChange("hour", e.target.value)}
                    />
                    <div className="separator">:</div>
                    <input
                        className="minute"
                        type={"number"}
                        min={0}
                        max={59}
                        value={time.minute}
                        onChange={(e) => onTimeChange("minute", e.target.value)}
                    />
                </div>
                <div className="zone">
                    <button
                        type="button"
                        className={classNames("am", !time.pm && "active")}
                        onClick={() => onZoneChange(false)}
                    >
                        Am
                    </button>
                    <button
                        type="button"
                        className={classNames("pm", time.pm && "active")}
                        onClick={() => onZoneChange(true)}
                    >
                        Pm
                    </button>
                </div>
            </div>
        </div>
    );
};
