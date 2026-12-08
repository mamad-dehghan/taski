import {DatePicker} from "../../../components/datePicker/DatePicker";
import {useState} from "react";
import dayjs from "dayjs";
import {useLiveQuery} from "dexie-react-hooks";
import {readTasksForDays} from "../../../utils/database/task";

export const CalendarPanel = () => {
    const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined);
    const tasks =
        useLiveQuery(
            () =>
                selectedDay
                    ? readTasksForDays([selectedDay]).then(
                          (byDay) => byDay.get(dayjs(selectedDay).format("YYYY-MM-DD")) ?? []
                      )
                    : Promise.resolve([]),
            [selectedDay],
            []
        ) ?? [];
    return (
        <>
            <DatePicker
                multiSelect={false}
                onChange={({start}) => {
                    setSelectedDay(start);
                }}
            />
            {tasks
                .map((item) => (
                    <span key={item.id}>
                        {item.title}/{item.description}
                    </span>
                ))
                .reduce(
                    (a, b) => (
                        <>
                            {a} <br /> {b}
                        </>
                    ),
                    <></>
                )}
        </>
    );
};
