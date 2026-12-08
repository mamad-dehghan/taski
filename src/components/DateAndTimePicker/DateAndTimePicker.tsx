import React, {useCallback, useContext, useEffect, useId, useRef, useState} from "react";
import {DatePicker} from "../datePicker/DatePicker";
import dayjs from "dayjs";
import {TimePicker} from "../timePicker/TimePicker";
import {Button, fillOptions} from "kitty";
import {Popup} from "../UI/popup/Popup";
import {CalendarContext} from "../../providers/calendarContext/calendarContext";
import {mergeDate, mergeTime} from "../../utils/calendar/dateTime";
import "./dateAndTimePicker.scss";

type sectionTypes = "time" | "date";
type props = {
    buttonId?: string;
    sections?: Array<sectionTypes>;
    onChange: (date: Date) => void;
    // onClose: () => void,
    value: Date;
};

export const DateAndTimePicker = ({
    buttonId,
    value,
    sections = ["date", "time"],
    onChange,
}: props) => {
    const {dayjsLocal} = useContext(CalendarContext);
    const id = useId();
    const [innerValue, setInnerValue] = useState<Date>(value);
    const [target, setTarget] = useState<DOMRect | undefined>(undefined);
    const innerValueRef = useRef<Date>(value);
    // The popup content is captured when it opens; read the latest value from a ref.
    useEffect(() => {
        innerValueRef.current = innerValue;
    }, [innerValue]);
    // const handleChange = useCallback((value:Date)=>{
    //     setInnerValue(value)
    // },[])
    useEffect(() => {
        setInnerValue(value);
    }, [value]);
    const onSubmit = useCallback(() => {
        onChange(innerValueRef.current);
        setTarget(undefined);
    }, [onChange]);
    // console.log(innerValue, "out")

    return (
        <>
            <Button
                id={buttonId}
                type="button"
                onClick={(event) => {
                    setTarget(event.currentTarget.getBoundingClientRect());
                }}
                fill={fillOptions.outline}
            >
                {innerValue
                    ? dayjsLocal(dayjs(innerValue)).format(
                          sections.includes("time")
                              ? sections.includes("date")
                                  ? "YYYY-MM-DD HH:mm"
                                  : "HH:mm"
                              : "YYYY-MM-DD"
                      )
                    : "Select time"}
            </Button>
            <Popup
                // key={sections.join(',')}
                target={target}
                // open={openState === "date"}
                id={id + "date-date-time-picker-popup"}
                position={[
                    {vertical: "bottom", horizontal: "center"},
                    {vertical: "top", horizontal: "center"},
                ]}
                onClose={() => {
                    // onChange(initialValue);
                    setTarget(undefined);
                }}
            >
                <div className="date-and-time-picker">
                    <Inside
                        key={sections.join(",")}
                        sections={sections}
                        value={innerValue}
                        onChange={setInnerValue}
                    />
                    <div className="date-and-time-picker--actions">
                        <Button
                            fill={fillOptions.link}
                            onClick={() => {
                                setInnerValue(value);
                                setTarget(undefined);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            // type={"submit"}
                            fill={fillOptions.link}
                            onClick={onSubmit}
                        >
                            OK
                        </Button>
                    </div>
                </div>
            </Popup>
        </>
    );
};

type insideProps = {
    value: Date;
    onChange: (date: Date) => void;
    sections: Array<sectionTypes>;
};
const Inside = ({value, sections, onChange}: insideProps) => {
    const [innerValue, setInnerValue] = useState<Date>(value);
    const [openState, setOpenState] = useState<"time" | "date">(
        sections.includes("date") ? "date" : "time"
    );
    useEffect(() => {
        onChange(innerValue);
    }, [innerValue]);

    return (
        <>
            {openState === "date" ? (
                <DatePicker
                    multiSelect={false}
                    initialDate={innerValue}
                    onChange={({start}) => {
                        setInnerValue(mergeDate(innerValue, start));
                        if (sections.includes("time")) setOpenState("time");
                    }}
                />
            ) : (
                <TimePicker
                    value={innerValue}
                    onChange={(time) => {
                        setInnerValue(mergeTime(innerValue, time.getHours(), time.getMinutes()));
                    }}
                />
            )}
        </>
    );
};
