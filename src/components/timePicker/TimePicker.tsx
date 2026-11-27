import React, {useCallback, useEffect, useState} from 'react';

import "./time-picker.scss"
import {mergeTime, toTimeParts} from "../../utils/calendar/dateTime";

type props = {
    initialTime?: Date,
    onChange: (time: Date) => void,
    value: Date,
}

export const TimePicker = ({initialTime, onChange, value}: props) => {
    const [time, setTime] = useState(toTimeParts(initialTime ?? value))
    const onTimeChange = useCallback((type: "minute" | "hour", raw: string) => {
        const numeric = Number(raw);
        if (Number.isNaN(numeric))
            return

        const next = {...time, [type]: numeric};
        onChange(mergeTime(value, next.hour, next.minute));
        setTime(next);
    }, [time, value])
    useEffect(() => {
        setTime(toTimeParts(value));
    }, [value]);
    return (
        <div className="time-picker vertical">
            <div className="time-picker--title">Select time</div>
            <div className="time-picker--input">
                <div className="time">
                    <input className="hour"
                           min={0}
                           max={23}
                           type={"number"}
                           value={time.hour}
                           onChange={e => onTimeChange("hour", e.target.value)} />
                    <div className="separator">:</div>
                    <input className="minute"
                           type={"number"}
                           min={0}
                           max={59}
                           value={time.minute}
                           onChange={e => onTimeChange("minute", e.target.value)} />
                </div>
            </div>
        </div>
    );
};
